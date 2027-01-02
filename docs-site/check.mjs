import { workbenchFiles } from './eval-workbench.mjs';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { copy, navOrder, packages, slugs } from './content.mjs';
import { repositories, sourceActivity } from './product-updates.mjs';
import { developerRoutes, developerPublicFiles, validateContracts } from './developer-center.mjs';
import { householdRoute } from './household-trial.mjs';
import { readingPilot } from './reading-pilot.mjs';
import { checkedIvvDisclosure, ivvEvidenceId, ivvRoute } from './ivv-disclosure.mjs';
import { cases, csi300Fees, examples, feeRoute, samplePathMetrics, trialRoute } from './trial-cases.mjs';

const root = fileURLToPath(new URL('public/', import.meta.url));
const build = fileURLToPath(new URL('build.mjs', import.meta.url));
execFileSync(process.execPath, [build, '--check'], { stdio: 'inherit' });
execFileSync(process.execPath, ['--test', ...['sync-package-versions.test.mjs', 'local-address.test.mjs', 'household-trial.test.mjs', 'analytics.test.mjs'].map(name => fileURLToPath(new URL(name, import.meta.url)))], { stdio: 'inherit' });
const base = 'https://hpoenixf.com/fundlix/';
const zh = 'zh-CN/';
const files = [...workbenchFiles, ...developerPublicFiles.filter(path=>!path.endsWith('index.html')), 'llms.txt', 'analytics.js', 'calculators.js', 'local-address.js', 'assets/fundlix-logo.svg', 'assets/xiaoling.png', 'assets/xiaoling-128.png', 'docs.css', 'sitemap.xml', 'overview.txt', zh + 'overview.txt'];
const pages = [...slugs,...developerRoutes].flatMap((slug) => [slug, zh + slug]);
const expectedFiles = [...files, ...pages.map((p) => p + 'index.html')].sort();
function actualFiles(path = '') {
  return readdirSync(resolve(root, path), { withFileTypes: true }).flatMap((entry) => {
    const name = path + entry.name;
    if (entry.isDirectory()) return actualFiles(name + '/');
    assert.ok(entry.isFile(), 'nonregular output: ' + name);
    return [name];
  });
}
assert.deepEqual(actualFiles().sort(), expectedFiles, 'Public allowlist drift');
const docs = new Map(
  pages.map((page) => [page, readFileSync(resolve(root, page, 'index.html'), 'utf8')])
);
const index = readFileSync(resolve(root, 'llms.txt'), 'utf8');
assert.ok(index.startsWith('# Fundlix\n') && index.includes('Synthetic browser exercise') && index.includes('上交所公开文件'));
const indexTargets = [...index.matchAll(/^- \[[^\n]+?\]\((https:\/\/[^) ]+)\)/gm)].map((match) => match[1]);
for (const [lang, prefix] of [['en', ''], ['zh', zh]]) {
  for (const slug of slugs) assert.ok(indexTargets.includes(base + prefix + slug), 'index route: ' + prefix + slug);
  for (const [id] of cases[lang]) {
    assert.ok(indexTargets.includes(base + prefix + 'try/#' + id), 'index example: ' + prefix + id);
    assert.ok(docs.get(prefix + 'try/').includes('id="' + id + '"'));
  }
  assert.ok(indexTargets.includes(base + prefix + 'overview.txt'));
  assert.ok(indexTargets.includes('https://fundlix.net/pass/' + (lang === 'en' ? 'en/' : '')));
  assert.ok(indexTargets.includes(base + prefix + 'try/#' + householdRoute));
  assert.match(docs.get(prefix), /href="(?:\.\.\/)?llms\.txt"/, 'homepage links to index');
}
for (const target of ['fundlix', 'fundlix-data', 'fundlix-eval', 'fundlix-suite', 'fundlix-devops', 'fundlix-pass', 'fundlix/blob/main/LICENSE'])
  assert.ok(indexTargets.includes('https://github.com/hpoenixf/' + target), 'index source: ' + target);
