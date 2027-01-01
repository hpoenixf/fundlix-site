import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {articles} from '../docs-site/product-articles.mjs';

const round=(n)=>Math.round(n*100)/100;
test('nominal growth, fixed household price baskets and future spending use a consistent currency basis',()=>{
  const initial=10000,final=10300,prices=1.05;
  const realReturn=(value,base,basketGrowth)=>100*(value/(base*basketGrowth)-1);
  assert.equal(round((final/initial-1)*100),3);
  assert.equal(round(final/prices),9809.52);
  assert.equal(round(initial-final/prices),190.48);
  assert.equal(round(realReturn(final,initial,prices)),-1.90);
  const basket=(first,second)=>first*1.06+second;
  const a=basket(7000,3000),b=basket(2000,8000);
  assert.equal(a,10420);assert.equal(b,10120);
  assert.equal(round(realReturn(final,initial,a/initial)),-1.15);
  assert.equal(round(realReturn(final,initial,b/initial)),1.78);
  const spending=5000,pension=3000;
  assert.equal(spending-pension,2000);
  assert.equal(spending*prices-pension,2250);
  assert.equal(round(spending*prices**10),8144.47);
  assert.equal(round(spending*prices**10-pension),5144.47);
  // Nominal gap restated at initial prices is exactly the separately
  // adjusted income and spending; no second inflation deduction.
  const futureGap=spending*prices**10-pension;
  assert.equal(round(futureGap/(prices**10)),round(spending-pension/(prices**10)));
});

test('both purchasing-power guides appear once in Finance and link to primary references',()=>{
  const slug='real-purchasing-power';
  const matches=articles.filter(a=>a.slug===slug);
  assert.equal(matches.length,1);
  const article=matches[0];
  assert.equal(article.zh.length,article.en.length);
  assert.equal(article.zh[0][0],'Fundlix · 金融知识');
  assert.equal(article.en[0][0],'Fundlix · Finance');
  for(const prefix of ['', 'zh-CN/']){
    const load=path=>readFileSync(new URL('../docs-site/public/'+prefix+path,import.meta.url),'utf8');
    const index=load('learn/index.html');
    const finance=index.split('<section class="section" id="finance">')[1].split('</section>')[0];
    assert.equal(finance.split(slug+'/').length-1,1);
    const wealth=index.split('<section class="section" id="wealth-life">')[1].split('</section>')[0];
    assert.ok(!wealth.includes(slug+'/'));
    const lesson=load('learn/'+slug+'/index.html');
    for(const lang of ['en','zh-CN']) assert.ok(lesson.includes('hreflang="'+lang+'" href="https://hpoenixf.com/fundlix/'+(lang==='en'?'':'zh-CN/')+'learn/'+slug+'/'));
    assert.ok(lesson.includes('financial-independence/'));
    for(const ref of article.references)assert.ok(lesson.includes(ref.url));
    for(const figure of ['9,809.52','−1.90%','10,420','10,120','−1.15%','+1.78%','8,144.47','5,144.47'])assert.ok(lesson.includes(figure),prefix+figure);
    assert.match(lesson,prefix?/不自动获取家庭自己的物价涨幅/:/does not automatically retrieve a household-specific inflation rate/);
  }
});
