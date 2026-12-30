import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { articles } from '../docs-site/product-articles.mjs';

const load = path => readFileSync(new URL(path, import.meta.url),'utf8');

test('subscription examples distinguish whole billing cycles from annual estimates',()=>{
  const monthly=10000, annual=90000;
  assert.equal(annual/monthly,9);
  assert.deepEqual([6,9,12].map(n=>monthly*n-annual),[-30000,0,30000]);
  assert.equal((monthly*12-annual)/(monthly*12),0.25);
  assert.equal(15000/2000,7.5);
  assert.equal(7*2000,14000);
  assert.equal(8*2000,16000);
  assert.equal(12500*12,150000);
});

test('household saving rate uses income-weighted amounts and keeps debt principal separate',()=>{
  const view=(income,consumption,interest,principal,transfer)=>({income,saving:income-consumption-interest,cash:income-consumption-interest-principal,bank:income-consumption-interest-principal-transfer});
  const a=view(20000,12000,1000,2000,3000),b=view(10000,7000,1000,2000,0);
  assert.deepEqual(a,{income:20000,saving:7000,cash:5000,bank:2000});
  assert.deepEqual(b,{income:10000,saving:2000,cash:0,bank:0});
  const ratio=(saving,income)=>income>0?saving/income:null;
  assert.equal(ratio(a.saving,a.income),.35);
  assert.equal(ratio(b.saving,b.income),.20);
  assert.equal(ratio(a.saving+b.saving,a.income+b.income),.30);
  assert.equal(ratio(-5000,0),null);
});

test('all 15 articles appear exactly once in the three bilingual learning groups, and Pass links to its locale anchor',()=>{
  const groups=['finance','wealth-life','financial-records'];
  for (const prefix of ['', 'zh-CN/']) {
    const html=load('../docs-site/public/'+prefix+'learn/index.html');
    const sections=groups.map(group=>{
      const matches=[...html.matchAll(new RegExp('<section class="section" id="'+group+'">([\\s\\S]*?)</section>','g'))];
      assert.equal(matches.length,1,group);
      return matches[0][1];
    });
    assert.equal(articles.length,15);
    assert.equal(sections.reduce((n,s)=>n+[...s.matchAll(/<article class="card">/g)].length,0),articles.length);
    for(const article of articles){
      const present=sections.map(s=>s.includes(article.slug+'/'));
      assert.equal(present.filter(Boolean).length,1,article.slug);
      assert.equal(present[2],article.en[0][0].includes('Pass'),article.slug);
      if(['subscription-costs','household-saving-rate'].includes(article.slug)){
        const lesson=load('../docs-site/public/'+prefix+'learn/'+article.slug+'/index.html');
        for(const ref of article.references) assert.ok(lesson.includes(ref.url));
        assert.equal(article.en.length,article.zh.length);
      }
    }
    const pass=load('../pass-site/public/'+(prefix?'':'en/')+'index.html');
    assert.ok(pass.includes('https://fundlix.net/'+prefix+'learn/#financial-records'));
  }
});
