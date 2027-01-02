import { strict as assert } from 'node:assert';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { articles } from '../docs-site/product-articles.mjs';

test('rental offer comparison separates non-refundable spending, upfront cash and deposit scenarios', () => {
  const a = {rent: [0, ...Array(11).fill(4000)], fees: 1000, deposit: 8000};
  const b = {rent: Array(12).fill(3800), fees: 0, deposit: 0};
  const cost = o => o.rent.reduce((x,y)=>x+y,0) + o.fees;
  const upfront = o => o.rent[0] + o.deposit + o.fees;
  assert.equal(cost(a),45000);
  assert.equal(cost(b),45600);
  assert.equal(cost(a)/12,3750);
  assert.equal(cost(b)/12,3800);
  assert.equal(cost(b)-cost(a),600);
  assert.equal(upfront(a),9000);
  assert.equal(upfront(b),3800);
  assert.equal(upfront(a)-upfront(b),5200);
  assert.equal(6000-upfront(a),-3000);
  assert.equal(6000-upfront(b),2200);
  assert.equal(cost(a)+600,cost(b));
  assert.equal(cost(a)+1000-cost(b),400);
});

const slug = 'rental-offer-cost';
test('rental guide has matching bilingual sections and cites the law and exact released example',()=>{
  const matches=articles.filter(a=>a.slug===slug);
  assert.equal(matches.length,1);
  const article=matches[0];
  assert.equal(article.zh.length,article.en.length);
  assert.equal(article.zh[0][0],'Fundlix · 财富与人生');
  assert.equal(article.en[0][0],'Fundlix · Wealth & life');
  assert.equal(article.nextSlug,'cash-calendar');
  for(const lang of ['zh','en']){
    const text=article[lang].flat().join(' ');
    for(const n of ['45,000','45,600','3,750','3,800','9,000','5,200','3,000','2,200','46,000','400']) assert.ok(text.includes(n),lang+': '+n);
    assert.match(text,/rental-offers-cli\.mts --example/);
  }
});

test('generated rental lessons appear once under the Wealth & life directory, with all references',()=>{
  const article=articles.find(a=>a.slug===slug);
  for(const prefix of ['', 'zh-CN/']){
    const read=p=>readFileSync(new URL('../docs-site/public/'+prefix+p,import.meta.url),'utf8');
    const index=read('learn/index.html');
    const group=id=>index.split('<section class="section" id="'+id+'">')[1].split('</section>')[0];
    assert.equal(group('wealth-life').split(slug+'/').length-1,1);
    assert.ok(!group('finance').includes(slug+'/'));
    assert.ok(!group('financial-records').includes(slug+'/'));
    const page=read('learn/'+slug+'/index.html');
    assert.ok(page.includes('cash-calendar/'));
    for(const ref of article.references)assert.ok(page.includes(ref.url));
  }
});
