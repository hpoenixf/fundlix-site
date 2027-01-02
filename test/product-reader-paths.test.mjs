import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { renderEngineeringCenter } from '../docs-site/engineering-center.mjs';

for (const [lang,prefix] of [['English',''],['Chinese','zh-CN/']]){
  test(lang+' user home prioritizes no-install research; separate engineering learning stays discoverable',()=>{
    const page=readFileSync(new URL('../docs-site/public/'+prefix+'index.html',import.meta.url),'utf8');
    const body=page.split('<main id="content">')[1].split('</main>')[0];
    const start=body.indexOf('<div class="hero">'),trial=body.indexOf('id="investing-questions"'),developers=body.indexOf('id="developer-tools"');
    assert.ok(start>=0&&trial>start&&developers>trial);
    assert.match(body.slice(start,trial),/href="#investing-questions"/);
    assert.doesNotMatch(body.slice(start,trial),/href="#builder-path"|href="[^"]*developers\/"/);
    assert.doesNotMatch(body.slice(start,developers),/agent-harness-lab|agent-writing-studio|weread\.qq\.com/);
    const brief=body.slice(developers,body.indexOf('</section>',developers));
    for(const id of ['builder-path','suite','devops','ecosystem','eval-details'])assert.ok(brief.includes('id="'+id+'"'));
    assert.match(brief,/href="[^"]*engineering\/"/);
    assert.doesNotMatch(brief,/href="[^"]*developers\/"/);
    assert.doesNotMatch(brief,/<pre>|<details|@fundlix\/suite/);
    const engineering=renderEngineeringCenter(prefix?'zh':'en');
    assert.match(engineering,/href="\.\.\/developers\/"/);
    assert.match(engineering,/href="\.\.\/reading\/"/);
    assert.ok(engineering.includes('https://github.com/hpoenixf/agent-harness-lab#book-labs'));
    assert.ok(engineering.includes('https://github.com/hpoenixf/agent-harness-lab/tree/main/examples/replay-lab'));
    assert.doesNotMatch(engineering,/agent-writing-studio|\/etf-agent\/|weread\.qq\.com/);
  });
}

test('both homepages retain exactly nine unique calculator destinations and complete static SVG data', () => {
  const css=readFileSync(new URL('../docs-site/public/docs.css',import.meta.url),'utf8')
  // Browser geometry is separately measured by viewport-evidence.py. These source
  // assertions protect first paint, route/card count and the reduced scope of the layout.
  assert.match(css,/\.tool-links>div:has\(>a:nth-child\(9\):last-child\)\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)\}/)
  assert.doesNotMatch(css,/@keyframes draw|animation:draw|\.scene,\.report\{animation:/)
  assert.match(css,/main>\.intro\+\.sections>\.product-update\{margin-top:1\.15rem;overflow-wrap:anywhere\}/)
  for(const prefix of ['', 'zh-CN/']){
    const page=readFileSync(new URL('../docs-site/public/'+prefix+'index.html',import.meta.url),'utf8')
    const section=page.match(/<section class="section tool-links" id="calculators">.*?<div>(.*?)<\/div>\s*<\/section>/s)?.[1]
    assert.ok(section)
    const routes=[...section.matchAll(/<a href="([^"]+)"/g)].map(match=>match[1])
    assert.equal(routes.length,9)
    assert.equal(new Set(routes).size,9)
    const chart=page.match(/<fieldset class="chart">([\s\S]*?)<\/fieldset>/)?.[1]
    assert.ok(chart)
    assert.equal([...chart.matchAll(/<polyline pathLength="1" points="([^"]+)"\/>/g)].filter(m=>m[1].split(' ').length===4).length,4)
    assert.equal([...chart.matchAll(/<circle cx=/g)].length,16)
    assert.match(chart, /name="metric" value="gain" checked/)
    assert.match(chart, /name="metric" value="drawdown"/)
  }
})