assert.ok(indexTargets.some(u => u.startsWith('https://hpoenixf.com/fundlix-article/en/articles/')));
assert.ok(indexTargets.some(u => u.startsWith('https://hpoenixf.com/fundlix-article/articles/')));
assert.doesNotMatch(index, /<(?:script|iframe|html)\b/i);
const titleSet = new Set();
const descriptionSet = new Set();
for (const [page, html] of docs) {
  const special=page.replace(/^zh-CN\//,'');
  const header=html.split('</header>')[0];
  const productKey = special.startsWith('developers/')
    ? (special==='developers/cli/'?'agent':special.split('/')[1]) || 'site'
    : ['data/','eval/','suite/'].includes(special) ? special.slice(0,-1) : 'agent';
  const stars=[...header.matchAll(/<a class="site-star" href="([^"]+)" aria-label="([^"]+)"/g)];
  assert.equal(stars.length,1,page+' one prominent header Star');
  assert.equal(stars[0][1],repositories[productKey],page+' Star targets correct product');
  assert.match(stars[0][2],/Star/);
  if(special==='engineering/'){
    assert.equal(stars[0][2],page.startsWith(zh)?'在 GitHub 给 Fundlix Agent 点亮 Star':'Star Fundlix Agent on GitHub',page+' main product Star label');
    for(const key of ['data','eval','suite','devops']){
      assert.ok(html.includes('class="site-star site-star-small" href="'+repositories[key]+'"'),page+' product Star '+key);
      assert.ok(html.includes(repositories[key]+'/commit/'+sourceActivity[key].commit),page+' source-only change '+key);
    }
  }else if(special.startsWith('developers/')&&productKey!=='site'||['product/','data/','eval/','suite/'].includes(special)){
    if(productKey==='agent'){
      const release=validateContracts().products.agent;
      assert.ok(html.includes('data-release-update="agent"')&&html.includes(repositories.agent+'/releases/tag/'+release.tag),page+' exact server release notes');
      assert.ok(html.includes(page.startsWith(zh)?'不代表已核实托管生产部署；CLI 独立发行':'not a verified hosted deployment; the CLI is released separately'),page+' separates release, hosted deployment and CLI');
      assert.ok(!html.includes('data-source-update="agent"'),page+' no stale source-only activity label');
    }else{
      assert.ok(html.includes(repositories[productKey]+'/commit/'+sourceActivity[productKey].commit),page+' exact source-only change');
      assert.ok(html.includes(page.startsWith(zh)?'源码进展（未随上述发行上线）':'Source update (not a new release)'),page+' source activity explicitly not release');
    }
  }
  if(special.startsWith('developers/')||special==='engineering/'){
    const chinese=page.startsWith(zh),label=base+page;
    assert.ok(html.includes('<link rel="canonical" href="'+label+'">'),'special canonical '+page);
    assert.ok(html.includes('hreflang="en" href="'+base+special+'"'));
    assert.ok(html.includes('hreflang="zh-CN" href="'+base+zh+special+'"'));
    assert.ok(html.includes('hreflang="x-default" href="'+base+special+'"'));
    assert.equal((html.match(/<link rel="canonical" /g)??[]).length,1,label);
    assert.equal((html.match(/<link rel="alternate" hreflang="(?:en|zh-CN|x-default)"/g)??[]).length,3,label);
    const title=html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description=html.match(/name="description" content="([^"]+)"/)?.[1];
    assert.ok(title&&!titleSet.has(title),'distinct title: '+label);titleSet.add(title);
    assert.ok(description&&!descriptionSet.has(description),'distinct description: '+label);descriptionSet.add(description);
    const c=chinese?copy.zh:copy.en, image=base+'assets/xiaoling.png';
    const property=(key,value)=>assert.ok(html.includes('property="'+key+'" content="'+value+'"'),label+' '+key);
    const named=(key,value)=>assert.ok(html.includes('name="'+key+'" content="'+value+'"'),label+' '+key);
    for(const [key,value] of [['title',title],['description',description],['image',image],['image:alt',c.mascot]]){
      property('og:'+key,value);named('twitter:'+key,value);
    }
    property('og:type','website');property('og:site_name','Fundlix');property('og:url',label);
    property('og:locale',chinese?'zh_CN':'en_US');property('og:locale:alternate',chinese?'en_US':'zh_CN');
    property('og:image:width','1254');property('og:image:height','1254');property('og:image:type','image/png');
    named('twitter:card','summary_large_image');
    const schemas=[...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)];
    assert.equal(schemas.length,1,label+' one page identity');
    const entity=JSON.parse(schemas[0][1]);
    const esc=s=>s.replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
    assert.deepEqual(entity,{'@context':'https://schema.org','@type':'WebPage',url:label,name:entity.name,description:entity.description,inLanguage:c.language,isPartOf:{'@type':'WebSite',url:base,name:'Fundlix'}},label+' page identity');
    assert.equal(esc(entity.name),title,label+' localized title');assert.equal(esc(entity.description),description,label+' localized description');

    assert.equal((html.match(/<h1(?:\s[^>]*)?>/g)??[]).length,1);
    const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
    for(const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)){
      const target=new URL(match[1],label);
      if(target.origin!==new URL(base).origin||!target.href.startsWith(base))continue;
      const route=target.pathname.slice(new URL(base).pathname.length);
      const file=(!route||route.endsWith('/'))?route+'index.html':route;
      assert.ok(expectedFiles.includes(file),page+' broken local link '+match[1]);
      if(target.hash){const hash=decodeURIComponent(target.hash.slice(1));const targetIds=route===page?ids:new Set([...(docs.get(route)??'').matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));assert.ok(targetIds.has(hash),page+' broken anchor '+match[1]);}
    }
    continue;
  }
  const chinese = page.startsWith(zh);
  const route = chinese ? page.slice(zh.length) : page;
  const locale = chinese ? copy.zh.language : copy.en.language;
  const peer = chinese ? route : zh + route;
  const label = base + page;
  const headerTrial = html.split('</header>')[0].match(/<header class="top">[\s\S]*?<a href="([^"]+)" class="button primary"[^>]*>/)?.[1];
  assert.ok(headerTrial, 'Header trial link: ' + label);
  assert.equal(new URL(headerTrial, label).href, base + (chinese ? zh : '') + (['data/','eval/','suite/'].includes(route)?'developers/'+route:'try/#'+householdRoute),
    'Header opens the matching user or developer task: ' + label);
  if (route === 'product/') {
    const headings = [...html.matchAll(/<h[1-4]>([^<]+)<\/h[1-4]>/g)].map(([, value]) => value);
    const setupTitle = (chinese ? copy.zh : copy.en).optionalTitle;
    assert.ok(html.includes('<h2>' + setupTitle + '</h2>'), 'Keep the live research setup section: ' + label);
    assert.ok(!headings.some((value, n) => value === setupTitle && headings[n - 1] === value),
      'Adjacent repeated live research setup title: ' + label);
  }
  if (route === '' || route === 'try/') {
    const main = html.split('<main id="content">')[1].split('</main>')[0];
    assert.doesNotMatch(main,/☆ (?:去 GitHub 点 Star|Star on GitHub)/u,'Header makes duplicate main Star unnecessary: '+label);
  }
  const scripts = [...html.matchAll(/<script type="module" src="([^"]+)"><\/script>/g)];
  assert.deepEqual(scripts.map(([, src]) => new URL(src, label).href),
    [base + 'analytics.js', ...(route.startsWith('calculators/') && route !== 'calculators/' ? [base + 'calculators.js'] : []), ...(route === 'try/' ? [base + 'local-address.js'] : [])], label);
  for (const [, target] of html.matchAll(/(?:href|src|action|data)="([^"]+)"/g)) {
    assert.doesNotMatch(new URL(target, label).hostname, /^(?:localhost|127\.|\[::1\])/i, label + ' must not navigate or send requests to a visitor’s local machine');
  }
  if (route === 'try/') {
    assert.ok(html.includes('--package=@fundlix/cli@'+validateContracts().products.cli.version+' -- fundlix demo --case document-compare'),'Current pinned CLI example, not the former four-report demo');
    assert.doesNotMatch(html,/four synthetic reports|四份合成报告|四份离线样例/u);
    assert.ok(html.includes(chinese?'历史 2.0.2 匿名安装验证':'Historical 2.0.2 install check'));
    const firstCase = html.indexOf('id="' + trialRoute + '"');
    const command = html.indexOf('docker compose up --build --wait');
    const address = html.indexOf('id="workspace-url" type="text" readonly');
    const trialAt = html.indexOf('id="' + householdRoute + '"');
    assert.ok(trialAt > 0 && trialAt < firstCase, label + ' the interactive calculation precedes examples');
    const trial = html.slice(trialAt, html.indexOf('</section>', trialAt));
    assert.doesNotMatch(trial, /<(?:form|script|iframe)\b|<input[^>]*\bname=/, label + ' household numbers cannot submit or be named form fields');
    assert.equal((trial.match(/<input[^>]*autocomplete="off"/g) ?? []).length, 4);
    assert.ok(trial.includes('id="household-controls" hidden') && trial.includes('id="household-fallback"'));
    const next = trial.split('id="household-next"')[1];
    assert.ok(next, label + ' readers can continue directly from the calculator');
    for (const target of ['#retirement', '#' + trialRoute, '#try', 'https://github.com/hpoenixf/fundlix/issues/new/choose'])
      assert.ok(next.includes('href="' + target + '"'), label + ' next step: ' + target);
    assert.ok(next.includes('href="https://github.com/hpoenixf/fundlix/blob/main/docs/guest-mode.md"'));
    assert.match(next, chinese ? /公开[\s\S]*?GitHub 账号[\s\S]*?不要分享/ : /public[\s\S]*?GitHub account[\s\S]*?Do not share/);
    assert.ok(firstCase > 0 && command > firstCase && address > command, label + ' local setup follows the no-install demo');
    const optionalSetup=html.indexOf('<details class="setup-disclosure">',html.indexOf('id="try"'));
    assert.ok(optionalSetup>firstCase&&optionalSetup<command,label+' local installation is secondary and collapsed by default');
    assert.match(html, /id="workspace-url"[^>]*value="http:\/\/127\.0\.0\.1:19876"/);
    assert.match(html, /<label for="workspace-url">/);
    assert.match(html, /<button type="button" id="copy-workspace-url" hidden/);
    assert.match(html, /id="copy-status" role="status"/);
  }
  assert.ok(!html.includes('googletagmanager.com'), 'No direct tracker on ' + label);
  assert.ok(html.includes('<html lang="' + locale + '"'), label);
  assert.equal((html.match(/<h1>/g) ?? []).length, 1, label);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && !titleSet.has(title), 'distinct title: ' + label);
  assert.ok(description && !descriptionSet.has(description), 'distinct description: ' + label);
  const localeCopy = chinese ? copy.zh : copy.en;
  for (const [name, value] of [['title', title], ['description', description]]) {
    assert.ok(html.includes('property="og:' + name + '" content="' + value + '"'), label + ' Open Graph ' + name);
    assert.ok(html.includes('name="twitter:' + name + '" content="' + value + '"'), label + ' share card ' + name);
  }
  const entity = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
  assert.equal(entity.name, localeCopy.pageTitles[slugs.indexOf(route)], label + ' localized task title');
  assert.equal(entity.description, localeCopy.headings[slugs.indexOf(route)][1], label + ' structured-data description');
  titleSet.add(title);
  descriptionSet.add(description);
  assert.equal((html.match(/<link rel="canonical" /g) ?? []).length, 1, label);
  assert.equal(
    (html.match(/<link rel="alternate" hreflang="(?:en|zh-CN|x-default)"/g) ?? []).length,
    3,
    label
  );
  assert.equal((html.match(/aria-current="page"/g) ?? []).length, 1, label);
  const navs = [...html.matchAll(/<nav class="nav"[^>]*>([\s\S]*?)<\/nav>/g)];
  assert.equal(navs.length, 1, label + ' primary navigation');
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size, label + ' unique anchors');
  for (const [, target] of html.matchAll(/(?:popovertarget|aria-controls)="([^"]+)"/g))
    assert.ok(ids.includes(target), label + ' missing control target: ' + target);
  const tabs = [...navs[0][1].matchAll(/<a\s+([^>]+)>/g)].map(([, attributes]) => {
    const href = attributes.match(/\bhref="([^"]+)"/)?.[1];
    assert.ok(href, label + ' product tab destination');
    const destination = new URL(href, label).href;
    assert.equal(
      /\baria-current="page"/.test(attributes),
      new URL(destination).pathname === new URL(label).pathname && new URL(destination).origin === new URL(label).origin,
      label + ' current product tab: ' + destination
    );
    return destination;
  });
  const home = base + (chinese ? zh : '');
  const isTechnical=['data/','eval/','suite/'].includes(route);
  const expectedTabs=isTechnical
    ? [home+'engineering/',home+route,home,home+'developers/'+route]
    : [home+'product/','https://fundlix.net/pass/'+(chinese?'':'en/'),home+'learn/',home+'try/#'+householdRoute,home+'engineering/'];
  assert.deepEqual(tabs, expectedTabs, label + ' product destinations and order');
  if(!isTechnical){
    assert.ok(html.includes('data-menu="user"'), label + ' consumer menu');
    assert.equal((navs[0][1].match(/<a /g)??[]).length,5);
    assert.doesNotMatch(navs[0][1],/popover|#builder-path/);
    assert.match(html, /<input type="checkbox" aria-controls="main-nav">/);
    const actualCurrent=html.match(/<a\s+([^>]*aria-current="page"[^>]*)>/)?.[1];
    const currentHref=actualCurrent?.match(/href="([^"]+)"/)?.[1];
    assert.ok(currentHref,label+' accessible current location');
    assert.equal(new URL(currentHref,label).pathname,new URL(label).pathname);
    const footer=html.split('<footer class="foot">')[1].split('</footer>')[0];
    for(const secondary of ['roadmap/','reading/'])
      assert.ok([...footer.matchAll(/\bhref="([^"]+)"/g)].some(([,href])=>new URL(href,label).href===home+secondary), label+' secondary '+secondary);
  }
  if(route==='roadmap/'){
    const stages=html.indexOf('id="delivery-stages"'),notes=html.indexOf('id="engineering-notes"');
    assert.ok(stages>0&&notes>stages,label+' user delivery stages before engineering');
    const top=html.slice(stages,notes);
    assert.doesNotMatch(top,/npm run|lockfile|可选依赖|PostgreSQL/);
    for(const status of (chinese?['现在可用','自行部署后使用','合成数据试点','后续规划']:['Available now','Available with local setup','Synthetic-only pilot','Planned']))assert.ok(top.includes('>'+status+'<'),label+' availability '+status);
    const tail=html.slice(notes);
    for(const id of ['data-roadmap','engineering-roadmap'])assert.match(tail,new RegExp('<details class="setup-disclosure" id="'+id+'">'));
    assert.ok(tail.includes('npm run data'),label+' retained Data evidence');
  }
  if (route === '' || route === 'product/') {
    const pass='https://fundlix.net/pass/'+(chinese?'':'en/');
    const card = html.match(/id="product-pass">([\s\S]*?)<\/section>/)?.[1];
    assert.ok(card?.includes('href="' + pass + '"'), label + ' Pass product entry');
    assert.doesNotMatch(card, /第二个独立产品|Independent product 02|github\.com\/hpoenixf\/fundlix-pass/i);
    assert.match(card, chinese ? /npm 实验预览已发布.*仅限合成数据.*非稳定生产版/ : /Public npm alpha preview.*synthetic-only.*not a stable production release/);
  }
  assert.ok(html.includes('<link rel="canonical" href="' + label + '">'), label);
  assert.ok(html.includes('hreflang="en" href="' + base + route + '"'), label);
  assert.ok(html.includes('hreflang="zh-CN" href="' + base + zh + route + '"'), label);
  assert.ok(html.includes('hreflang="x-default" href="' + base + route + '"'), label);
  assert.ok(html.includes('property="og:url" content="' + label + '"'), label);
  assert.ok(html.includes('property="og:image" content="' + base + 'assets/xiaoling.png"'), label);
  assert.ok(!html.includes('noindex'), label);
  if (route === '') {
    const brief = html.match(/<section class="section" id="developer-tools">([\s\S]*?)<\/section>/)?.[1];
    assert.ok(brief, label+' concise engineering entry');
    assert.ok(brief.includes('engineering/')&&!brief.includes('developers/'),label+' one calm engineering entrance');
    for(const id of ['ecosystem','eval-details','suite','devops','builder-path'])assert.ok(brief.includes('id="'+id+'"'),label+' legacy home anchor');
    assert.doesNotMatch(brief, /<pre>|<details|@fundlix\/suite|sample-suite/);
    assert.ok(html.indexOf('id="investing-questions"') < html.indexOf('id="developer-tools"'), label+' prioritize consumer tasks');
    const overview=readFileSync(resolve(root,page,'overview.txt'),'utf8');
    assert.ok(overview.includes(label+'engineering/')&&overview.includes(label+'developers/'));
    const localized = chinese ? copy.zh : copy.en;
    assert.ok(html.includes('<a href="overview.txt">'), label + ' directs readers to plain text');
    assert.ok(html.includes('<link rel="alternate" type="text/plain" href="' + label + 'overview.txt">'), label);
    assert.ok(overview.startsWith('Fundlix · ' + localized.headings[0][0] + '\n'), label + ' text title');
    assert.ok(overview.includes('\n' + localized.headings[0][1] + '\n'), label + ' text description');
    assert.ok(overview.includes('\n' + localized.demoLine + '\n' + localized.limits + '\n'), label + ' text limits');
    for (const slug of ['try/', 'data/', 'eval/', 'suite/', 'roadmap/'])
      assert.ok(overview.includes(label + slug + '\n'), label + ' text links: ' + slug);
    assert.ok(!/<\/?[a-z]/i.test(overview), label + ' overview is plain text');
    const images = [...html.matchAll(/<img\s+([^>]+)>/g)];
    const mascot = images.filter(([, attributes]) => {
      const src = attributes.match(/(?:^|\s)src="([^"]+)"/)?.[1];
      return src && new URL(src, label).href === base + 'assets/xiaoling-128.png';
    });
    assert.equal(mascot.length, 1, label + ' mascot image');
    const alt = mascot[0][1].match(/(?:^|\s)alt="([^"]*)"/)?.[1];
    const expected = (chinese ? copy.zh.mascot : copy.en.mascot).replace(
      /[&<>"']/g,
      (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]
    );
    assert.ok(alt?.trim(), label + ' mascot alt is empty or missing');
    assert.equal(alt, expected, label + ' localized mascot alt');
  }
  let hasPeer = false;
  for (const match of html.matchAll(/\bhref="([^"]+)"/g)) {
    const href = match[1];
    if (/^https?:\/\//.test(href) && !href.startsWith(base)) continue;
    const next = new URL(href, label);
    assert.ok(next.href.startsWith(base), href + ' left deployment mount');
    const target = next.pathname.slice('/fundlix/'.length);
    const file = target + (target.endsWith('/') || target === '' ? 'index.html' : '');
    assert.ok(lstatSync(resolve(root, file)).isFile(), page + ' -> ' + href);
    if (next.hash)
      assert.ok(
        docs.get(target)?.includes('id="' + decodeURIComponent(next.hash.slice(1)) + '"'),
        page + ' -> ' + href
      );
    if (target === peer && !/^https?:\/\//.test(href)) hasPeer = true;
  }
  assert.ok(hasPeer, label + ' has a relative language switch');
  if (route === '' || route === 'try/') {
    for (const id of ['try', 'verify', 'operate', 'limits'])
      assert.ok(html.includes('id="' + id + '"'), label);
  }
}

