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
