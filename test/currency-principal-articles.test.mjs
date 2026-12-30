import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { articles } from '../docs-site/product-articles.mjs';

const load = path => readFileSync(new URL(path, import.meta.url), 'utf8');

test('fictional currency examples use CNY per USD and preserve the interaction term', () => {
  const initialDollars = 1000, finalDollars = 1100, initialQuote = 720;
  // Quotes in integer CNY cents per whole USD.
  const initial = initialDollars * initialQuote;
  assert.equal(initial,720000);
  const values = [648,720,756].map(quote=>finalDollars*quote);
  assert.deepEqual(values,[712800,792000,831600]);
  assert.deepEqual(values.map(value=>Math.round((value-initial)*10000/initial)),[-100,1000,1550]);
  assert.equal((648 - 720) * initialDollars + (finalDollars - initialDollars) * 648,-7200);
  assert.equal(values[0]-7200,705600);
  assert.equal((705600-initial)*10000/initial,-200);
});

test('retirement allocations exclude known commitments and never subtract the same debt twice', () => {
  const home = 400000, mortgage = 100000, cash = 350000, fund = 150000, restricted = 100000;
  const otherDebt = 50000, reserve = 100000, tuition = 150000;
  const assets = home+cash+fund+restricted;
  const net = assets-mortgage-otherDebt;
  assert.equal(assets,1000000);
  assert.equal(net,850000);
  assert.equal(home-mortgage,300000);
  const accessible = cash+fund;
  assert.equal(accessible,500000);
  assert.equal(accessible-reserve-tuition-otherDebt,200000);
  assert.equal(net-(home-mortgage)-restricted-reserve-tuition,200000);
  assert.equal(accessible-(reserve+20000)-tuition-otherDebt,180000);
  const ref = JSON.parse(load('../agent-source/fixtures/wealth-life/reference-cases.v1.json'));
  const row = ref.households.find(r=>r.id==='full-time-vs-part-time');
  assert.equal(row.assets.cash-row.allocations.reserve-row.allocations.tuition,600000);
  assert.equal(row.expected.availableRetirementPrincipal,600000);
});

test('both new bilingual learning routes preserve calculations, source references and locale links', () => {
  for (const slug of ['currency-returns','retirement-available-principal']) {
    const article = articles.find(a=>a.slug===slug);
    assert.equal(article.zh.length,article.en.length);
    for (const prefix of ['', 'zh-CN/']) {
      const lesson = load('../docs-site/public/'+prefix+'learn/'+slug+'/index.html');
      const index = load('../docs-site/public/'+prefix+'learn/index.html');
      assert.ok(index.includes('learn/'+slug+'/'));
      assert.ok(lesson.includes('hreflang="en" href="https://hpoenixf.com/fundlix/learn/'+slug+'/"'));
      assert.ok(lesson.includes('hreflang="zh-CN" href="https://hpoenixf.com/fundlix/zh-CN/learn/'+slug+'/"'));
      for (const ref of article.references) assert.ok(lesson.includes(ref.url.replaceAll('&','&amp;')));
      if (slug==='currency-returns') {
        for (const value of ['7,128','8,316','7,056','−1%','−2%','11.57%']) assert.ok(lesson.includes(value));
        assert.match(lesson,prefix?/不能再次扣除/:/Do not deduct fees twice/);
      } else {
        assert.match(lesson,prefix?/85 万元/:/850,000/);
        assert.match(lesson,prefix?/20 万元/:/200,000/);
        assert.match(lesson,prefix?/18 万元/:/180,000/);
        assert.match(lesson,prefix?/不要再扣一次/:/do not subtract it again/);
      }
    }
  }
});