for (const prefix of ['', zh]) {
  const hasLink = (html, page, exact) =>
    [...html.matchAll(/\bhref="([^"]+)"/g)].some(([, href]) => new URL(href, base + page).href === exact);
  const data = docs.get(prefix + 'data/');
  for (const fragment of ['id="install"', 'https://www.npmjs.com/package/@fundlix/data', 'https://github.com/hpoenixf/fundlix-data', 'npx fundlix-data --example', '--source rows.json --from', 'boc-usd-cad --on', 'check-eur-usd --on', 'id="custom-source"'])
    assert.ok(data.includes(fragment), prefix + ' data page: ' + fragment);
  assert.doesNotMatch(data, /尚未发布到 npm|public release pending|fundlix-data-0\.1\.0\.tgz/);
  const setupTarget=base+prefix+'developers/data/#developer-data-start';
  const dataIntro=data.match(/<main[^>]*>([\s\S]*?)<section/)?.[1];
  const legacyInstall=data.match(/id="install">([\s\S]*?)<\/section>/)?.[1];
  assert.ok(dataIntro && hasLink(dataIntro,prefix+'data/',setupTarget),prefix+' Data quickstart points to exact-locale docs');
  assert.ok(legacyInstall && hasLink(legacyInstall,prefix+'data/',setupTarget),prefix+' old install anchor retains the versioned guide');
  assert.doesNotMatch(data,/npm install --save-exact @fundlix\/data|npm init -y/);
  const dataGuide=docs.get(prefix+'developers/data/');
  assert.ok(dataGuide?.includes('npm install --save-exact --ignore-scripts @fundlix/data@'+packages.data));
  assert.ok(dataGuide?.includes('./node_modules/.bin/fundlix-data'));
  for(const route of ['', 'product/']){
    const html=docs.get(prefix+route);
    assert.ok(hasLink(html,prefix+route,base+prefix+'engineering/'),prefix+route+' technical product entrance');
    assert.ok(!hasLink(html,prefix+route,base+prefix+'developers/'),prefix+route+' developer docs live in the engineering center');
    assert.ok(hasLink(docs.get(prefix+'engineering/'),prefix+'engineering/',base+prefix+'developers/'),prefix+' engineering-to-developer docs');
    assert.ok(hasLink(docs.get(prefix+'engineering/'),prefix+'engineering/',base+prefix+'reading/'),prefix+' engineering-to-curated articles');
    assert.ok(html.includes('id="ecosystem"'),prefix+route+' legacy ecosystem anchor');
  }
  assert.ok(data.indexOf('id="coverage"') < data.indexOf('id="install"'));
  assert.match(data, /id="coverage"[\s\S]+HiThink|id="coverage"[\s\S]+同花顺/);
  for (const [mode, size] of [['local', 1], ['key', 4], ['free', 3]]) {
    assert.ok(data.includes('name="access" type="radio" value="' + mode + '"'));
    assert.equal(data.split('<tr class="' + mode + '">').length - 1, size);
  }
  for (const source of ['IEX', 'Alpaca', 'EDGAR', 'DGS10', 'SOFR', 'CPI-U', 'MCP.md', 'Wind'])
    assert.ok(data.includes(source), 'coverage: ' + source);
  const evalPage = prefix + 'eval/';
  const productPage = prefix + 'product/';
  const suitePage = prefix + 'suite/';
  const evalHtml = docs.get(evalPage);
  const productHtml = docs.get(productPage);
  const firstProductAction = productHtml.match(/<main[^>]*>[\s\S]*?class="actions"><a href="([^"]+)"/)?.[1];
  assert.equal(firstProductAction, '#fee-source', productPage + ' starts with an in-page fee source');
  // The product introduction explains the workspace while retaining the real, dated example and evidence link.
  const introduction = productHtml.match(/<main id="content">([\s\S]*?)<section/)?.[1];
  const productCopy = (prefix ? copy.zh : copy.en).headings[1];
  assert.ok(introduction && introduction.includes('<div class="eyebrow">' + productCopy[2] + '</div>'), productPage + ' product identity');
  assert.ok(introduction.includes('<h1>' + productCopy[0] + '</h1>'), productPage + ' visible product promise');
  assert.ok(introduction.includes(csi300Fees.date) && introduction.includes(csi300Fees.management), productPage + ' dated real fee in introduction');
  assert.match(introduction, prefix ? /不是基金的全部成本/ : /not the fund’s total cost/);

  for (const id of ['fee-source', 'synthetic-report', 'report-receipt']) assert.ok(productHtml.includes('id="' + id + '"'));
  // A direct receipt link remains visible on reload. Do not hide it in details.
  const receiptBlock = productHtml.match(/<div id="report-receipt"><h3>[^<]+<\/h3><p>[^<]+<\/p><dl>[\s\S]+?<\/dl><p>[\s\S]+?<\/p><\/div>/)?.[0];
  assert.ok(receiptBlock && receiptBlock.includes('orion-revenue-growth'), productPage + ' has a visible receipt');
  assert.doesNotMatch(receiptBlock, /<details|\shidden(?:=|\s|>)/);
  assert.ok(hasLink(productHtml, productPage, base + productPage + '#report-receipt'));
  assert.ok(hasLink(productHtml, productPage, base + (prefix ? '' : zh) + 'product/#report-receipt'));
  assert.doesNotMatch(productHtml, /<img[^>]+fundlix-report-readback\.gif/);
  assert.ok(!productHtml.includes('#ivv-disclosure'), productPage + ' does not send first-time readers to IVV');
  assert.ok(hasLink(productHtml, productPage, csi300Fees.source));
  for (const id of ['fund-vs-benchmark', 'retirement-two-years']) {
    assert.ok(hasLink(productHtml, productPage, base + prefix + 'try/#' + id));
    assert.ok(docs.get(prefix + 'try/').includes('id="' + id + '"'));
  }
  assert.ok(productHtml.includes('id="report-execution"') && productHtml.includes('read_pdf_page') && productHtml.includes('accounting basis mismatch'));
  assert.ok(evalHtml.includes('id="pilot-limits"') && evalHtml.includes('5.167 s') && evalHtml.includes('33.682 s') && evalHtml.includes('phase-one-results.test.mjs'));
  for (const [slug, packageSuffix] of [['product', ''], ['data', '-data'], ['eval', '-eval'], ['suite', '-suite']]) {
    const footer = docs.get(prefix + slug + '/').split('<footer class="foot">')[1].split('</footer>')[0];
    const productRepository = 'https://github.com/hpoenixf/fundlix' + packageSuffix;
    assert.ok(footer.includes('href="' + productRepository + '"'), slug + ' footer repository');
    if (packageSuffix) assert.ok(!footer.includes('href="https://github.com/hpoenixf/fundlix"'), slug + ' footer must not send users to Agent');
    if (slug === 'eval' || slug === 'product') {
      for (const url of ['https://github.com/hpoenixf', productRepository + '/blob/main/LICENSE', productRepository + '/issues'])
        assert.ok(footer.includes('href="' + url + '"'), slug + ' footer: ' + url);
    }
    if (slug === 'eval') assert.doesNotMatch(footer, /href="https:\/\/github\.com\/hpoenixf\/fundlix\/(?:issues|blob\/main\/LICENSE)"/);
  }
  const readingPage = prefix + 'reading/';
  const pilot = docs.get(readingPage).split('id="four-article-pilot"')[1]?.split('</section>')[0];
  assert.ok(pilot, readingPage + ' four bounded follow-ups');
  assert.equal(new Set(readingPilot.map(row => row.slug)).size, 4);
  for (const row of readingPilot) {
    const localPage = prefix + slugs[row.page];
    const article = 'https://hpoenixf.com/fundlix-article/' + (prefix ? '' : 'en/') + 'articles/' + row.slug;
    assert.ok(hasLink(pilot, readingPage, article) && hasLink(pilot, readingPage, base + localPage + '#' + row.anchor));
    assert.ok(docs.get(localPage).includes('id="' + row.anchor + '"'), 'pilot destination must exist: ' + row.anchor);
  }
  const suiteHtml = docs.get(suitePage);
  for (const fragment of ['npm install --save-exact @fundlix/eval@' + packages.eval, 'npx fundlix-eval pilot demo', 'npx fundlix-eval batch demo demo-cli-batch', 'href="https://www.npmjs.com/package/@fundlix/eval"'])
    assert.ok(evalHtml.includes(fragment), evalPage + ' missing ' + fragment);
  assert.ok(evalHtml.indexOf('id="casebook"') < evalHtml.indexOf('id="offline-demo"'));
  for (const fact of ['>8/30<','>10/30<','>25/30<','>2.329 s<','>4.819 s<','>64<','>8<','3 + 3 + 4','/v0.5.0/pilot/results','/docs/roadmap-2.0.md','/docs/agent-matrix.md'])
    assert.ok(evalHtml.includes(fact), evalPage + ' study and casebook: ' + fact);
  assert.ok(suiteHtml.indexOf('id="module-guide"') < suiteHtml.indexOf('id="quick-demo"'));
  assert.ok(suiteHtml.includes('npx @fundlix/suite@' + packages.suite + ' demo'), suitePage + ' current package');
  const suiteRoot = 'https://github.com/hpoenixf/fundlix-suite';
  for (const id of ['quick-demo', 'module-guide', 'suite-roadmap', 'suite-commands', 'release-example'])
    assert.equal(suiteHtml.split('id="' + id + '"').length - 1, 1, suitePage + ' unique ' + id);
  for (const name of ['architecture', 'grilling', 'spec-flow', 'history', 'code-review', 'roadmap', 'maturity', 'workflow', 'docs-maintenance'])
    assert.ok(hasLink(suiteHtml, suitePage, suiteRoot + '/blob/main/skills/aes-' + name + '/SKILL.md'), name);
  assert.ok(hasLink(suiteHtml, suitePage, suiteRoot + '/issues/3'));
  assert.ok(hasLink(docs.get(prefix+'engineering/'),prefix+'engineering/',base+prefix+'developers/suite/'));
  assert.ok(hasLink(docs.get(prefix + 'roadmap/'), prefix + 'roadmap/', base + suitePage + '#suite-roadmap'));
  for (const command of ['work', 'release', 'incident', 'recovery'])
    assert.ok(suiteHtml.includes('>' + command + '</span>'), suitePage + ' ' + command);
  for (const directory of ['work-overlap', 'release-evidence', 'ops', 'contribution-availability', 'review-wait'])
    assert.ok(hasLink(suiteHtml, suitePage, suiteRoot + '/tree/main/examples/' + directory));
  for (const expected of ['fundlix-1.4.4.json', 'report-42', 'retryAuthorized', 'different-revision', 'not-observed'])
    assert.ok(suiteHtml.includes(expected), suitePage + ' missing ' + expected);
  assert.ok(suiteHtml.includes('evidence lint') && suiteHtml.includes('1.1') && suiteHtml.includes('structuralOnly'));
  assert.ok(data.includes('fundlix-data/issues/7') && data.includes('fundlix-data/blob/v1.3.0/RELEASE.md'));
  assert.ok(evalHtml.includes('npx fundlix-eval</code>'));
  assert.ok(evalHtml.includes('fundlix-eval/blob/v0.5.0/docs/cli' + (prefix ? '.zh-CN' : '') + '.md#'));
  assert.ok(evalHtml.includes('npm run demo:batch'), evalPage + ' runnable offline sample');
  assert.ok(evalHtml.includes('result.md') && evalHtml.includes('result.json'), evalPage + ' what to open');
  assert.ok(evalHtml.includes('href="https://github.com/hpoenixf/fundlix-eval"'), evalPage + ' public Eval');
  for (const id of ['offline-demo', 'real-runs', 'not-live', 'companions'])
    assert.ok(evalHtml.includes('id="' + id + '"'), evalPage + ' status boundary: ' + id);
  for (const path of ['eval/workbench/', 'eval/workbench/comparison.html'])
    assert.ok(hasLink(evalHtml, evalPage, base + path), evalPage + ' missing ' + path);
  for (const cmd of ['agents doctor', 'judge prompt'])
    assert.ok(evalHtml.includes('@fundlix/eval@' + packages.eval + ' fundlix-eval ' + cmd));
  assert.ok(evalHtml.includes('href="#real-runs"'));
  const evalBoundary = evalHtml.split('id="not-live"')[1].split('</section>')[0];
  for (const distinction of prefix
    ? ['正式发行的规则评分器不调用模型', '公开源码可独立导入外部评判', 'Eval 0.9.0', '既有宿主授权', '真实运行资格须独立验收', '本站不提供托管模型判分']
    : ['released rule scorer does not call a model', 'public source can import external judgments', 'Eval 0.9.0', 'existing host authorization', 'separate live qualification', 'This site does not host model judging'])
    assert.ok(evalBoundary.includes(distinction), evalPage + ' separate Judge capability boundary: ' + distinction);
  assert.ok(
    hasLink(evalHtml, evalPage, base + suitePage),
    evalPage + ' links to the Suite example in its own language'
  );
  assert.ok(hasLink(docs.get(prefix+'engineering/'),prefix+'engineering/',base+evalPage));
  assert.ok(productHtml.includes('id="developer-suite"'), productPage + ' Suite entry');
  assert.ok(hasLink(docs.get(prefix+'engineering/'),prefix+'engineering/',base+suitePage)&&hasLink(suiteHtml,suitePage,base+evalPage));
  assert.ok(
    suiteHtml.includes('git clone https://github.com/hpoenixf/fundlix-suite.git fundlix-suite\ncd fundlix-suite\nnode bin/agent-engineering-suite.mjs demo') &&
      suiteHtml.includes('href="https://github.com/hpoenixf/fundlix-suite"') &&
      suiteHtml.includes('href="https://github.com/hpoenixf/fundlix-suite/blob/main/docs/npm-preview.md"'),
    suitePage + ' runnable source demo, public repo and local package preview guide'
  );
  const suiteInstall = suiteHtml.match(/id="local-package">([\s\S]*?)<\/section>/)?.[1];
  const suiteSetupTarget = base + prefix + 'developers/suite/#developer-suite-start';
  assert.ok(suiteInstall && hasLink(suiteInstall, suitePage, suiteSetupTarget), suitePage + ' normal installation reaches its same-locale pinned developer guide');
  const suiteInstallLinks = [...suiteInstall.matchAll(/href="([^"]+)"/g)].map(([,href])=>new URL(href,base+suitePage).href);
  assert.deepEqual(suiteInstallLinks,[suiteSetupTarget,'https://github.com/hpoenixf/fundlix-suite/blob/main/docs/npm-preview.md'],suitePage + ' normal versioned onboarding before the advanced offline source package');
  const suiteGuide=docs.get(prefix+'developers/suite/');
  assert.ok(suiteGuide?.includes('npx @fundlix/suite@'+packages.suite+' init'));
  assert.ok(suiteGuide?.includes('npm install -D --save-exact @fundlix/suite@'+packages.suite));
  assert.match(suiteHtml, /npx @fundlix\/suite@\d+\.\d+\.\d+ demo/, suitePage + ' pinned public npm demo');
  assert.ok(!/\bnpx\s+(?:-y\s+)?agent-engineering-suite\b/.test(suiteHtml), suitePage);
}

