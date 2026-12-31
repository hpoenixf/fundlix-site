import test from 'node:test'
import assert from 'node:assert/strict'
import { calculate } from '../docs-site/public/calculators.js'

test('cash coverage excludes money already committed, with exact cents', () => {
  const cash = (reserve, expense, earmarked='0') =>
    calculate('emergency-fund', {reserve, expense, earmarked, months:'6'})
  assert.deepEqual(cash('60,000','9000','20000'), ['4','¥14,000','¥40,000','¥54,000'])
  assert.deepEqual(cash('0.60','0.10'), ['6','¥0','¥0.60','¥0.60'])
  assert.throws(() => cash('50','0'))
  assert.throws(() => cash('50','10','51'))
  for (const value of ['','-1','3,5','12.345','1e4']) assert.throws(() => cash(value,'1'))
})

test('share class comparison includes each exit fee and rounds to cents once', () => {
  const calc = values => calculate('fund-fees', {
    principal:'10000', upfront:'30', rate:'0.20', months:'6', exitA:'0', exitC:'0', ...values
  })
  assert.deepEqual(calc({}),['C','¥20','¥30','¥10'])
  assert.deepEqual(calc({months:'18',charged:'18'}),['=','¥0','¥30','¥30'])
  assert.deepEqual(calc({months:'24',charged:'24'}),['A','¥10','¥30','¥40'])
  assert.deepEqual(calc({months:'18',charged:''}), ['C','¥10','¥30','¥20'])
  assert.deepEqual(calc({months:'18',charged:'0'}), ['C','¥30','¥30','¥0'])
  assert.throws(() => calc({charged:'7'}))
  assert.deepEqual(calc({exitC:'30',exitA:'3'}),['A','¥7','¥33','¥40'])
  assert.equal(calc({principal:'1',rate:'1'})[3],'¥0.01')
  for (const rate of ['101','-1','NaN']) assert.throws(() => calc({rate}))
  assert.throws(() => calc({months:'2.5'}))
})

test('overlap by identifier counts the smaller weight and never rescales partial lists', () => {
  const compare = (left,right) => calculate('fund-overlap',{left,right})
  assert.deepEqual(compare('A 60\nB 40','b,60%\na,40%'),['80%','2','100%','100%'])
  assert.deepEqual(compare('000001 2.35\nB 3','1 4\nB 1.28'),['1.28%','1','5.35%','5.28%'])
  assert.equal(compare('A\t5','B 4')[0],'0%')
  for (const invalid of ['A 40\nA 30','A 90\nB 10.01','A -2','A','A 0','']) assert.throws(() => compare(invalid,'B 10'))
})

test('retirement bridge separates savings and spending years', () => {
  const gap = (years, span, income='2000') => calculate('retirement-gap', {
    capital:'360000',saving:'3000',years,span,cost:'10000',income
  })
  assert.deepEqual(gap('10','10'),['¥240,000','¥720,000','¥960,000','¥8,000'])
  assert.deepEqual(gap('12','8'),['¥0','¥792,000','¥768,000','¥8,000'])
  assert.equal(gap('0','10','12000')[0],'¥0')
  assert.throws(() => gap('1.1','12'))
  assert.throws(() => gap('0','0'))
})

test('both locales expose crawlable tools with static results and no form submission', async () => {
  const {readFileSync} = await import('node:fs')
  const {tools} = await import('../docs-site/calculator-pages.mjs')
  for (const locale of ['en','zh']) {
    const prefix = locale === 'zh' ? 'zh-CN/' : ''
    const load = route => readFileSync(new URL('../docs-site/public/'+prefix+route+'index.html',import.meta.url),'utf8')
    for (const tool of tools) {
      const path = 'calculators/'+tool.slug+'/'
      const html = load(path)
      for (const route of ['', 'learn/', 'try/', 'calculators/']) {
        assert.ok(load(route).includes(path+'"'),route+' missing '+path)
      }
      assert.ok(html.includes('<h1>'+tool[locale].title+'</h1>'))
      const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])
      assert.equal(schema.mainEntity.url, schema.url)
      assert.equal(schema.mainEntity['@type'], 'WebApplication')
      assert.equal(schema.mainEntity.offers.price,'0')
      assert.doesNotMatch(html, /<form\b|<(?:input|textarea)[^>]*\bname=/)
      assert.equal([...html.matchAll(/ data-field=/g)].length,Object.keys(tool.defaults).length)
      assert.deepEqual([...html.matchAll(/<dd>([^<]+)<\/dd>/g)].map(m=>m[1]),calculate(tool.slug,tool.defaults))
    }
  }
})

