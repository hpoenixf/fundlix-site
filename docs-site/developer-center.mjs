import { headerUtilities } from './header-utilities.mjs';
import assert from 'node:assert/strict';
import catalog from './developer-catalog.json' with { type: 'json' };
import contracts from './developer-contracts.json' with { type: 'json' };
import versions from './package-versions.json' with { type: 'json' };
import { shareMetadata } from './share-metadata.mjs';
import { updateNote } from './product-updates.mjs';

const pin = /^[0-9a-f]{40}$/;
const hex = /^[0-9a-f]{64}$/;
const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const alpha = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)-alpha\.(0|[1-9]\d*)$/;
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
    assert.deepEqual(row.guides.map(group=>group.path),cfg.guides.map(spec=>spec.path));
    for(const group of row.guides){assert.ok(group.path in row.documents && group.commands.length>0);
      for(const cmd of group.commands) assert.ok(typeof cmd==='string' && cmd.length<=500 && !/[\u0000-\u0008\u000b-\u001f\u007f]/.test(cmd));}
    if (cfg.kind === 'preview') {
      assert.equal(row.version, undefined);
      assert.equal(row.package, undefined);
      assert.equal(row.tag, undefined);
      if (key === 'pass') {
        for (const name of ['exports', 'bins']) {
          assert.ok(Array.isArray(row.previewInterfaces[name]));
          for (const value of row.previewInterfaces[name]) assert.match(value,safeToken);
        }
        const pkg = row.previewPackage;
        assert.equal(pkg.name, '@fundlix/pass');
        assert.match(pkg.version, alpha);
        assert.equal(pkg.channel, 'next');
        assert.equal(pkg.tarball, 'https://registry.npmjs.org/@fundlix/pass/-/pass-' + pkg.version + '.tgz');
        assert.match(pkg.integrity, sri);
        assert.match(pkg.sha256, hex);
        assert.match(pkg.manifestSha256, hex);
        assert.equal(pkg.evidence, 'verified-tarball');
        for (const name of ['exports', 'bins', 'declarations']) {
          assert.ok(Array.isArray(pkg[name]));
          assert.deepEqual(pkg[name], [...new Set(pkg[name])].sort());
          for (const value of pkg[name]) assert.match(value,safeToken);
        }
        for (const name of ['exports','bins']) assert.deepEqual(pkg[name],row.previewInterfaces[name]);
        for(const declaration of pkg.apiDeclarations??[]) {
          assert.ok(pkg.declarations.includes(declaration.path));
          assert.match(declaration.sha256,hex);
          assert.ok(declaration.names.length<=16 && declaration.names.every(name=>/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name)));
        }
        assert.match(cfg.pluginVersion, stable);
        const reviewed = [cfg.initialPreview, cfg.reviewedPreview].find(item => item.version === pkg.version);
        if (reviewed) {
          assert.equal(row.commit,reviewed.sourceCommit);
          assert.equal(pkg.sha256,reviewed.sha256);
        }
      } else assert.equal(row.previewPackage, undefined);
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
    for(const declaration of pkg.apiDeclarations??[]){
      assert.ok(pkg.evidence==='verified-tarball' && pkg.declarations.includes(declaration.path));
      assert.match(declaration.sha256,hex);
      assert.ok(declaration.names.length<=16 && declaration.names.every(name=>/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name)));
    }
    if (key in pins) assert.equal(row.version, pins[key], key + ': inconsistent product package pin');
    if (key === 'cli') {
      assert.equal(pkg.evidence, 'verified-tarball');
      assert.equal(row.candidateArtifactSha256, pkg.sha256, 'CLI candidate and npm archive differ');
    }
  }
  return data;
}

const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const a = (target, label) => '<a href="' + esc(target) + '">' + esc(label) + '</a>';
const p = value => '<p>' + esc(value) + '</p>';
const codes = values => values.map(v => '<code>' + esc(v) + '</code>').join(' · ');

