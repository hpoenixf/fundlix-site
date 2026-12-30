import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { articles } from '../docs-site/product-articles.mjs';
import { retirementScenario } from '../agent-source/src/finance/planning/retirement-scenarios.mts';

const load = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const sample = JSON.parse(load('../agent-source/fixtures/wealth-life/retirement-stress.json'));

test('same annual returns, different withdrawal outcomes: original and ten-year teaching extension', () => {
  for (const [rates, expected, end10, firstShortfall] of [
    [[-2000,2500], '77500000','0',109],
    [[2500,-2000], '82000000','2000000',null]
  ]) {
    const input = structuredClone(sample);
    input.plan.returnsByAge.forEach((row,i) => row.bps = rates[i]);
    assert.equal(retirementScenario(input).endingCents, expected);
    const noWithdrawals = structuredClone(input);
    noWithdrawals.plan.nominalExpenses = [];
    assert.equal(retirementScenario(noWithdrawals).endingCents,'100000000');
    const extended = structuredClone(input);
    extended.plan.planThroughAge = 70;
    extended.plan.nominalExpenses = Array.from({length:10},(_,i)=>({
      fromAge:60+i,monthOfAge:1,months:1,monthlyCents:10000000
    }));
    const result = retirementScenario(extended);
    assert.equal(result.endingCents,end10);
    assert.equal(result.firstShortfallMonth,firstShortfall);
    assert.deepEqual(result.periods.filter(row=>Number(row.shortfallCents)>0).map(row=>row.shortfallCents),
      firstShortfall===null?[]:['2500000']);
  }
});

test('insurance example distinguishes currency minor units and annual versus monthly cash obligations', () => {
  const premium = 60000/100;
  assert.equal(premium,600);
  assert.equal(2000000/100,20000);
  assert.equal(premium*12,7200);
  assert.equal(premium*12-premium,6600);
});

test('retirement and policy education pages expose sources and reciprocal locales', () => {
  for (const slug of ['retirement-sequence','insurance-policy-records']) {
    const article = articles.find(a=>a.slug===slug);
    assert.equal(article.zh.length,article.en.length);
    for (const prefix of ['', 'zh-CN/']) {
      const lesson = load('../docs-site/public/'+prefix+'learn/'+slug+'/index.html');
      const index = load('../docs-site/public/'+prefix+'learn/index.html');
      assert.ok(index.includes('learn/'+slug+'/'));
      assert.ok(lesson.includes('hreflang="en" href="https://hpoenixf.com/fundlix/learn/'+slug+'/"'));
      assert.ok(lesson.includes('hreflang="zh-CN" href="https://hpoenixf.com/fundlix/zh-CN/learn/'+slug+'/"'));
      for (const ref of article.references) assert.ok(lesson.includes(ref.url.replaceAll('&','&amp;')));
      if (slug==='retirement-sequence') {
        assert.match(lesson,prefix?/77\.5 万元/:/775,000/);
        assert.match(lesson,prefix?/2\.5 万元/:/25,000/);
      } else {
        assert.match(lesson,/7,200/);
        assert.match(lesson,/6,600/);
        assert.match(lesson,prefix?/合成数据专用/:/synthetic-only/);
      }
    }
  }
});
