import assert from 'node:assert/strict';
import catalog from './developer-catalog.json' with { type: 'json' };
import contracts from './developer-contracts.json' with { type: 'json' };
import versions from './package-versions.json' with { type: 'json' };

const pin = /^[0-9a-f]{40}$/;
const hex = /^[0-9a-f]{64}$/;
const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const sri = /^sha512-[A-Za-z0-9+/]{86}==$/;
const safeToken = /^[A-Za-z0-9@_./-]+$/;
export function validateContracts(data = contracts, configs = catalog, pins = versions) {
  assert.equal(data.schemaVersion, 1);
  assert.deepEqual(Object.keys(data.products), Object.keys(configs));
  for (const [key, cfg] of Object.entries(configs)) {
    const row = data.products[key];
    assert.equal(row.repository, cfg.repository);
    assert.equal(row.repositoryId, cfg.repositoryId);
    assert.equal(row.kind, cfg.kind);
    assert.match(row.commit, pin);
    assert.match(row.tree, pin);
    assert.deepEqual(Object.keys(row.documents).sort(), cfg.docs.map(d => d[2]).sort());
    for (const blob of Object.values(row.documents)) assert.match(blob, pin);
    assert.deepEqual(row.excerpts.map(group=>group.path),cfg.excerpts.map(spec=>spec.path));
    for(const group of row.excerpts) {
      assert.ok(group.path in row.documents && group.items.length>0 && group.items.length<=8);
      assert.equal(new Set(group.items).size,group.items.length);
      for(const item of group.items) assert.ok(typeof item==='string' && item.length<=220 && !/[\u0000-\u001f\u007f]/.test(item));
    }
    if (cfg.kind === 'preview') {
      assert.equal(row.version, undefined);
      assert.equal(row.package, undefined);
      assert.equal(row.tag, undefined);
      if (key === 'pass') {
        for (const name of ['exports', 'bins']) {
          assert.ok(Array.isArray(row.previewInterfaces[name]));
          for (const value of row.previewInterfaces[name]) assert.match(value,safeToken);
        }
      }
      continue;
    }
    assert.match(row.version, stable);
    assert.equal(row.tag, (cfg.tagPrefix ?? 'v') + row.version);
    assert.match(row.releaseCommit, pin);
    if (cfg.kind === 'release') {
      assert.equal(row.commit, row.releaseCommit);
      assert.equal(row.package, undefined);
      assert.ok(Array.isArray(row.layers) && row.layers.length);
      for (const layer of row.layers) assert.ok(typeof layer.en === 'string' && typeof layer.zh === 'string');
      continue;
    }
    const pkg = row.package;
    assert.equal(pkg.name, '@fundlix/' + key);
    assert.equal(pkg.tarball, 'https://registry.npmjs.org/' + pkg.name + '/-/' + key + '-' + row.version + '.tgz');
    assert.match(pkg.integrity, sri);
    assert.ok(["published-registry-manifest", "verified-tarball"].includes(pkg.evidence));
    if (pkg.evidence === "verified-tarball") {
      assert.match(pkg.sha256, hex);
      assert.match(pkg.manifestSha256, hex);
    }
    assert.ok(Array.isArray(pkg.exports) && Array.isArray(pkg.bins) && Array.isArray(pkg.declarations));
    for (const values of [pkg.exports, pkg.bins, pkg.declarations]) {
      assert.deepEqual(values, [...new Set(values)].sort());
      for (const value of values) assert.match(value, safeToken);
    }
    if (key in pins) assert.equal(row.version, pins[key], key + ': inconsistent product package pin');
    if (key === 'cli') assert.match(row.candidateArtifactSha256, hex);
  }
  return data;
}

const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const a = (target, label) => '<a href="' + esc(target) + '">' + esc(label) + '</a>';
const p = value => '<p>' + esc(value) + '</p>';
const codes = values => values.map(v => '<code>' + esc(v) + '</code>').join(' · ');