// The CLI has its own release/documentation route, not a second product.
export const developerProducts = Object.freeze(Object.keys(catalog));
export const developerRoutes = Object.freeze(developerProducts.map(key=>'developers/'+key+'/'));
export const developerPublicFiles = Object.freeze(['developers/contracts.json','developers/site.css',...developerRoutes.flatMap(route=>[route+'index.html','zh-CN/'+route+'index.html'])]);
const channelKeys = product => product==='agent'?['agent','cli']:[product];
const shortName = key=>catalog[key].title.replace('Fundlix ','');
const origin='https://hpoenixf.com/fundlix/';
export const developerPath=(lang,product='')=>(lang==='zh'?'zh-CN/':'')+'developers/'+(product?product+'/':'');
const locale=lang=>lang==='zh'?'zh-CN':'en';
const relative=(from,to)=> {
  const [route,hash]=to.split('#');to=route;
  const a=from.split('/').filter(Boolean),b=to.split('/').filter(Boolean);
  while(a.length&&b.length&&a[0]===b[0]){a.shift();b.shift();}
  const path='../'.repeat(a.length)+(b.join('/')+(to.endsWith('/')&&b.length?'/':''))||'./';
  return path+(hash?'#'+hash:'');
};
const state=(row,lang)=>row.previewPackage?((lang==='zh'?'插件 ':'Plugins ')+catalog.pass.pluginVersion+' · SDK '+row.previewPackage.version):row.kind==='preview'?(lang==='zh'?'源码预览':'Source preview'):
  (row.kind==='npm'?'npm':'Server')+' '+row.version;
const heading=(id,title,body)=>'<section class="doc-section" id="'+esc(id)+'"><h2>'+esc(title)+'</h2>'+body+'</section>';
const card=(title,body)=>'<article class="doc-card"><h3>'+esc(title)+'</h3>'+body+'</article>';

// Both locales render their section navigation from the same channel keys.
// Keep the static language URL as a no-JS fallback; only a declared section
// that exists in this document may extend it. No other link is modified.
const localeSectionScript = `<script type="module" data-developer-locale-section>
const link = document.querySelector('.header-tools .locale-switch');
const target = link.getAttribute('href');
const sections = new Set(Array.from(document.querySelectorAll('.on-page nav a'), a => a.getAttribute('href')));
const sync = () => {
  const hash = window.location.hash;
  const known = /^#developer-[a-z]+-(?:start|api|architecture)$/.test(hash) &&
    sections.has(hash) && document.getElementById(hash.slice(1));
  link.setAttribute('href', target + (known ? hash : ''));
};
sync();
window.addEventListener('hashchange', sync);
</script>`;

// These are observations of the exact installed npm archives, not assumptions
// about a future release. A changed version falls back to its locked guide.
const firstRunEvidence = Object.freeze({
  cli: { version: '2.3.2', evidence: ['mode: fixture · denominator: 4 · semanticStatus: unreviewed','mode: fixture · denominator: 4 · semanticStatus: unreviewed'],
    result:['Four synthetic cases with receipts for saved reports; read the cases array. Runs are saved in the current directory. No live model quality is established.','4 条合成用例及保存报告的回执；查看 cases 数组。演示会在当前目录生成运行记录，不代表真实模型质量。'],
    next:['Choose more examples using fundlix demo --help after installation.','安装后使用 fundlix demo --help 选择更多示例。'] },
  data: { version: '1.8.0', evidence:['value: 1.2345 · observedOn: 2028-02-29 · source.reference: synthetic:unit-nav','value: 1.2345 · observedOn: 2028-02-29 · source.reference: synthetic:unit-nav'],
    result:['This is a fictional fund observation, not today’s price. It includes the date, metric, currency and source.','这是虚构的基金观察值，不是今天的价格；结果同时给出日期、指标、币种与来源。'],
    next:['Next generate sample.json or read the SDK and MCP reference.','下一步生成 sample.json，或查阅 SDK 与 MCP 参考。'] },
  eval: { version: '0.9.0', evidence:['Cases: 6 · Pass: 1 · Fail: 1 · Blocked: 1 · Unscored: 3','Cases: 6 · Pass: 1 · Fail: 1 · Blocked: 1 · Unscored: 3'],
    result:['All six cases appear, including failures and missing answers. These mixed verdicts are intentional; the demo has run correctly. No model was called.','六道题都在分母中，包括失败和缺答。这样的混合结果是故意设计的，说明演示已正常运行；未调用模型。'],
    next:['Next install locally and generate reports/result.md from saved answers.','下一步安装到本地项目，使用已保存原答生成 reports/result.md。'] },
  suite: { version: '0.6.1', evidence:['issues: [] · structuralOnly: true · semanticQuality: unverified','issues: [] · structuralOnly: true · semanticQuality: unverified'],
    result:['The bundled evidence check found no structural issues; it does not certify semantic quality or install any Skills.','内置工程证据示例未发现结构问题，不代表语义质量通过，也没有安装任何 Skills。'],
    next:['Only if you want Skills in a real project, use the separate initializer below.','只有确实希望给项目安装 Skills 时，才进入下方独立初始化步骤。'] }
});
const copyFirstRunScript = `<script type="module" data-first-run-copy>
const button = document.querySelector('[data-copy-first-run]');
if (button) {
  const code = document.getElementById('first-run-command');
  const status = document.getElementById('first-run-copy-status');
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = button.dataset.copied;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      if (selection) { selection.removeAllRanges(); selection.addRange(range); }
      status.textContent = button.dataset.manual;
    }
  });
}
</script>`;

