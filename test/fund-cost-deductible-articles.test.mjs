import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { articles } from '../docs-site/product-articles.mjs';
const load=path=>readFileSync(new URL(path,import.meta.url),'utf8');

test('fictional holding period differential cost is approximate and redemption charges can reverse it',()=>{
  const amount=10000, purchase=30, rate=.002;
  const annual=amount*rate;
  assert.equal(annual,20);
  assert.equal(annual*.5,10);
  assert.equal(annual*2,40);
  assert.equal(purchase/annual,1.5);
  assert.equal(annual*.5+30,40);
  assert.ok(annual*.5+30>purchase);
});

test('deductible balance does not identify claim eligibility or actual payout',()=>{
  const balance=(annual,credited)=>Math.max(0,annual-credited);
  assert.equal(balance(2000,1200),800);
  assert.equal(balance(2000,2000),0);
  assert.equal(balance(2000,2100),0);
  const gross=3000, eligible=2200, remaining=balance(2000,1200);
  assert.equal(gross-eligible,800);
  const reimbursement=(eligible-remaining)*.8;
  assert.equal(reimbursement,1120);
  assert.equal(Math.min(reimbursement,1000),1000);
  assert.equal(gross-Math.min(reimbursement,1000),2000);
});

test('both new bilingual lessons appear once in their existing learning groups with reciprocal locales and source links',()=>{
  assert.ok(articles.length>=17);
  for(const slug of ['fund-share-class-costs','medical-deductible']){
    const article=articles.find(a=>a.slug===slug);
    assert.equal(article.zh.length,article.en.length);
    for(const prefix of ['', 'zh-CN/']){
      const html=load('../docs-site/public/'+prefix+'learn/index.html');
      const group=slug==='medical-deductible'?'wealth-life':'finance';
      const section=html.split('<section class="section" id="'+group+'">')[1].split('</section>')[0];
      assert.equal(section.split(slug+'/').length-1,1);
      const lesson=load('../docs-site/public/'+prefix+'learn/'+slug+'/index.html');
      for(const lang of ['en','zh-CN']) assert.ok(lesson.includes('hreflang="'+lang+'" href="https://hpoenixf.com/fundlix/'+(lang==='en'?'':'zh-CN/')+'learn/'+slug+'/'));
      for(const ref of article.references) assert.ok(lesson.includes(ref.url));
      if(slug==='fund-share-class-costs'){
        assert.match(lesson,prefix?/不能把已经计入净值的费用再减一次/:/do not deduct those same charges a second time/);
        assert.ok(lesson.includes('1.5'));
      }else{
        assert.ok(lesson.includes('1,120'));
        assert.match(lesson,prefix?/不计算实际保险赔付/:/does not determine medical eligibility/);
      }
    }
  }
});