export function renderDeveloperCenter(lang, data = contracts) {
  validateContracts(data);
  const zh = lang === 'zh';
  const localized = (en, cn) => zh ? cn : en;
  return '<nav aria-label="' + localized('Jump to a product','跳转产品') + '" class="actions">' +
    Object.entries(catalog).map(([key,cfg]) => a('#developer-' + key,cfg.title)).join(' · ') + '</nav>' +
    '<p class="highlight">' + localized(
      'Published npm declarations come from official registry metadata or verified archive bytes, as labeled below, not a development branch. Source previews are separate. Each selected source excerpt links to its exact documented commit.',
      'npm 已发行入口依据官方 registry 声明或已校验压缩包字节（下方分别标识），而不是开发分支。源码预览独立标识；每组源码摘录都指向确切提交。') + '</p>' +
    Object.entries(catalog).map(([key,cfg]) => {
      const row = data.products[key];
      const url = 'https://github.com/' + cfg.repository;
      const blob = url + '/blob/' + row.commit + '/';
      const state = row.kind === 'preview' ? localized('Source preview','源码预览') :
        row.kind === 'npm' ? localized('Published npm','npm 已发行') + ' · ' + row.version :
          localized('Server release','服务端发行') + ' · ' + row.version;
      const pkg = row.package;
      return '<section class="section" id="developer-' + key + '"><h2>' + esc(cfg.title) + '</h2>' +
        '<p><span class="tag">' + esc(state) + '</span> ' + a(url + '/tree/' + row.commit, row.commit.slice(0,12)) +
        (row.tag ? ' · ' + a(url + '/tree/' + row.releaseCommit, row.tag) : '') + '</p>' +
        p(cfg.summary[Number(zh)]) +
        (row.layers ? '<ol class="cards three">' + row.layers.map(layer => '<li class="card">' + esc(zh ? layer.zh : layer.en) + '</li>').join('') + '</ol>' : '') +
        (row.previewInterfaces ? '<p>' + localized('Source exports (not npm): ','源码导出（非 npm）：') + codes(row.previewInterfaces.exports) +
          '<br>' + localized('Source CLI entry points: ','源码 CLI 入口：') + codes(row.previewInterfaces.bins) + '</p>' : '') +
        (pkg ? '<div class="card"><h3>' + esc(pkg.name) + '</h3>' +
          p(pkg.evidence==='verified-tarball'
            ? localized('Verified archive bytes and API declarations','压缩包字节及 API 声明已核验')
            : localized('Official published registry declarations; archive integrity recorded','官方已发行 registry 声明；已记录压缩包 SRI')) +
          '<p>' + localized('SDK exports: ','SDK 导出：') + (codes(pkg.exports) || localized('not declared','未声明')) +
          '<br>' + localized('CLI binaries: ','CLI 命令：') + (codes(pkg.bins) || localized('not declared','未声明')) +
          (pkg.declarations.length ? '<br>' + localized('Type declarations: ','类型声明：') + codes(pkg.declarations) : '') + '</p>' +
          '<p>' + a('https://www.npmjs.com/package/' + pkg.name + '/v/' + row.version, localized('Exact npm version','确切 npm 版本')) +
          ' · ' + a(pkg.tarball,localized('Download exact package','下载确切包')) + '</p>' +
          '<details><summary>' + localized('Package integrity','包完整性凭据') + '</summary><p><code class="filing-digest">' + esc(pkg.integrity) + '</code></p></details></div>' : '') +
        row.excerpts.map((group,n)=>'<article class="card"><h3>'+esc(cfg.excerpts[n].label[Number(zh)])+'</h3><ul>'+
          group.items.map(item=>'<li><code>'+esc(item)+'</code></li>').join('')+'</ul><p>'+
          a(blob+group.path,localized('Exact source excerpt and full reference','确切源码摘录及完整文档'))+'</p></article>').join('') +
        '<h3>' + localized('API and architecture references','API 与架构文档') + '</h3><ul>' +
        cfg.docs.map(([en,cn,path]) => '<li>' + a(blob + path,localized(en,cn)) + '</li>').join('') +
        '</ul></section>';
    }).join('');
}
