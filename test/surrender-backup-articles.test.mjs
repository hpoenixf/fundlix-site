import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { articles } from '../docs-site/product-articles.mjs';
import { surrender } from '../agent-source/src/finance/planning/surrender.mts';

const load = path => readFileSync(new URL(path, import.meta.url), 'utf8');

test('fictional surrender cash flows separate projections, actual receipts and protection', () => {
  const premiums=10000*10, guaranteed=70000, illustrated=85000, priorBenefit=5000, confirmedNet=80000;
  assert.equal(illustrated-guaranteed,15000);
  assert.equal(priorBenefit+confirmedNet,85000);
  assert.equal(priorBenefit+confirmedNet-premiums,-15000);
  const rows=[
    ['premium','premium','contract','2026-01-01',1000000],
    ['guarantee','surrender','guaranteed','2027-01-01',1050000],
    ['projection','surrender','illustrated','2027-01-01',1100000],
    ['death','death','guaranteed','2027-01-01',3000000]
  ].map(([id,kind,basis,date,cents],i)=>({id,kind,basis,date,cents,currency:'CNY',document:'a'.repeat(64),page:1,row:i+1}));
  const actual=surrender({surrenderOn:'2027-01-01',rows});
  assert.equal(actual.dayCount,'ACT/365');
  assert.deepEqual(actual.excludedDeath,['death']);
  for(const [scenario,expected] of actual.scenarios.map((s,i)=>[s,[.05,.10][i]])) {
    assert.equal(scenario.xirr.status,'unique');
    assert.ok(Math.abs(scenario.xirr.annualRate-expected)<1e-10);
    assert.ok(scenario.evidence.every(r=>r.page===1 && r.kind!=='death'));
  }
  const missing=surrender({surrenderOn:'2027-01-01',rows:rows.map(r=>r.kind==='premium'?{...r,date:null}:r)});
  assert.ok(missing.scenarios.every(s=>s.xirr===null));
});

test('bilingual educational articles preserve calculation and recovery boundaries', () => {
  for (const slug of ['insurance-surrender-value','encrypted-backup-recovery']) {
    const article=articles.find(a=>a.slug===slug);
    assert.equal(article.zh.length,article.en.length);
    for(const prefix of ['', 'zh-CN/']) {
      const lesson=load('../docs-site/public/'+prefix+'learn/'+slug+'/index.html');
      assert.ok(load('../docs-site/public/'+prefix+'learn/index.html').includes('learn/'+slug+'/'));
      for (const lang of ['en','zh-CN']) assert.ok(lesson.includes('hreflang="'+lang+'" href="https://hpoenixf.com/fundlix/'+(lang==='en'?'':'zh-CN/')+'learn/'+slug+'/'));
      for(const ref of article.references) assert.ok(lesson.includes(ref.url.replaceAll('&','&amp;')));
      if(slug==='insurance-surrender-value') {
        for(const value of ['80,000','85,000','100,000','−15,000','10,500','11,000','30,000','5%','10%']) assert.ok(lesson.includes(value));
        assert.match(lesson,prefix?/不是年化收益/:/not an annualized return/);
      } else {
        assert.match(lesson,prefix?/旧备份完整，不代表它是最新的/:/intact older backup does not establish that it is current/);
        assert.match(lesson,prefix?/不得据此将真实账单/:/do not put real statements/);
        assert.match(lesson,prefix?/避免覆盖原始资料/:/rather than overwriting original records/);
      }
    }
  }
});

test('illustrated archive recovery is distinct from an intact older copy', () => {
  const prior={expectedDate:'March 1',records:['sample-one','sample-two']};
  const latest={expectedDate:'March 31',records:['sample-one','sample-two','sample-three']};
  assert.equal(prior.records.length,2);
  assert.equal(latest.records.length,3);
  assert.notEqual(prior.expectedDate,latest.expectedDate);
  assert.deepEqual(latest.records.filter(x=>!prior.records.includes(x)),['sample-three']);
});
