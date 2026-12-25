import test from 'node:test';
import assert from 'node:assert/strict';
import contracts from './developer-contracts.json' with { type: 'json' };
import catalog from './developer-catalog.json' with { type: 'json' };
import { validateContracts, renderDeveloperCenter } from './developer-center.mjs';

test('stable package, server, and source-preview identities are separated', () => {
  const data=validateContracts();
  assert.equal(data.products.agent.kind,'release');
  assert.equal(data.products.cli.kind,'npm');
  assert.ok(data.products.cli.candidateArtifactSha256);
  assert.equal(data.products.pass.package,undefined);
  assert.equal(data.products.devops.version,undefined);
  if (data.products.eval.version === '0.8.0') assert.deepEqual(data.products.eval.package.exports,['.','./core']);
});
test('contract validator rejects bad identities and package metadata', () => {
  const alter=(fn)=>{const x=structuredClone(contracts);fn(x.products);assert.throws(()=>validateContracts(x));};
  alter(p=>p.eval.commit='main');
  alter(p=>p.eval.package.integrity='unknown');
  alter(p=>p.eval.package.tarball='https://other.invalid/eval.tgz');
  alter(p=>p.pass.package={name:'@fundlix/pass'});
  alter(p=>delete p.data.documents['API.md']);
  alter(p=>p.data.version='unknown');
});
test('both language pages expose all exact immutable docs; preview is never advertised as npm', () => {
  for (const lang of ['en','zh']) {
    const html=renderDeveloperCenter(lang);
    for(const [key,cfg] of Object.entries(catalog)) {
      assert.ok(html.includes('id="developer-'+key+'"'));
      const row=contracts.products[key];
      for(const [,,path] of cfg.docs) assert.ok(html.includes('https://github.com/'+cfg.repository+'/blob/'+row.commit+'/'+path));
    }
    const evalSection=html.split('id="developer-eval"')[1].split('</section>')[0];
    if(contracts.products.eval.version==='0.8.0')assert.doesNotMatch(evalSection,/\.\/ordinary/);
    const passSection=html.split('id="developer-pass"')[1].split('</section>')[0];
    assert.doesNotMatch(passSection,/npmjs\.com|registry\.npmjs\.org/);
    assert.match(passSection,/\.\/conversation-import/);
  }
});

test('source excerpts are bounded, escaped and evidence labels match each channel', () => {
  const data=structuredClone(contracts);
  for(const lang of ['en','zh']) {
    const html=renderDeveloperCenter(lang,data);
    for(const [key,row] of Object.entries(data.products)) {
      const section=html.split('id="developer-'+key+'"')[1].split('</section>')[0];
      if(row.package) {
        const label=row.package.evidence==='verified-tarball'
          ? (lang==='en'?'Verified archive bytes and API declarations':'压缩包字节及 API 声明已核验')
          : (lang==='en'?'Official published registry declarations; archive integrity recorded':'官方已发行 registry 声明；已记录压缩包 SRI');
        assert.ok(section.includes(label),key);
      }
      assert.ok(row.excerpts.length>0,key);
    }
  }
  data.products.agent.excerpts[0].items=['<script>alert(1)</script>'];
  const html=renderDeveloperCenter('en',data);
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.doesNotMatch(html,/<script>alert/);
  data.products.agent.excerpts[0].items=['x'.repeat(221)];
  assert.throws(()=>renderDeveloperCenter('en',data));
});