function firstRunGuide(lang,key,row,cfg,guide,blob){
  const zh=lang==='zh',n=Number(zh),t=(en,cn)=>zh?cn:en,info=firstRunEvidence[key];
  if (!info||info.version!==row.version) return '';
  const commands=key==='suite'?guide.commands.slice(0,1):guide.commands;
  const notice=t('Use Node 24.24.0 (tested here), npm and a fresh empty directory. The first package download needs internet; the example needs no API key or model account. See the exact npm version for other supported Node releases.',
    '使用已实测的 Node 24.24.0 和 npm，在新建空目录中操作。首次下载需要联网；合成示例无需 API Key 或模型账号。其他支持的 Node 版本见确切 npm 版本。');
  return card(t('1 · Run your first example','1 · 跑通第一个示例'),
    p(notice)+p(cfg.guides[0].note[n])+
    '<pre><code id="first-run-command">'+esc(commands.join('\n'))+'</code></pre>'+
    '<div class="copy-first-run"><button type="button" data-copy-first-run hidden data-copied="'+t('Copied','已复制')+'" data-manual="'+t('Selected. Copy with your usual shortcut.','已选中，请用系统快捷键复制。')+'">'+t('Copy commands','复制命令')+'</button><span id="first-run-copy-status" role="status"></span></div>'+
    '<h4>'+t('What success looks like','如何知道已跑通')+'</h4><p><code>'+esc(info.evidence[n])+'</code></p>'+p(info.result[n])+
    '<details><summary>'+t('Did the first command fail?','第一条命令失败怎么办？')+'</summary><p>'+
    esc(t('Check node --version and npm --version. If the first download fails, verify npm connectivity and permissions in a fresh writable directory. Keep the exact package version; this example does not need a key.','先用 node --version 和 npm --version 核对环境；首次下载失败时检查 npm 联网与空目录写入权限。保留确切包版本，不必配置密钥。'))+'</p>'+
    (key==='data'?p(t('The commands shown use Bash or Zsh project paths. On another shell, follow the package’s platform-specific installation instructions; do not reuse an unrelated project.','示例使用 Bash / Zsh 项目路径。若使用其他终端，请按包文档核对安装路径，不要在无关项目里初始化。')):'')+
    '<p>'+a(blob+guide.path,t('Exact source guide ↗','确切版本源指南 ↗'))+' · '+a('https://www.npmjs.com/package/'+row.package.name+'/v/'+row.version,t('Exact npm version ↗','确切 npm 版本 ↗'))+'</p></details>'+p(info.next[n]));
}

