import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { articles } from '../docs-site/product-articles.mjs';

const load = path => readFileSync(new URL(path, import.meta.url), 'utf8');

test('a distribution reallocates value; future exposure depends on retention or reinvestment', () => {
  // Integer minor currency units: initial NAV 1.10, distribution 0.10, ex NAV 1.00.
  const units = 1000, preNav = 110, distribution = 10, postNav = 100;
  const before = units * preNav, receivable = units * distribution;
  assert.equal(before, 110000);
  assert.equal(units * postNav + receivable, before);
  const reinvestUnits = units + receivable / postNav;
  assert.equal(reinvestUnits, 1100);
  assert.equal(reinvestUnits * postNav, before);
  for (const [nav, cashResult, reinvestResult] of [[110,120000,121000],[90,100000,99000]]) {
    assert.equal(units * nav + receivable,cashResult);
    assert.equal(reinvestUnits * nav,reinvestResult);
  }
  // Public 510330 announcement: CNY 0.600 per 10 units, 200 fictional units.
  assert.equal(200 / 10 * 60, 1200);
});

test('the two fictional financial handoff projections use the latest opening snapshot only', () => {
  const expectedPayments = [1200,1800].reduce((a,b)=>a+b,0);
  assert.equal(5000 - expectedPayments,2000);
  assert.equal(4100 - expectedPayments,1100);
  assert.equal(5000-4100,900);
});

test('distributions and data handoff pages preserve source references and peer learning routes', () => {
  for (const slug of ['fund-distributions','financial-data-handoff']) {
    const article = articles.find(a=>a.slug===slug);
    assert.equal(article.zh.length,article.en.length);
    for (const prefix of ['', 'zh-CN/']) {
      const lesson = load('../docs-site/public/'+prefix+'learn/'+slug+'/index.html');
      const index = load('../docs-site/public/'+prefix+'learn/index.html');
      assert.ok(index.includes('learn/'+slug+'/'));
      assert.ok(lesson.includes('hreflang="en" href="https://hpoenixf.com/fundlix/learn/'+slug+'/"'));
      assert.ok(lesson.includes('hreflang="zh-CN" href="https://hpoenixf.com/fundlix/zh-CN/learn/'+slug+'/"'));
      for (const ref of article.references) assert.ok(lesson.includes(ref.url.replaceAll('&','&amp;')));
      if (slug==='fund-distributions') {
        for (const number of ['1,100','1,200','1,210','990','0.600']) assert.ok(lesson.includes(number));
        assert.match(lesson,prefix?/除息和现金到账不一定发生在同一天/:/ex-distribution and payment dates need not be the same/);
        assert.match(lesson,prefix?/7 月 14 日.*7 月 17 日/:/July 14.*July 17/);
      } else {
        for (const number of ['5,000','4,100','2,000','1,100']) assert.ok(lesson.includes(number));
        assert.match(lesson,prefix?/明文合成资料/:/plaintext synthetic data/);
        assert.match(lesson,prefix?/真实账单、保单、身份资料和凭据不得输入/:/real statements, policies, identity details and credentials must not be used/);
      }
    }
  }
});
