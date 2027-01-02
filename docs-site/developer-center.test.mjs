import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import contracts from './developer-contracts.json' with { type: 'json' };
import catalog from './developer-catalog.json' with { type: 'json' };
import {validateContracts,renderDeveloperCenter,developerProducts,developerRoutes,developerPath} from './developer-center.mjs';
import {renderEngineeringCenter} from './engineering-center.mjs';
import {updateNote} from './product-updates.mjs';

const base='https://hpoenixf.com/fundlix/';
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
test('release channels retain exact stable / source-preview identities',()=>{
  const data=validateContracts();
  assert.equal(data.products.agent.kind,'release');
  assert.equal(data.products.cli.kind,'npm');
  assert.ok(data.products.cli.candidateArtifactSha256);
  assert.equal(data.products.pass.package,undefined);
  assert.equal(data.products.pass.kind,'preview');
  assert.equal(data.products.pass.previewPackage.channel,'next');
  assert.match(data.products.pass.previewPackage.version,/^\d+\.\d+\.\d+-alpha\.\d+$/);
  assert.equal(data.products.devops.version,undefined);
  if(data.products.eval.version==='0.8.0')assert.deepEqual(data.products.eval.package.exports,['.','./core']);
  assert.deepEqual(developerProducts,['agent','cli','data','eval','suite','pass','devops']);
  assert.equal(developerRoutes.length,7);
});
test('contract validation rejects unsupported package, guide, code and immutable identities',()=>{
  const alter=fn=>{const x=structuredClone(contracts);fn(x.products);assert.throws(()=>validateContracts(x));};
  alter(p=>p.cli.candidateArtifactSha256='0'.repeat(64));
  alter(p=>p.cli.package.evidence='published-registry-manifest');
  alter(p=>p.eval.commit='main');alter(p=>p.eval.package.integrity='unknown');alter(p=>p.eval.package.tarball='https://other.invalid/eval.tgz');
  alter(p=>p.pass.package={name:'@fundlix/pass'});alter(p=>p.pass.previewPackage.version='1.0.0');alter(p=>p.pass.previewPackage.channel='latest');alter(p=>p.pass.previewPackage.sha256='not-a-sha256');alter(p=>delete p.data.documents['API.md']);alter(p=>p.data.version='unknown');
  // The first preview has an additional immutable historical pin; later
  // previews are byte-verified during qualification, not against that pin.
  const initial=structuredClone(contracts);
  const old=initial.products.pass, pin=catalog.pass.initialPreview;
  old.commit=pin.sourceCommit;old.previewPackage.version=pin.version;
  old.previewPackage.tarball='https://registry.npmjs.org/@fundlix/pass/-/pass-'+pin.version+'.tgz';
  old.previewPackage.sha256=pin.sha256;
  assert.doesNotThrow(()=>validateContracts(initial));
  old.previewPackage.sha256='0'.repeat(64);
  assert.throws(()=>validateContracts(initial));
  if(contracts.products.pass.previewPackage.version===catalog.pass.reviewedPreview.version)alter(p=>p.pass.previewPackage.sha256='0'.repeat(64));
  alter(p=>p.eval.guides[0].path='other.md');alter(p=>p.data.package.apiDeclarations[0].path='private.d.ts');
});
test('seven static tabs; compact index never concatenates APIs; old anchors retained',()=>{
  for(const lang of ['en','zh']){
    const html=renderDeveloperCenter(lang);
    for(const key of developerProducts)assert.ok(html.includes('id="developer-'+key+'"'));
    assert.ok(html.includes('id="developer-cli"'));
    assert.doesNotMatch(html,/<pre>|class="doc-channel"/);
    const tabs=html.split('class="product-tabs"')[1].split('</nav>')[0];
    assert.equal((tabs.match(/<a /g)??[]).length,7);
    for(const key of developerProducts)assert.ok(tabs.includes('href="'+key+'/"'));
  }
});
test('every direct product route has one active tab, same product locale, guides, immutable API references',()=>{
  for(const lang of ['en','zh'])for(const product of developerProducts){
    const html=renderDeveloperCenter(lang,product);
    const peer=developerPath(lang==='en'?'zh':'en',product);
    assert.ok(html.includes('href="'+base+developerPath(lang,product)+'"'));
    assert.ok(html.includes('href="'+base+peer+'"'));
    const tabs=html.split('class="product-tabs"')[1].split('</nav>')[0];
    assert.equal((tabs.match(/<a /g)??[]).length,7);
    assert.equal((tabs.match(/aria-current="page"/g)??[]).length,1);
    assert.match(tabs,/<a href="\.\/" aria-current="page">/);
    const keys=[product];
    // A single-channel page identifies the product and release once before the guide.
    const main=html.split('<main')[1].split('</main>')[0];
    const summary=esc(catalog[product].summary[Number(lang==='zh')]);
    assert.equal(main.split(summary).length-1,1);
    assert.ok(!main.includes('<h2>'+esc(catalog[product].title)+'</h2>'));
    if(keys.length===1){
      assert.ok(main.indexOf('class="pill"') < main.indexOf('class="doc-layout"'));
    }else{
      assert.ok(main.includes('<h2>'+esc(catalog.cli.title)+'</h2>'));
    }

    assert.equal((html.match(/class="doc-channel"/g)??[]).length,keys.length);
    for(const key of keys){
      const row=contracts.products[key],cfg=catalog[key];
      assert.ok(html.includes('id="developer-'+key+'-start"'));
      assert.ok(html.includes('id="developer-'+key+'-api"'));
      assert.ok(html.includes('id="developer-'+key+'-architecture"'));
      for(const [,,path] of cfg.docs)assert.ok(html.includes('https://github.com/'+cfg.repository+'/blob/'+row.commit+'/'+path));
      for(const guide of row.guides)for(const cmd of guide.commands)assert.ok(html.includes(esc(cmd)));
      if(row.package){
        const label=row.package.evidence==='verified-tarball'?((row.package.apiDeclarations??[]).length?(lang==='en'?'Verified archive bytes and API declarations':'压缩包字节及 API 声明已核验'):(lang==='en'?'Verified archive bytes, SDK exports and CLI entry points':'已核验压缩包字节、SDK 导出与 CLI 入口')):(lang==='en'?'Official published registry declarations; archive integrity recorded':'官方已发行 registry 声明；已记录压缩包 SRI');
        assert.ok(html.includes(label));
      }
    }
    for(const other of Object.keys(catalog).filter(k=>!keys.includes(k)&&!(product==='agent'&&k==='cli')))assert.doesNotMatch(html,new RegExp('id="developer-'+other+'(?:-start|-api|-architecture)?"'));
    assert.match(html,new RegExp('class="site-star" href="https://github.com/'+catalog[product].repository+'"'))
  }
});
test('actual APIs and package pins appear only in their own product; Pass alpha is not stable',()=>{
  const evalHtml=renderDeveloperCenter('en','eval');
  if(contracts.products.eval.version==='0.8.0')assert.doesNotMatch(evalHtml,/\.\/ordinary|@fundlix\/eval@0\.7\.5/);
  assert.match(evalHtml,/export function evaluate/);
  const data=renderDeveloperCenter('en','data');
  assert.match(data,/list_data\(limit\?, cursor\?\)/);
  assert.match(data,/Selected named exports generated from verified archive declaration/);
  const pass=renderDeveloperCenter('en','pass');
  assert.ok(pass.includes('npm install --save-exact --ignore-scripts @fundlix/pass@'+contracts.products.pass.previewPackage.version));
  assert.match(pass,/experimental, not a stable production release/);
  assert.ok(pass.includes(contracts.products.pass.previewPackage.integrity));
  assert.match(pass,/read_context\(\)/);
  for(const guide of contracts.products.pass.guides)for(const cmd of guide.commands)assert.ok(pass.includes(esc(cmd)));
  if(contracts.products.pass.previewPackage.version===catalog.pass.initialPreview.version)assert.match(pass,/--synthetic --vault/);
  // A later preview's documentation may have a different, qualified source
  // demo. Never require an obsolete initial-preview command on its page.
  const later=structuredClone(contracts), row=later.products.pass;
  row.commit='a'.repeat(40);row.previewPackage.version='99.0.0-alpha.2';
  row.previewPackage.tarball='https://registry.npmjs.org/@fundlix/pass/-/pass-'+row.previewPackage.version+'.tgz';
  row.guides[0].commands=['node examples/demo-startup-briefing.mjs'];
  const laterHtml=renderDeveloperCenter('en','pass',later);
  assert.match(laterHtml,/node examples\/demo-startup-briefing\.mjs/);
  assert.doesNotMatch(laterHtml,/--synthetic --vault/);
  const ops=renderDeveloperCenter('en','devops');
  assert.doesNotMatch(ops,/npmjs\.com|registry\.npmjs\.org/);assert.match(ops,/export async function verifyArtifact/);
});
test('Pass bilingual npm preview uses exact version and never stable/default install',()=>{
  const pkg=contracts.products.pass.previewPackage;
  for(const lang of ['en','zh']){
    const html=renderDeveloperCenter(lang,'pass');
    assert.ok(html.includes('npm install --save-exact --ignore-scripts @fundlix/pass@'+pkg.version));
    assert.ok(html.includes('https://www.npmjs.com/package/@fundlix/pass/v/'+pkg.version));
    assert.ok(html.includes(pkg.integrity));
    assert.match(html,lang==='zh'?/实验预览，不是稳定生产版/:/experimental, not a stable production release/);
    assert.doesNotMatch(html,/@fundlix\/pass@latest/);
  }
});
test('Pass quick start exposes the exact synthetic briefing and actual package evidence',()=>{
  const row=contracts.products.pass, pkg=row.previewPackage;
  const href='https://github.com/'+row.repository+'/blob/'+row.commit+'/docs/records-and-sync.md#manual-cross-agent-startup-briefing';
  for(const lang of ['en','zh']){
    const html=renderDeveloperCenter(lang,'pass');
    const start=html.split('id="developer-pass-start"')[1].split('id="developer-pass-api"')[0];
    const installed=start.split('git clone --no-checkout')[0];
    for (const name of ['dsh-pass','pass-plugins']) assert.ok(installed.includes('@fundlix/'+name+'@'+catalog.pass.pluginVersion));
    assert.ok(installed.includes('dsh-v'+catalog.pass.pluginVersion+'/docs/mac-desktop.md'));
    assert.match(installed,/24\.24\.0[\s\S]*26\.11\.1/);
    if([catalog.pass.initialPreview,catalog.pass.reviewedPreview].some(item=>pkg.version===item.version)){
      assert.match(installed,lang==='zh'?/演示密钥公开可推导，无法保护真实资料/:/demo key is publicly derivable and offers no real confidentiality/);
      assert.ok(installed.includes('href="'+href+'"'));
      assert.ok(installed.includes('<code>./node_modules/.bin/fundlix-pass</code>'));
      assert.match(installed,lang==='zh'?/替代源码 CLI，不会自动同步或连接其他 AI 助手/:/instead of the source CLI; no automatic sync or vendor connection/);
    }
    if(!(pkg.apiDeclarations??[]).length){
      assert.match(html,lang==='zh'?/已核验压缩包字节、SDK 导出与 CLI 入口/:/Verified archive bytes, SDK exports and CLI entry points/);
      assert.doesNotMatch(html,/Verified archive bytes and API declarations|压缩包字节及 API 声明已核验/);
    }
  }
});
test('source release and preview quickstarts acquire exact pinned sources before local steps',()=>{
  for(const lang of ['en','zh'])for(const key of ['agent','pass','devops']){
    const row=contracts.products[key];const html=renderDeveloperCenter(lang,key);
    const start=html.split('id="developer-'+key+'-start"')[1].split('id="developer-'+key+'-api"')[0];
    const code=esc(['git clone --no-checkout https://github.com/'+row.repository+'.git','cd '+row.repository.split('/')[1],
      'git checkout --detach '+row.commit].join(' && \\\n  '));
    assert.ok(start.includes(code));assert.ok(start.indexOf(code)<start.indexOf(esc(row.guides[0].commands[0])));
    assert.doesNotMatch(start,/git checkout (main|master|latest)/);
    if(key!=='pass')assert.doesNotMatch(start,/npm install/);
    if(key==='agent'){
      const cli=renderDeveloperCenter(lang,'cli').split('id="developer-cli-start"')[1].split('id="developer-cli-api"')[0];
      assert.doesNotMatch(cli,/git clone|git checkout/);
      assert.ok(cli.includes(esc(contracts.products.cli.guides[0].commands[0])));
    }
    const changed=structuredClone(contracts);changed.products[key].commit='a'.repeat(40);
    if(row.kind==='release')changed.products[key].releaseCommit=changed.products[key].commit;
    if(key==='pass'){
      const version='99.0.0-alpha.2';changed.products.pass.previewPackage.version=version;
      changed.products.pass.previewPackage.tarball='https://registry.npmjs.org/@fundlix/pass/-/pass-'+version+'.tgz';
    }
    const regenerated=renderDeveloperCenter(lang,key,changed);
    if(key==='pass')assert.doesNotMatch(regenerated,/manual-cross-agent-startup-briefing|publicly derivable|公开可推导/);
    assert.ok(regenerated.includes('git checkout --detach '+'a'.repeat(40)));
    assert.doesNotMatch(regenerated,new RegExp('git checkout --detach '+row.commit));
  }
  for(const lang of ['en','zh'])for(const key of ['data','eval','suite'])assert.doesNotMatch(renderDeveloperCenter(lang,key),/git clone --no-checkout/);
});
test('source excerpts and guides safely escaped and bounded',()=>{
  const data=structuredClone(contracts);data.products.agent.excerpts[0].items=['<script>alert(1)</script>'];
  let html=renderDeveloperCenter('en','agent',data);assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));assert.doesNotMatch(html,/<script>alert/);
  data.products.agent.excerpts[0].items=['x'.repeat(221)];assert.throws(()=>renderDeveloperCenter('en','agent',data));
});
test('three independent surfaces, reciprocal entrances, engineering has no API tutorials',()=>{
  for(const lang of ['en','zh']){
    const eng=renderEngineeringCenter(lang);
    assert.match(eng,/class="engineering"/);
    assert.match(eng,/class="eng-hero"/);
    const stars=[...eng.split('</header>')[0].matchAll(/<a class="site-star" href="([^"]+)" aria-label="([^"]+)"/g)];
    assert.equal(stars.length,1);
    assert.equal(stars[0][1],'https://github.com/hpoenixf/fundlix');
    assert.equal(stars[0][2],lang==='zh'?'在 GitHub 给 Fundlix Agent 点亮 Star':'Star Fundlix Agent on GitHub');
    for(const key of ['data','eval','suite','devops'])assert.ok(eng.includes('class="site-star site-star-small" href="https://github.com/hpoenixf/fundlix-'+key+'"'));
    assert.equal((eng.match(/class="eng-step-icon"/g)??[]).length,4);
    const chain=eng.match(/<ol class="eng-chain">([\s\S]*?)<\/ol>/)?.[1];
    assert.ok(chain,'first-screen evidence map');
    assert.deepEqual([...chain.matchAll(/<a class="eng-step" href="#([^"]+)">/g)].map(m=>m[1]),['data','eval','suite','devops'],'each visible evidence tile navigates to its existing product');
    assert.equal((eng.match(/class="product-card eng-product"/g)??[]).length,4);
    assert.match(eng,lang==='zh'?/非已打通的实时流水线/:/not an integrated live pipeline/);
    assert.match(eng,lang==='zh'?/源码预览/:/Source preview/);
    for(const key of ['data','eval','suite'])assert.ok(eng.includes('npm '+contracts.products[key].version));
    const ids=[...eng.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
    for(const key of ['data','eval','suite','devops']){
      assert.ok(eng.includes('id="'+key+'"'));assert.ok(eng.includes('../developers/'+key+'/'));
    }
    assert.ok(eng.includes('href="../"'));assert.ok(eng.includes('href="../developers/"'));assert.doesNotMatch(eng,/<pre>|class="doc-channel"/);
    const docs=renderDeveloperCenter(lang);
    for(const html of [eng,docs]){
      const nav=html.match(/<nav class="surface-links"[^>]*>([\s\S]*?)<\/nav>/)[1];
      assert.doesNotMatch(nav,/hreflang|locale-switch/);
      assert.match(html,/<\/nav><div class="utilities header-tools"><a class="locale-switch"/);
    }
    assert.match(docs,/surface-links/);assert.doesNotMatch(docs,/class="engineering-grid"/);
  }
  const css=readFileSync(new URL('public/developers/site.css',import.meta.url),'utf8');
  assert.match(css,/\.product-tabs\{[^}]*overflow-x:auto/);assert.match(css,/minmax\(0,1fr\)/);
  assert.match(css,/@media\(max-width:540px\)/);
  assert.match(css,/\.engineering #eng-products-title:lang\(en\)\{[^}]*overflow-wrap:break-word/,'English engineering heading has localized emergency wrapping');
});

test('developer language link preserves only existing reciprocal declared section anchors',()=>{
  const navAnchors=html=>[...html.match(/<aside class="on-page">([\s\S]*?)<\/aside>/)[1].matchAll(/href="(#developer-[a-z]+-(?:start|api|architecture))"/g)].map(m=>m[1]);
  for(const lang of ['en','zh']){
    assert.doesNotMatch(renderDeveloperCenter(lang),/data-developer-locale-section/);
    assert.doesNotMatch(renderEngineeringCenter(lang),/data-developer-locale-section/);
    for(const product of developerProducts){
      const html=renderDeveloperCenter(lang,product),peer=renderDeveloperCenter(lang==='en'?'zh':'en',product);
      const anchors=navAnchors(html);assert.deepEqual(anchors,navAnchors(peer));
      assert.ok(anchors.every(hash=>html.includes('id="'+hash.slice(1)+'"')&&peer.includes('id="'+hash.slice(1)+'"')));
      const original=html.match(/<a class="locale-switch" href="([^"]+)"/)[1];
      assert.equal(new URL(original,base+developerPath(lang,product)).href,base+developerPath(lang==='en'?'zh':'en',product));
      const script=html.match(/<script type="module" data-developer-locale-section>([\s\S]*?)<\/script>/);
      assert.ok(script,'language section preservation is in the generated product page');
      let href=original,update;
      const link={getAttribute:k=>{assert.equal(k,'href');return href},setAttribute:(k,v)=>{assert.equal(k,'href');href=v}};
      const document={
        querySelector:s=>{assert.equal(s,'.header-tools .locale-switch');return link},
        querySelectorAll:s=>{assert.equal(s,'.on-page nav a');return anchors.map(a=>({getAttribute:k=>{assert.equal(k,'href');return a}}))},
        getElementById:id=>anchors.includes('#'+id)?{}:null
      };
      const window={location:{hash:anchors[0]},addEventListener:(name,fn)=>{assert.equal(name,'hashchange');update=fn}};
      runInNewContext(script[1],{document,window});
      assert.equal(href,original+anchors[0]);
      for(const hash of [...anchors,'','#developer-unknown-api','#javascript:alert(1)','#developer-cli-api','#developer-data-api','#developer-data-api?query=private']){
        window.location.hash=hash;update();
        assert.equal(href,original+(anchors.includes(hash)?hash:''));
      }
      // A matching navigation string without a corresponding section must not be copied.
      document.getElementById=()=>null;window.location.hash=anchors[0];update();assert.equal(href,original);
    }
  }
});

test('seven distinct package guides reachable from engineering in both languages',()=>{
  for(const lang of ['en','zh']){
    assert.ok(renderEngineeringCenter(lang).includes('href="../developers/#npm-packages"'));
    const html=renderDeveloperCenter(lang);
    const shelf=html.match(/<section id="npm-packages"[^>]*>([\s\S]*?)<\/section>/)[1], links=new Set();
    for(const key of ['cli','data','eval','suite','dsh-pass','pass-plugins','pass']){
      const item=shelf.match(new RegExp('<article class="doc-card" id="npm-'+key+'">([\\s\\S]*?)</article>'))[1];
      const [guide,npm]=[...item.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]);
      const version=contracts.products[key]?.version??contracts.products[key]?.previewPackage?.version??catalog.pass.pluginVersion;
      assert.equal(npm,'https://www.npmjs.com/package/@fundlix/'+key+'/v/'+version);
      if(!guide.startsWith('https:')){
        const [page,anchor]=guide.split('/#');
        assert.ok(renderDeveloperCenter(lang,page).includes('id="'+anchor+'"'),guide);
      }else{
        if(key==='dsh-pass'){
          const path=(lang==='zh'?'':'en/')+'dsh/';
          assert.equal(guide,'https://fundlix.net/pass/'+path);
          assert.ok(readFileSync(new URL('../pass-site/public/'+path+'index.html',import.meta.url),'utf8').includes('@fundlix/dsh-pass'));
        }else assert.equal(guide,'https://github.com/'+catalog.pass.repository+'/blob/dsh-v'+version+'/docs/private-hosts.md');
      }
      links.add(guide);
    }
    assert.equal(links.size,7);
    assert.ok(!shelf.includes('@fundlix/devops'));
  }
});

test('CLI is an independent package page and historical Agent links still resolve',()=>{
  for(const lang of ['en','zh']){
    const agent=renderDeveloperCenter(lang,'agent'),cli=renderDeveloperCenter(lang,'cli');
    assert.equal((agent.match(/class="doc-channel"/g)||[]).length,1);
    for(const part of ['start','api','architecture']){
      assert.ok(agent.includes('id="developer-cli-'+part+'"'));
      assert.ok(agent.includes('href="../cli/#developer-cli-'+part+'"'));
      assert.ok(cli.includes('id="developer-cli-'+part+'"'));
    }
    assert.ok(!agent.includes(esc(contracts.products.cli.guides[0].commands[0])));
    assert.ok(cli.includes(esc(contracts.products.cli.guides[0].commands[0])));
    assert.ok(cli.includes('href="'+base+developerPath(lang,'cli')+'"'));
    assert.ok(cli.includes('@fundlix/cli'));
  }
});

test('first-run examples explain exact released results without mixing Suite initialization',()=>{
  const expected={cli:['2.3.2','denominator: 4'],data:['1.8.0','synthetic:unit-nav'],eval:['0.9.0','Cases: 6 · Pass: 1 · Fail: 1 · Blocked: 1 · Unscored: 3'],suite:['0.6.1','structuralOnly: true']};
  for(const lang of ['en','zh'])for(const [key,[version,result]] of Object.entries(expected)){
    const row=contracts.products[key],html=renderDeveloperCenter(lang,key);
    if(row.version!==version)continue;
    const cmd=html.match(/<code id="first-run-command">([\s\S]*?)<\/code>/)[1];
    assert.ok(html.includes(result));
    assert.ok(html.includes('Node 24.24.0')&&html.includes('role="status"'));
    assert.equal((html.match(/data-copy-first-run hidden/g)||[]).length,1);
    const expectedCommand=key==='suite'?row.guides[0].commands[0]:row.guides[0].commands.join('\n');
    assert.equal(cmd,esc(expectedCommand));
    if(key==='suite'){
      assert.doesNotMatch(cmd,/\binit\b/);
      assert.ok(html.indexOf('id="first-run-command"')<html.indexOf(esc(row.guides[0].commands[1])));
    }
  }
  for(const key of ['agent','pass','devops',''])assert.doesNotMatch(renderDeveloperCenter('en',key),/data-first-run-copy/);
});
test('copy first-run command uses visible text and selects it on clipboard denial',async()=>{
  if(contracts.products.cli.version!=='2.3.2')return;
  const html=renderDeveloperCenter('en','cli');
  const script=html.match(/<script type="module" data-first-run-copy>([\s\S]*?)<\/script>/)[1];
  for(const denied of [false,true]){
    let callback,written,selected=false;
    const button={hidden:true,dataset:{copied:'ok',manual:'select'},addEventListener:(event,cb)=>{assert.equal(event,'click');callback=cb;}};
    const code={textContent:contracts.products.cli.guides[0].commands[0]},status={textContent:''};
    const range={selectNodeContents:target=>{assert.equal(target,code);selected=true;}};
    const document={querySelector:()=>button,getElementById:id=>id==='first-run-command'?code:status,createRange:()=>range};
    const navigator={clipboard:{writeText:async value=>{if(denied)throw Error('denied');written=value;}}};
    const window={getSelection:()=>({removeAllRanges(){},addRange(r){assert.equal(r,range);}})};
    runInNewContext(script,{document,navigator,window});
    assert.equal(button.hidden,false);
    await callback();
    assert.equal(status.textContent,denied?'select':'ok');
    assert.equal(selected,denied);
    if(!denied)assert.equal(written,code.textContent);
  }
});

test('Eval links directly to the shared offline workbench; package links have distinct accessible names',()=>{
  for(const lang of ['en','zh']){
    const doc=renderDeveloperCenter(lang), en=lang==='en';
    for(const key of ['cli','data','eval','suite','dsh-pass','pass-plugins','pass']){
      const startName=(en?'Getting started':'查看上手指南')+' · @fundlix/'+key;
      assert.ok(doc.includes('aria-label="'+startName+'"'));
      assert.ok(doc.includes('aria-label="npm · @fundlix/'+key+' '));
    }
    const evalPage=renderDeveloperCenter(lang,'eval');
    const target=(en?'../../':'../../../')+'eval/workbench/';
    assert.ok(evalPage.includes('href="'+target+'"'));
    assert.ok(evalPage.indexOf('href="'+target+'"')<evalPage.indexOf('id="first-run-command"'));
    assert.ok(evalPage.includes(en?'Open offline workbench (Chinese)':'打开离线工作台'));
  }
});


test('Agent release note follows the qualified server tag and never upgrades CLI or claims deployment',()=>{
  const {agent,cli,data}=contracts.products;
  for(const lang of ['en','zh']){
    const note=updateNote(lang,'agent',{version:true});
    assert.ok(note.includes('Server release '+agent.version)||note.includes('服务端正式版 '+agent.version));
    assert.ok(note.includes('CLI npm '+cli.version));
    assert.ok(note.includes('/releases/tag/'+agent.tag));
    assert.ok(note.includes(lang==='zh'?'不代表已核实托管生产部署；CLI 独立发行':'not a verified hosted deployment; the CLI is released separately'));
    assert.doesNotMatch(note,/data-source-update="agent"|Source update \(not a new release\)|源码进展/);
    const cliPage=renderDeveloperCenter(lang,'cli');
    assert.ok(cliPage.includes('data-release-update="agent"'));
    assert.ok(cliPage.includes('@fundlix/cli@'+cli.version));
    assert.ok(cliPage.includes('/releases/tag/'+agent.tag));
    assert.ok(updateNote(lang,'data',{version:true}).includes('data-source-update="data"'));
    assert.ok(updateNote(lang,'data',{version:true}).includes('npm '+data.version));
  }
})