test('dated returns match the two published cash-flow examples and reject ambiguous flows', () => {
  const xirr = flows => calculate('xirr', {flows})
  assert.deepEqual(xirr('2025-01-01 -100\n2025-07-01 -100\n2026-01-01 +189'),['-7.27%','-7.27%','-¥11','365'])
  assert.deepEqual(xirr('2025-09-29 12600\n2025-03-31,-4000\n2025-06-30\t-7800'),['21.62%','10.25%','¥800','182'])
  assert.deepEqual(xirr('2024-02-29 -110\n2024-02-29 10\n2025-02-28 110'),['10%','10%','¥10','365'])
  for (const flows of ['2025-02-29 -10\n2026-02-28 10','2025-01-01 -10\n2025-01-01 15',
    '2025-01-01 -100\n2026-01-01 230\n2027-01-01 -132','2024-01-01 -100','2025-01-01 +-10\n2026-01-01 10'])
    assert.throws(() => xirr(flows))
})

test('monthly deposits use effective annual rates, including zero and negative scenarios', () => {
  const monthly = rate => calculate('monthly-investment', {monthly:'1000',years:'10',rate})
  assert.deepEqual(monthly('5'),['¥154,363.16','¥120,000','¥34,363.16','120'])
  assert.deepEqual(monthly('0'),['¥120,000','¥120,000','¥0','120'])
  assert.match(monthly('-3')[2],/^-¥/)
  for (const rate of ['-100','5.004','100.1']) assert.throws(() => monthly(rate))
})

test('compound growth is independent of display rounding and does not count new deposits', () => {
  const growth = (principal,years,rate) => calculate('compound-interest',{principal,years,rate})
  assert.deepEqual(growth('10000','10','5'),['¥16,288.95','¥10,000','¥6,288.95','62.89%'])
  assert.deepEqual(growth('0.01','1','-25'),['¥0.01','¥0.01','¥0','-25%'])
  assert.deepEqual(growth('100','2','-10'),['¥81','¥100','-¥19','-19%'])
  assert.throws(() => growth('100','0','5'))
})

test('first-year withdrawal scenarios separate balances and annual spending', () => {
  const target = (rate,income='2000') => calculate('financial-independence',{capital:'1500000',spending:'10000',income,rate})
  assert.deepEqual(target('4'),['¥2,400,000','¥900,000','¥96,000','¥60,000'])
  assert.equal(target('3')[0],'¥3,200,000')
  assert.equal(target('4','10500')[0],'¥0')
  assert.throws(() => target('0'))
})

test('drawdown recovery uses the reduced base and flags a total loss', () => {
  const recover = loss => calculate('drawdown-recovery',{peak:'10000',loss})
  assert.deepEqual(recover('30'),['42.86%','¥7,000','¥3,000','¥10,000'])
  assert.equal(recover('0')[0],'0%')
  assert.equal(recover('50')[0],'100%')
  assert.throws(() => recover('100'))
})

test('each bilingual tool has a distinct crawlable product guide and a return link', async () => {
  const {readFileSync} = await import('node:fs')
  const {tools} = await import('../docs-site/calculator-pages.mjs')
  assert.equal(new Set(tools.map(t=>t.lesson)).size,tools.length)
  for (const prefix of ['', 'zh-CN/']) {
    const load = route => readFileSync(new URL('../docs-site/public/'+prefix+route+'index.html',import.meta.url),'utf8')
    for (const {slug,lesson} of tools) {
      const path = 'calculators/'+slug+'/', guide = 'learn/'+lesson+'/'
      const article = load(guide)
      assert.ok(load(path).includes(prefix+guide+'"'))
      assert.ok(article.includes(prefix+path+'"'))
      assert.ok(article.includes('"mainEntity":{"@type":"Article"'))
      assert.ok(load('learn/').includes(prefix+guide+'"'))
      assert.ok(load('calculators/').includes(prefix+guide+'"'))
    }
  }
})
