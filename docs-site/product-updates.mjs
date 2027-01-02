// A concise editorial snapshot of reviewed public source; never a release contract.
import contracts from './developer-contracts.json' with { type: 'json' };

const repoNames = Object.freeze({
  site: 'fundlix-site', agent: 'fundlix', data: 'fundlix-data', eval: 'fundlix-eval',
  suite: 'fundlix-suite', devops: 'fundlix-devops', pass: 'fundlix-pass'
});
export const repositories = Object.freeze(Object.fromEntries(
  Object.entries(repoNames).map(([key,name]) => [key, 'https://github.com/hpoenixf/'+name])
));
export const sourceActivity = Object.freeze({
  data: {commit:'a5b6ad66c149fdbbb4ce37fcf743e307a5f79fcf',
    en:'Fund comparison inputs now distinguish measurement bases in source CLI and MCP.',
    zh:'源码 CLI 与 MCP 新增基金比较口径的核对。'},
  eval: {commit:'24f0de10a8d6075d8faf5648c9d06c0846bec835',
    en:'Bounded lexical-overlap checks flag possible calibration-set overlap; not semantic leakage detection.',
    zh:'新增有界字面重叠检查，提示校准数据集可能重复；并非语义泄漏检测。'},
  suite: {commit:'d8cf18a3da4e941fd39b101d68ee649c18dba849',
    en:'Architecture and Spec Flow now ask which fields define a durable entity.',
    zh:'架构与规格流新增持久实体身份字段检查。'},
  devops: {commit:'b3e50ab5cb71c64389bd40107368182b86fb9640',
    en:'Independent synthetic acceptance-evidence contracts, not a hosted deployment.',
    zh:'新增独立合成验收证据契约，不代表已部署服务。'},
  pass: {commit:'a4482a6488da876175314e793d73240cfdc574c9',
    en:'A source experiment for bounded manual task handoff and current-memory verification.',
    zh:'源码实验：有界手工任务交接与当前记忆核验。'}
});
const labels = {site:'Fundlix Site',agent:'Fundlix Agent',data:'Fundlix Data',eval:'Fundlix Eval',suite:'Fundlix Suite',devops:'Fundlix DevOps',pass:'Fundlix Pass'};
export function starButton(lang,key='site',compact=false) {
  const zh=lang==='zh',name=labels[key];
  if(!name)throw Error('Unknown Star repository');
  return '<a class="site-star'+(compact?' site-star-small':'')+'" href="'+repositories[key]+'" aria-label="'+
    (zh?'在 GitHub 给 '+name+' 点亮 Star':'Star '+name+' on GitHub')+
    '"><span class="star-icon" aria-hidden="true">★</span><span class="star-wide">'+(zh?'GitHub 点亮 Star':'Star on GitHub')+
    '</span><span class="star-compact">Star</span></a>';
}
export function availableVersion(lang,key) {
  const row=contracts.products[key], zh=lang==='zh';
  if(key==='agent')return (zh?'服务端正式版 ':'Server release ')+row.version+' · CLI npm '+contracts.products.cli.version;
  if(key==='pass')return 'npm '+row.previewPackage.version+(zh?' · 合成数据实验预览':' · synthetic-only alpha');
  if(row.kind==='npm')return 'npm '+row.version;
  return zh?'公开源码预览 · 非托管服务':'Public source preview · no hosted service';
}
export function updateNote(lang,key,{version=false}={}) {
  const zh=lang==='zh';
  // Agent has a separately qualified server Release. Do not label an absorbed
  // source change as unreleased, or imply the independently published CLI or
  // any hosted production instance was updated by the server release.
  if(key==='agent'){
    const release=contracts.products.agent;
    return '<p class="product-update" data-release-update="agent">'+
      '<strong class="version-note">'+(version?availableVersion(lang,key):(zh?'服务端正式版 ':'Server release ')+release.version)+'</strong> · '+
      (zh?'正式 GitHub Release，不代表已核实托管生产部署；CLI 独立发行。':'Formal GitHub release, not a verified hosted deployment; the CLI is released separately.')+
      ' <a href="'+repositories.agent+'/releases/tag/'+release.tag+'">'+(zh?'查看正式发行说明 ↗':'Read the release notes ↗')+'</a></p>';
  }
  const row=sourceActivity[key];
  if(!row)throw Error('Unknown product activity');
  return '<p class="product-update" data-source-update="'+key+'">'+
    (version?'<strong class="version-note">'+availableVersion(lang,key)+'</strong> · ':'')+
    '<strong>'+(zh?'源码进展（未随上述发行上线）':'Source update (not a new release)')+'</strong> · '+
    row[lang]+' <a href="'+repositories[key]+'/commit/'+row.commit+'">'+(zh?'查看改动 ↗':'View source change ↗')+'</a></p>';
}