function channelContent(lang,key,row,cfg,multi){
  const zh=lang==='zh',t=(en,cn)=>zh?cn:en,blob='https://github.com/'+cfg.repository+'/blob/'+row.commit+'/',repo='https://github.com/'+cfg.repository;
  const pkg=row.package??row.previewPackage;
  const packageVersion=row.version??row.previewPackage?.version;
  const prefix='developer-'+key;
  // Source-level release and preview channels need an exact checkout before local guides.
  // Repository and commit are validated above; no floating branch, install or service startup.
  const checkout=(row.kind==='preview'||row.kind==='release')?card(t('Check out the exact source','检出确切源码'),
    p(t('Run in a new empty parent directory. This only downloads and checks out the pinned source.','在新建空目录中执行；仅下载并检出锁定的源码。'))+
    '<pre><code>'+esc(['git clone --no-checkout '+repo+'.git','cd '+cfg.repository.split('/')[1],
      'git checkout --detach '+row.commit].join(' && \\\n  '))+'</code></pre>'):'';
  const pluginDocs=repo+'/blob/dsh-v'+cfg.pluginVersion+'/';
  const plugins=key==='pass'?card(t('Share one memory with an assistant','给助手分享一条记忆')+' · '+cfg.pluginVersion,
    p(t('On a trusted single-user Linux x64 machine, pick one plugin below. Use Node 24.24.0 for DSH. The private vault and plugin CLIs also run on Node 26.11.1 or later 26.x. DSH Web has separate requirements.',
        '在可信的单用户 Linux x64 机器上，按宿主选择一个插件。DSH 推荐 Node 24.24.0。私人库和插件命令行也支持 Node 26.11.1 起的 26.x，DSH Web 有单独的版本要求。'))+
    '<ul class="api-list"><li>'+a(pluginDocs+(zh?'integrations/dsh/README.md':'docs/dsh-first-session.en.md'), 'DSH Web ↗')+
    ' · <code>@fundlix/dsh-pass@'+cfg.pluginVersion+'</code> '+esc(t('Approve in the terminal, then use /pass select in the same session.', '在终端批准后，回到原会话执行 /pass select。'))+'</li><li>'+
    a(pluginDocs+'docs/private-hosts.md','Codex / OpenCode ↗')+' · <code>@fundlix/pass-plugins@'+cfg.pluginVersion+'</code> '+
    esc(t('One read per grant. OpenCode 2.0.6 also requires one-time permission and confirmation in the Pass form.', '每次授权只读一次。OpenCode 2.0.6 还需在权限框选择仅允许一次，并在 Pass 表单确认。'))+'</li></ul>'+
    '<p>'+a(pluginDocs+'docs/mac-desktop.md',t('Apple Silicon source preview ↗','Apple Silicon 源码预览 ↗'))+' · '+
    esc(t('Use invented records in a temporary home on local APFS. Run setup from the installed plugin, then doctor and serve. After upgrading, stop the old service and repeat setup before restarting.',
          '仅在本地 APFS 的临时主目录中使用虚构记录。安装插件后依次执行 setup、doctor 和 serve。升级时先停旧服务，重新运行 setup 后再启动。'))+'</p>'):'';
  // Only show the briefing guide for reviewed SDK archives.
  // Do not inherit these version-specific facts if a different alpha is qualified.
  const reviewedPassPreview=key==='pass'&&[cfg.initialPreview,cfg.reviewedPreview].some(item=>item.version===row.previewPackage?.version);
  const briefingGuide=reviewedPassPreview?'<p>'+a(blob+'docs/records-and-sync.md#manual-cross-agent-startup-briefing',
    t('Manual synthetic memory briefing (JSON / Markdown) ↗','手工合成记忆简报（JSON / Markdown）↗'))+' · '+
    esc(t('Select reviewed current fixture records as shown in the guide; use','按指南选取已审阅的当前合成记忆，使用'))+' <code>./node_modules/.bin/fundlix-pass</code> '+
    esc(t('instead of the source CLI; no automatic sync or vendor connection.','替代源码 CLI，不会自动同步或连接其他 AI 助手。'))+'</p>':'';
  const previewInstall=row.previewPackage?card(t('Try the separate SDK and MCP preview','单独试用 SDK 和 MCP 预览'),
    p(t('Linux and Node 24.24.0, in a new fixture directory only. The npm next channel is experimental, not a stable production release. Do not enter real personal data or credentials.',
      '在 Linux / Node 24.24.0 的新建合成数据目录中使用。npm next 是实验预览，不是稳定生产版；不要输入真实个人数据或凭据。')+(reviewedPassPreview?t(' The CLI/MCP demo key is publicly derivable and offers no real confidentiality.',' CLI/MCP 演示密钥公开可推导，无法保护真实资料。'):''))+
    '<pre><code>'+esc(['mkdir pass-preview && cd pass-preview','npm init -y',
      'npm install --save-exact --ignore-scripts @fundlix/pass@'+packageVersion,
      './node_modules/.bin/fundlix-pass --help'].join('\n'))+'</code></pre>'+briefingGuide):'';
  const browserEval=key==='eval'?card(t('Try in the browser (no installation)','不安装，先在浏览器试一次'),
    p(t('Open the Chinese offline workbench with the six built-in fictional cases. Freeze the selection and score the bundled answers. You can inspect the four outcome counts without a model or API key; return here for npm and SDK integration.',
        '打开离线工作台，使用内置六道虚构题，先冻结范围再给预制答案打分。无需模型或 API Key 就能看到四类判定；需要接入 npm 或 SDK 时再回到本页。'))+
    '<p>'+a(relative(developerPath(lang,key),'eval/workbench/'),t('Open offline workbench (Chinese) →','打开离线工作台 →'))+'</p>'):'';
  const first=firstRunGuide(lang,key,row,cfg,row.guides[0],blob);
  const guides=row.guides.map((g,n)=>{
    if(n===0&&(first||key==='suite')){
      if(key!=='suite')return first;
      const demo=first||card(t('1 · Run your first example','1 · 跑通第一个示例'),
        p(t('Start in a fresh directory. The demo does not install Skills; the initial npm download needs internet.','先在新建空目录中操作。演示不安装 Skills；首次 npm 下载需要联网。'))+
        '<pre><code>'+esc(g.commands[0])+'</code></pre><p>'+a(blob+g.path,t('Exact source guide ↗','确切版本源指南 ↗'))+'</p>');
      return demo+card(t('2 · Optional project initialization','2 · 按需初始化项目'),
        p(t('Only run in the intended project. Review the selected Skills and target in the interactive initializer before confirming; cancel if unsure.','仅在目标项目中执行。交互初始化时先核对选中的 Skills 和目标目录，不确定就取消。'))+
        '<pre><code>'+esc(g.commands.slice(1).join('\n'))+'</code></pre>'+
        '<p>'+a(blob+g.path,t('Full versioned tutorial ↗','完整版本教程 ↗'))+'</p>');
    }
    return card(cfg.guides[n].label[Number(zh)],p(cfg.guides[n].note[Number(zh)])+'<pre><code>'+esc(g.commands.join('\n'))+'</code></pre>'+
      '<p>'+a(blob+g.path,t('Full versioned tutorial ↗','完整版本教程 ↗'))+'</p>');
  }).join('');
  const guide=heading(prefix+'-start',t('Quick start & initialization','快速开始与初始化'),
    browserEval+plugins+(previewInstall?'<div id="pass-sdk-quick-start">'+previewInstall+'</div>':'')+checkout+guides);
  const packageAPI=pkg?card(pkg.name,
      '<p class="evidence">'+esc(pkg.evidence==='verified-tarball'
        ?((pkg.apiDeclarations??[]).length?t('Verified archive bytes and API declarations','压缩包字节及 API 声明已核验'):
          t('Verified archive bytes, SDK exports and CLI entry points','已核验压缩包字节、SDK 导出与 CLI 入口'))
        :t('Official published registry declarations; archive integrity recorded','官方已发行 registry 声明；已记录压缩包 SRI'))+'</p>'+
      '<dl class="kv"><dt>'+t('SDK exports','SDK 导出')+'</dt><dd>'+(codes(pkg.exports)||t('Not declared','未声明'))+'</dd><dt>'+t('CLI binaries','CLI 命令')+'</dt><dd>'+(codes(pkg.bins)||t('Not declared','未声明'))+'</dd>'+
      (pkg.declarations.length?'<dt>'+t('Type declarations','类型声明')+'</dt><dd>'+codes(pkg.declarations)+'</dd>':'')+'</dl>'+
      (pkg.apiDeclarations??[]).map(entry=>'<p class="evidence">'+t('Selected named exports generated from verified archive declaration','由已校验包声明生成的具名导出选摘')+' · <code>'+esc(entry.path)+'</code></p><div class="symbols">'+codes(entry.names)+'</div>').join('')+
      '<p>'+a('https://www.npmjs.com/package/'+pkg.name+'/v/'+packageVersion,t('Exact npm version','确切 npm 版本'))+' · '+a(pkg.tarball,t('Download package','下载确切包'))+'</p>'+
      '<details><summary>'+t('Package integrity','包完整性凭据')+'</summary><p><code>'+esc(pkg.integrity)+'</code></p></details>'):'';
  const preview=row.previewInterfaces&&!row.previewPackage?card(t('Source interface declarations, not npm','源码接口声明，非 npm'),
    '<dl class="kv"><dt>'+t('Source exports','源码导出')+'</dt><dd>'+codes(row.previewInterfaces.exports)+'</dd><dt>'+t('CLI entry points','CLI 入口')+'</dt><dd>'+codes(row.previewInterfaces.bins)+'</dd></dl>'):'';
  const api=heading(prefix+'-api',t('API, CLI & MCP','API、CLI 与 MCP'),
    packageAPI+preview+row.excerpts.map((group,n)=>card(cfg.excerpts[n].label[Number(zh)],
      '<ul class="api-list">'+group.items.map(item=>'<li><code>'+esc(item)+'</code></li>').join('')+'</ul>'+ (cfg.excerpts[n].kind==='mcp-schema'?p(t('Top-level inputs only; ? means optional. See the source for nested and runtime-specific schemas.','仅展示顶层输入，? 表示可选；嵌套结构和运行时条件见源码。')):'') + '<p>'+a(blob+group.path,t('Exact source reference ↗','确切源码参考 ↗'))+'</p>')).join(''));
  const architecture=heading(prefix+'-architecture',t('Architecture & exact source','架构与确切源码'),
    (row.layers?'<ol class="layer-grid">'+row.layers.map((layer,n)=>'<li><span>0'+(n+1)+'</span>'+esc(zh?layer.zh:layer.en)+'</li>').join('')+'</ol>':'')+
    '<div class="source-list">'+cfg.docs.map(([en,cn,path])=>'<a href="'+esc(blob+path)+'"><span>'+esc(zh?cn:en)+'</span><small>'+esc(path)+'</small></a>').join('')+'</div>'+
    '<p class="evidence">'+t('Source commit','源码提交')+' '+a(repo+'/tree/'+row.commit,row.commit.slice(0,12))+(row.tag?' · '+a(repo+'/tree/'+row.releaseCommit,row.tag):'')+'</p>');
  const channelTitle=key==='agent'?t('Agent server','Agent 服务端'):cfg.title;
  const channelHeading=multi?'<div class="channel-heading"><h2>'+esc(channelTitle)+'</h2><span class="pill">'+esc(state(row,lang))+'</span></div>':'';
  const detail=multi&&key==='cli'?p(cfg.summary[Number(zh)]):'';
  return '<article class="doc-channel" id="'+prefix+'" aria-label="'+esc(cfg.title)+'">'+channelHeading+detail+guide+api+architecture+'</article>';
}