const localFile = (path) => fileURLToPath(new URL('../agent-source/' + path, import.meta.url));
const comparison = JSON.parse(execFileSync(process.execPath, [
  localFile('src/etf-compare-cli.mjs'),
  '--left', localFile('fixtures/etf-compare/alpha.json'),
  '--right', localFile('fixtures/etf-compare/beta.csv'),
  '--start', examples.dates[0],
  '--end', examples.dates[1]
], { encoding: 'utf8' }));
assert.deepEqual(
  [comparison.returns.status, comparison.returns.left, comparison.returns.right, comparison.returns.difference],
  ['ok', 0.08, 0.03, 0.05],
  'default examples must still match the provider-free CLI fixture'
);
assert.deepEqual([comparison.holdings.status, comparison.holdings.value], ['ok', 8000]);
assert.deepEqual(examples.paths.map(samplePathMetrics), [{ total: 0.2, drawdown: 0.1 }, { total: 0.2, drawdown: 0.2 }]);

const retirementBase = {
  schemaVersion: 'retirement-gap@1', currency: 'CNY',
  annualNetReturnBps: 0, annualInflationBps: 0,
  currentAge: 50, planThroughAge: 70,
  availableRetirementPrincipal: '180000.00',
  monthlySaving: '3000.00', monthlySpending: '8000.00',
  pension: { kind: 'specified', startsAtAge: 65, monthlyAmount: '3000.00' }
};
for (const [age, projected, required, gap] of [
  [60, '54000000', '78000000', '24000000'],
  [62, '61200000', '58800000', '0']
]) {
  const result = JSON.parse(execFileSync(process.execPath, [
    localFile('src/finance/planning/retirement-gap-cli.mts'), '--input', '-'
  ], { encoding: 'utf8', input: JSON.stringify({ ...retirementBase, stopWorkAge: age }) }));
  assert.deepEqual([result.projectedPrincipalCents, result.requiredPrincipalCents, result.gapCents],
    [projected, required, gap], 'retirement age ' + age + ' reproduces the website table');
}