// Reuse the package owner's guides rather than maintaining a second set of
// install commands. These labels describe first results, not ecosystem layers.
function packageShelf(lang,data) {
  const zh=lang==='zh', t=(en,cn)=>zh?cn:en, rows=data.products;
  const pluginVersion=catalog.pass.pluginVersion;
  const passDocs='https://github.com/'+catalog.pass.repository+'/blob/dsh-v'+pluginVersion+'/';
  const entries=[
    ['cli', rows.cli.version, t('Run a first local demo','在本机跑通第一个示例'),
      t('Try the Fundlix CLI without deploying the Agent server.','先用 CLI 看一份演示结果，不必部署 Agent 服务端。'), 'cli/#developer-cli-start'],
    ['data', rows.data.version, t('Trace a financial observation','查一个数字的出处'),
      t('Read a value with its source, date and unit before using it in your application.','把数值、来源、日期和单位一起取回，再接进自己的应用。'), 'data/#developer-data-start'],
    ['eval', rows.eval.version, t('Score saved answers','给已有回答重新打分'),
      t('Run an offline example and see which answers passed, failed or still need review.','先跑离线样例，看哪些回答通过、失败或仍待复核，不必重新调用模型。'), 'eval/#developer-eval-start'],
    ['suite', rows.suite.version, t('Try an engineering review workflow','试用一套工程评审流程'),
      t('Inspect the demo before choosing which workflow modules belong in your repository.','先看演示，再决定自己的仓库需要哪些工作流模块。'), 'suite/#developer-suite-start'],
    ['dsh-pass', pluginVersion, t('Recall a preference in DeepSeek Harness','让 DSH 会话记住一条偏好'),
      t('Save an invented preference locally. Pick one record to share with the current DSH Web session.','用虚构偏好试一次：先存在本机，再选一条交给当前 DSH Web 会话。'), 'https://fundlix.net/pass/'+(zh?'':'en/')+'dsh/'],
    ['pass-plugins', pluginVersion, t('Share one record with Codex or OpenCode','给 Codex 或 OpenCode 分享一条记录'),
      t('Choose the adapter for your local host and approve one read. The guide begins with the Linux installation.','按本地宿主选适配器，批准一次读取。指南从 Linux 安装开始。'), passDocs+'docs/private-hosts.md'],
    ['pass', rows.pass.previewPackage.version, t('Prototype a memory handoff','试做一份记忆交接'),
      t('Use the SDK preview with invented records to prepare a JSON or Markdown briefing. Not for real personal records.','用 SDK 预览和虚构记录准备一份 JSON 或 Markdown 简报，不使用真实个人资料。'), 'pass/#pass-sdk-quick-start']
  ];
  const cells=entries.map(([key,version,title,summary,guide])=>{
    const name='@fundlix/'+key;
    return '<article class="doc-card" id="npm-'+esc(key)+'"><h3>'+esc(title)+'</h3><div class="symbols"><code>'+esc(name)+'</code> <span class="pill">'+esc((key==='pass'?t('Preview · ','预览 · '):'')+version)+'</span></div>'+p(summary)+
      '<div class="intro-links"><a href="'+esc(guide)+'" aria-label="'+esc(t('Getting started','查看上手指南')+' · '+name)+'">'+t('Getting started →','查看上手指南 →')+'</a>'+
      '<a href="'+esc('https://www.npmjs.com/package/'+name+'/v/'+version)+'" aria-label="'+esc('npm · '+name+' '+version)+'">npm ↗</a></div></article>';
  });
  return '<section id="npm-packages" class="doc-section" aria-labelledby="npm-packages-title"><h2 id="npm-packages-title">'+t('Choose an npm package by task','按要做的事选 npm 包')+'</h2>'+
    p(t('Start with one guide. You do not need to install the full Fundlix stack.','只选当前任务所需的包，无须安装整套 Fundlix。'))+
    '<div class="product-grid">'+cells.join('')+'</div></section>';
}

function getProductLink(lang,key){
  if(key==='pass')return 'https://fundlix.net/pass/'+(lang==='zh'?'':'en/');
  if(key==='agent'||key==='cli')return (lang==='zh'?'zh-CN/':'')+'product/';
  if(key==='data'||key==='eval'||key==='suite')return (lang==='zh'?'zh-CN/':'')+key+'/';
  if(key==='devops')return (lang==='zh'?'zh-CN/':'')+'engineering/#devops';
}
export function renderDeveloperCenter(lang,product='',data=contracts){
  validateContracts(data);
  assert.ok(!product||developerProducts.includes(product));
  const zh=lang==='zh',t=(en,cn)=>zh?cn:en,from=developerPath(lang,product),peer=developerPath(zh?'en':'zh',product);
  const rel=to=>relative(from,to),home=zh?'zh-CN/':'';
  const canonical=origin+from;
  const title=product?catalog[product].title+' · '+t('Developer docs','开发者文档'):t('Developer documentation','开发者文档')+' · Fundlix';
  const description=product?catalog[product].summary[Number(zh)]:t('Independent, versioned technical reference for Fundlix products and npm packages.','先选产品，再按手头的版本查安装方法、命令和接口。');
  const tab=(key)=>'<a href="'+esc(rel(developerPath(lang,key)))+'"'+(product===key?' aria-current="page"':'')+'>'+esc(shortName(key))+'</a>';
  const tabs='<nav class="product-tabs" aria-label="'+t('Product documentation','产品文档')+'">'+developerProducts.map(tab).join('')+'</nav>';
  const note=t('Published contracts are release-bound. Source previews are labeled; examples are documentation, not a live service.','发行契约绑定确切版本；源码预览单独标识。示例是文档，不是线上服务。');
  let content;
  if(!product){
    content='<div class="intro"><div class="eyebrow">'+t('Developer center','开发者中心')+'</div><h1>'+t('Build with Fundlix','开发者文档')+'</h1>'+p(description)+'</div>'+
      packageShelf(lang,data)+'<h2>'+t('Product and architecture reference','产品与架构参考')+'</h2><div class="product-grid">'+developerProducts.map(key=>{
        const cfg=catalog[key],row=data.products[key];
        return '<a class="product-card" id="developer-'+key+'" href="'+esc(rel(developerPath(lang,key)))+'">'+
          '<span class="pill">'+esc(state(row,lang))+(key==='agent'?' · CLI '+esc(data.products.cli.version):'')+'</span><h2>'+esc(cfg.title)+'</h2>'+p(cfg.summary[Number(zh)])+'<span class="go">'+t('Open documentation →','查看开发文档 →')+'</span></a>';
      }).join('')+'</div><p class="evidence">'+esc(note)+'</p>';
  } else {
    const keys=channelKeys(product),repo='https://github.com/'+catalog[product].repository,productLink=getProductLink(lang,product);
    const back=productLink.startsWith('https://')?productLink:rel(productLink);
    const multi=keys.length>1, repoProduct=product==='cli'?'agent':product;
    const legacyCli=product==='agent'?'<section id="developer-cli" class="doc-section"><h2>'+t('Fundlix CLI has its own documentation','Fundlix CLI 已有独立文档')+'</h2>'+p(t('The npm CLI has a distinct release and installation path. Use the exact version in the CLI guide.','npm CLI 独立发行，请根据 CLI 指南中的确切版本安装。'))+[['start',t('Quick start','快速开始')],['api','API / CLI / MCP'],['architecture',t('Architecture','架构与源码')]].map(([part,label])=>'<p id="developer-cli-'+part+'">'+a(rel(developerPath(lang,'cli')+'#developer-cli-'+part),label+' →')+'</p>').join('')+'</section>':'';
    const nav='<aside class="on-page"><strong>'+t('On this page','本文目录')+'</strong><nav aria-label="'+t('Section navigation','章节导航')+'">'+keys.map(k=>(multi?'<span class="on-label">'+esc(catalog[k].title)+'</span>':'')+
      a('#developer-'+k+'-start',t('Quick start','快速开始'))+a('#developer-'+k+'-api',t('API / CLI / MCP','API / CLI / MCP'))+a('#developer-'+k+'-architecture',t('Architecture','架构与源码'))).join('')+'</nav></aside>';
    content='<div class="intro product-intro"><a class="breadcrumb" href="'+esc(rel(developerPath(lang)))+'">'+t('Developer docs','开发者文档')+'</a><h1>'+esc(catalog[product].title)+'</h1>'+p(description)+
      '<div class="intro-links">'+'<span class="pill">'+esc(state(data.products[product],lang))+'</span>'+a(back,t('Product overview ↗','产品介绍 ↗'))+'</div>'+updateNote(lang,repoProduct)+'</div><div class="doc-layout">'+nav+'<div class="doc-content">'+channelContent(lang,product,data.products[product],catalog[product],false)+legacyCli+'</div></div>';
  }
  return '<!doctype html><html lang="'+locale(lang)+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(description)+'"><link rel="canonical" href="'+esc(canonical)+'">'+
    ['en','zh','x-default'].map(l=>'<link rel="alternate" hreflang="'+(l==='x-default'?'x-default':locale(l))+'" href="'+esc(origin+developerPath(l==='x-default'?'en':l,product))+'">').join('')+
    shareMetadata({siteBase: origin, canonicalUrl: canonical, title, description, language: locale(lang)}).join('')+
    '<link rel="icon" href="'+esc(rel('assets/xiaoling-128.png'))+'"><link rel="stylesheet" href="'+esc(rel('developers/site.css'))+'"><script type="module" src="'+esc(rel('analytics.js'))+'"></script></head><body><a class="skip" href="#content">'+t('Skip to content','跳到正文')+'</a>'+
    '<header class="docs-header"><div class="docs-wrap"><a class="docs-brand" href="'+esc(rel(developerPath(lang)))+'"><img src="'+esc(rel('assets/fundlix-logo.svg'))+'" alt="Fundlix" width="405" height="120"><span>'+t('Developer docs','开发者文档')+'</span></a>'+
    '<nav class="surface-links" aria-label="'+t('Fundlix surfaces','Fundlix 入口')+'">'+a(rel(home),t('User products','用户产品'))+a(rel(home+'engineering/'),t('Engineering center','研发中心'))+'</nav>'+headerUtilities(lang,rel(peer),(product==='cli'?'agent':product)||'site')+'</div><div class="docs-wrap tabs-wrap">'+tabs+'</div></header>'+
    '<main class="docs-wrap" id="content">'+content+'</main><footer class="docs-footer"><div class="docs-wrap">'+a(rel(developerPath(lang)),t('Documentation index','文档索引'))+' · '+a(rel('developers/contracts.json'),t('Machine-readable contracts','机器可读契约'))+' · '+a(rel(home+'engineering/'),t('Engineering center','研发中心'))+'</div></footer>'+(product?localeSectionScript:'')+(Object.hasOwn(firstRunEvidence,product)&&firstRunEvidence[product].version===data.products[product]?.version?copyFirstRunScript:'')+'</body></html>\n';
}