const publicIvv = checkedIvvDisclosure();
for (const [home, trial, readme] of [
  ['', 'try/', 'README.md'],
  ['zh-CN/', 'zh-CN/try/', 'README.zh-CN.md']
]) {
  const homeHtml = docs.get(home);
  const trialHtml = docs.get(trial);
  const proofLink = homeHtml.match(/class="proof-link" href="([^"]+)"/)?.[1];
  assert.ok(proofLink, home + ' hero proof link');
  assert.equal(
    new URL(proofLink, base + home).href,
    base + trial + '#' + trialRoute,
    home + ' hero links directly to the localized no-setup fund comparison'
  );
  for (const id of ["proof", "weights", "partial", "receipt"]) {
    assert.ok(trialHtml.includes('id="' + id + '"'));
    assert.ok(trialHtml.includes('class="proof-panel proof-' + id + '"'));
  }
  const partial = trialHtml.split('class="proof-panel proof-partial"')[1].split("</article>")[0];
  assert.ok(!partial.includes("80%") && partial.includes("20 − 10 = 10"));
  const firstAction = homeHtml.match(/<div class="actions"><a href="([^"]+)" class="button primary"/)?.[1];
  assert.equal(new URL(firstAction, base + home).href, base + home + 'calculators/emergency-fund/', 'hero directly answers how many months cash can cover');
  assert.ok(homeHtml.includes('href="'+(home?'../zh-CN/':'')+'try/#'+householdRoute+'"'), 'home retains the pause-savings trial entrance');
  const emergency=docs.get(home+'calculators/emergency-fund/');
  assert.ok(emergency.includes(home?'每月现金缺口（元，须大于零）':'Monthly cash gap (CNY, above zero)'));
  assert.ok(emergency.includes(home?'没有固定月度耗尽时点':'there is no fixed monthly depletion point'));
  assert.ok(homeHtml.includes('href="#investing-questions"'));
  assert.ok(homeHtml.includes('id="availability"'));
  const contributorEntry = homeHtml.match(/<section class="community" id="operate">([\s\S]*?)<\/section>/)?.[1];
  assert.ok(contributorEntry, home + ' community entry');
  const unassigned = 'https://github.com/hpoenixf/fundlix/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22%20no%3Aassignee';
  assert.ok(contributorEntry.includes('href="' + unassigned + '"'), home + ' contributor entry opens unassigned starter candidates');
  for (const guide of ['CONTRIBUTING.md', 'docs/contributor-checklist.md'])
    assert.ok(readFileSync(new URL('../agent-source/' + guide, import.meta.url), 'utf8').includes(unassigned), guide + ' points to the same candidates');
  assert.ok(homeHtml.includes(trial + '#' + trialRoute));
  for (const label of ['+20%', '−10%', '−20%', '¥240,000', '¥276,000', '¥14,000'])
    assert.ok(homeHtml.includes(label) || (label === '¥14,000' && homeHtml.includes('14,000 元')), home + label);
  assert.equal(homeHtml.split('name="metric"').length - 1, 2);
  assert.equal(homeHtml.split('name="topic"').length - 1, 4);
  assert.ok(homeHtml.includes(trial + '#retirement'));
  const localizedCases = cases[home ? 'zh' : 'en'];
  const homeCards = homeHtml.match(/id="investing-questions">([\s\S]*?)<\/section>/)?.[1];
  assert.ok(homeCards);
  assert.ok(homeCards.includes(trial + '#' + householdRoute), home + ' scenario area links to the live browser calculator');
  assert.equal((homeCards.match(/<article class="scene"/g) ?? []).length, 4);
  assert.doesNotMatch(homeHtml, /\bIVV\b|href="[^"]*#proof"/i, home + ' home does not direct newcomers to the archived fee example');
  assert.ok(homeCards.includes(trial + '#' + feeRoute), home + ' links to the localized CSI 300 fee disclosure');
  const archiveAt = trialHtml.indexOf('id="advanced-evidence"');
  assert.ok(archiveAt > trialHtml.indexOf('id="limits"'), trial + ' advanced reference comes after the beginner experience');
  const beginner = trialHtml.slice(0, archiveAt);
  const jump = beginner.match(/<nav class="jump"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  assert.ok(jump?.startsWith('<a href="#' + householdRoute + '"') && jump.includes('href="#' + trialRoute + '"') && jump.includes('href="#' + feeRoute + '"'), trial + ' leads with the calculator, fund comparison and local fees');
  assert.doesNotMatch(beginner, /\bIVV\b|href="#proof"/i, trial + ' no US ticker as a beginner entry');
  assert.ok(trialHtml.slice(archiveAt).includes('id="' + ivvRoute + '"'), trial + ' historical filing remains addressable in the advanced reference');
  const trialSections = localizedCases.map(([id]) => {
    const html = trialHtml.match(new RegExp('<section class="section" id="' + id + '">([^]*?)</section>'))?.[1];
    assert.ok(html, trial + ' trial section ' + id);
    if (id !== feeRoute) assert.ok(homeHtml.includes(trial + '#' + id), trial + ' home links to ' + id);
    assert.doesNotMatch(html, /<(?:form|input|iframe|script)\b|\bfetch\(/, trial + ' static example ' + id);
    return html;
  });
  assert.match(trialSections[0], /3%/);
  assert.match(trialSections[0], /8%/);
  assert.match(trialSections[1], /<td>20%<\/td><td>20%<\/td>/);
  assert.match(trialSections[1], /<td>10%<\/td><td>20%<\/td>/);
  assert.match(trialSections[2], /80%/);
  assert.match(trialSections[2], /https:\/\/indexes\.nasdaqomx\.com\/docs\/Methodology_NDX\.pdf#page=1/);
  assert.match(trialSections[3], home ? /61\.2 万[\s\S]*58\.8 万/ : /612,000[\s\S]*588,000/);
  assert.match(trialSections[4], /14,000/);
  assert.ok(trialHtml.includes('id="more-browser-examples"') && trialHtml.includes('href="#' + feeRoute + '"'));
  const fundFees = trialSections[5];
  assert.ok(fundFees.includes('https://www.sse.com.cn/disclosure/fund/announcement/c/new/2026-11-24/510300_20261124_2XJH.pdf#page=3'));
  assert.match(fundFees, /510300[\s\S]*2026-11-24/);
  assert.match(fundFees, /(?:管理费|Management fee)<\/th><td>0\.15%<\/td>/);
  assert.match(fundFees, /(?:托管费|Custody fee)<\/th><td>0\.05%<\/td>/);
  assert.doesNotMatch(fundFees, /0\.20%/);
  assert.ok(trialHtml.includes('href="#' + ivvRoute + '"'), trial + ' keeps the advanced IVV entry');
  const readmeText = readFileSync(new URL('../agent-source/' + readme, import.meta.url), 'utf8');
  const readmeIntro = readmeText.split(/^## /m)[0];
  assert.ok(readmeIntro.includes('](' + unassigned + ')'), readme + ' offers the same unassigned starter candidates at the first visit');
  const quickstart = readmeText.split('id="quickstart"></a>')[1]?.split('<details>')[0];
  const commandAt = quickstart?.indexOf('```sh') ?? -1;
  assert.ok(commandAt >= 0 && quickstart.slice(0, commandAt).includes('](packages/cli/README.md)'),
    readme + ' links to supported Node and npm requirements before the first CLI command');
  const firstWebTrial = readmeIntro.match(/\]\((https:\/\/hpoenixf\.com\/fundlix\/[^)]+)\)/)?.[1];
  assert.equal(firstWebTrial, base + trial + '#' + householdRoute, readme + ' opens the interactive personal calculator first');
  assert.ok(readmeIntro.includes('](' + base + trial + '#' + trialRoute + ')'), readme + ' preserves the localized beginner fund comparison');
  assert.doesNotMatch(readmeIntro, /\bIVV\b|#ivv-disclosure/i, readme + ' keeps the archived fee example out of the introduction');
  assert.ok(trialHtml.includes('href="#' + ivvEvidenceId + '"'), trial + ' fee links to exact row');
  const exactRow = trialHtml.match(
    new RegExp('<tr id="' + ivvEvidenceId + '" tabindex="-1">([^]*?)</tr>')
  )?.[1];
  assert.ok(exactRow?.includes('<td>0.03%</td>'), trial + ' original total amount');
  assert.ok(
    exactRow?.includes('Total Annual Fund Operating Expenses'),
    trial + ' original line label'
  );
  assert.ok(!exactRow?.includes('Management Fee'), trial + ' target is not management fee');
  assert.ok(
    trialHtml.includes(
      publicIvv.sourceUrl + '#:~:text=Total%20Annual%20Fund%20Operating%20Expenses'
    )
  );
  assert.ok(trialHtml.includes(publicIvv.excerptSha256), trial + ' same frozen excerpt');
  assert.ok(!trialHtml.includes('<td>0.07%</td>'), trial + ' synthetic fee must not be published');
}
const sitemap = readFileSync(resolve(root, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
// The public static benchmark is one Chinese document. The offline operator UI
// is a separate task, not its English or x-default edition.
const reportPath = 'eval/workbench/comparison.html';
const reportUrl = 'https://fundlix.net/' + reportPath;
assert.ok(workbenchFiles.includes(reportPath), 'Index only an approved Eval artifact');
assert.deepEqual(locs.sort(), [...pages.map((page) => base + page), reportUrl].sort());
for (const loc of sitemap.matchAll(/<url>(.*?)<\/url>/g)) {
  if (loc[1].includes('<loc>' + reportUrl + '</loc>')) {
    assert.equal(loc[1], '<loc>' + reportUrl + '</loc>', 'Do not invent localized editions for the report');
    continue;
  }
  const slug = loc[1]
    .match(/<loc>([^<]+)<\/loc>/)[1]
    .slice(base.length)
    .replace(/^zh-CN\//, '');
  assert.ok(loc[1].includes('hreflang="en" href="' + base + slug + '"'));
  assert.ok(loc[1].includes('hreflang="zh-CN" href="' + base + zh + slug + '"'));
  assert.ok(loc[1].includes('hreflang="x-default" href="' + base + slug + '"'));
}
const brandRoot = fileURLToPath(new URL('../agent-source/docs/assets/brand/', import.meta.url));
function readApprovedAsset(name) {
  const output = readFileSync(resolve(root, 'assets', name));
  const approved = readFileSync(resolve(brandRoot, name));
  assert.ok(output.equals(approved), 'Public asset differs from approved source: ' + name);
  return output;
}
// The 38px portrait and favicon must not download the 1254px social preview.
const icon = readFileSync(resolve(root, 'assets', 'xiaoling-128.png'));
assert.equal(icon.readUInt32BE(16),128);
assert.equal(icon.readUInt32BE(20),128);
assert.ok(icon.length < 24 * 1024, 'Mascot icon exceeds its lightweight budget');
for (const page of pages) {
  const html = readFileSync(resolve(root, page, 'index.html'), 'utf8');
  assert.match(html, /<link rel="icon"[^>]*href="[^"]*assets\/xiaoling-128\.png"/, 'Small favicon: ' + page);
}
const png = readApprovedAsset('xiaoling.png');
assert.equal(png.readUInt32BE(16), 1254);
assert.equal(png.readUInt32BE(20), 1254);
assert.match(
  readApprovedAsset('fundlix-logo.svg').toString('utf8'),
  /<title[^>]*>Fundlix<\/title>/
);
console.log(
  pages.length + ' canonical pages, ' + expectedFiles.length +
    ' allowlisted files, reciprocal locales, plain-text overviews, nested links, Data, Eval and Suite, legacy anchors, sitemap and assets verified'
);
