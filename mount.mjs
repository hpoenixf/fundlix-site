// Independent, offline mount for the approved public source checkouts only.
// No DNS, Pages configuration, credentials, secret access, or deployment.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {cp,mkdir,readdir,readFile,writeFile,lstat} from 'node:fs/promises'
import {resolve,dirname} from 'node:path'
import {pathToFileURL} from 'node:url'
import {fileURLToPath} from 'node:url'
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const pin=/^[0-9a-f]{40}$/
const hex=/^[0-9a-f]{64}$/
const oldProduct='https://hpoenixf.com/fundlix/'
const oldArticle='https://hpoenixf.com/fundlix-article/'
const newProduct='https://fundlix.net/'
const newArticle=newProduct+'article/'
const passPaths=['assets/architecture-en.svg','assets/architecture-zh.svg','assets/icons.svg','assets/pass-mark.svg','assets/pass.css','demo/index.html','dsh/index.html','en/dsh/index.html','en/index.html','first-share/index.html','index.html','sitemap.xml'].sort()
function git(root,...args){return execFileSync('git',['-C',root,...args])}
function assertSource(root,expected){
 assert.match(expected.commit,pin)
 assert.match(expected.tree,pin)
 assert.equal(git(root,'rev-parse','HEAD').toString().trim(),expected.commit)
 assert.equal(git(root,'rev-parse','HEAD^{tree}').toString().trim(),expected.tree)
 assert.equal(git(root,'status','--porcelain','--untracked-files=no').toString().trim(),'')
}
function safePath(name){
 assert.match(name,/^[a-zA-Z0-9_-][a-zA-Z0-9_./-]*$/)
 assert.ok(!name.split('/').some(x=>x==='..'||x==='.'||!x),'Unsafe publication path')
 return name
}
async function list(root,p=''){
 const all=[]
 for(const entry of await readdir(resolve(root,p),{withFileTypes:true})){
  const name=p+entry.name
  if(entry.isDirectory())all.push(...await list(root,name+'/'))
  else{assert.ok(entry.isFile(),'Nonregular source: '+name);all.push(name)}
 }
 return all
}
async function put(root,path,bytes){
 safePath(path)
 const file=resolve(root,path)
 await mkdir(dirname(file),{recursive:true})
 await writeFile(file,bytes,{flag:'wx'})
}
export function projectProductLinks(text,canonicalUrl){
 return text.replaceAll(oldProduct,newProduct).replace(/https:\/\/hpoenixf\.com\/fundlix-article\/[^\s<>"')]+/g,raw=>{
  const url=new URL(raw)
  let path=url.pathname.slice('/fundlix-article/'.length)
  if(path==='open-etf-agent')path=''
  if(path==='en/open-etf-agent')path='en/'
  const canonical=path&&path!=='en/'?canonicalUrl(path+'.md'):newArticle+path
  assert.ok(canonical.startsWith(newArticle),'Article projection requires explicit brand profile')
  return canonical+url.search+url.hash
 })
}
// Google discovered reader routes without the /article/ mount. Publish only
// exact edition paths and observed section aliases, never a catch-all 404.
export function readerAliasPaths(editions){
 const paths=editions.map(({htmlPath})=>{
   assert.match(htmlPath,/^(?:en\/)?articles\/[a-z0-9][a-z0-9-]*\.html$/)
   return htmlPath
 })
 return [...paths,'fundlix.html','fintech.html','en/index.html',
   'financial-research-backlog.html','panorama.html','en/catalog.html']
}
function redirectHome(){
 return '<!doctype html><html><head><meta charset="utf-8"><meta name="robots" content="noindex,follow"><link rel="canonical" href="https://fundlix.net/"><title>Fundlix — Home</title><script>location.replace("/"+location.search+location.hash)</script><noscript><meta http-equiv="refresh" content="0;url=/"></noscript></head><body><a href="/">Fundlix</a></body></html>'
}
// The old reader URL was reported on fundlix.net, but this exact article's
// published canonical remains on the author's blog. No blog build or content
// dependency is introduced; all current product and documentation routes stay independent.
export function legacyDevopsArticleEntry(){
 const canonical='https://hpoenixf.com/blog/fundlix-devops-intro'
 return ['blog/fundlix-devops-intro/index.html','<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,follow"><link rel="canonical" href="'+canonical+'"><title>认识 Fundlix DevOps · 原文 / Original article</title><script>location.replace('+JSON.stringify(canonical)+'+location.search+location.hash)</script></head><body><p><a href="'+canonical+'">认识 Fundlix DevOps · 阅读原文 / Read the original article</a></p></body></html>']
}
export function validateLock(lock){
 assert.equal(lock.schemaVersion,1);assert.equal(lock.profile,'brand')
 assert.equal(lock.product.repository,'hpoenixf/fundlix-site')
 assert.equal(lock.agentEvidence.repository,'hpoenixf/fundlix')
 assert.equal(lock.article.repository,'hpoenixf/fundlix-article')
 for(const source of [lock.agentEvidence,lock.article]){
   assert.match(source.commit,pin);assert.match(source.tree,pin)
 }
 assert.ok(['disabled','synthetic-public'].includes(lock.passPreview),'Unknown Pass publication mode')
 if(lock.passPreview==='synthetic-public'){
   assert.equal(lock.pass?.repository,'hpoenixf/fundlix-pass')
   assert.deepEqual(Object.keys(lock.pass.files).sort(),passPaths,'Unexpected Pass public files')
   for(const digest of Object.values(lock.pass.files))assert.match(digest,hex)
 }else assert.equal(lock.pass,undefined,'Disabled Pass cannot include public files')
 assert.ok(Object.keys(lock.product.files).length>0,'Empty product allowlist')
 for(const [path,digest] of Object.entries(lock.product.files)){
   safePath(path);assert.match(digest,hex)
 }
 return lock
}
function rootEntries(lock){
 validateLock(lock)
 return [
  ['home/index.html',redirectHome()],
  legacyDevopsArticleEntry(),
  ['robots.txt','User-agent: *\nAllow: /\nSitemap: https://fundlix.net/sitemap.xml\n'],
  ['sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>https://fundlix.net/product-sitemap.xml</loc></sitemap><sitemap><loc>https://fundlix.net/article/sitemap.xml</loc></sitemap>'+(lock.passPreview==='synthetic-public'?'<sitemap><loc>https://fundlix.net/pass/sitemap.xml</loc></sitemap>':'')+'</sitemapindex>\n']
 ]
}
async function passSource(lock,root,commit){
 if(lock.passPreview==='disabled')return []
 const dir=resolve(root,'pass-site/public')
 assert.deepEqual((await list(dir)).sort(),passPaths,'Pass public allowlist drift')
 const entries=[]
 for(const [path,expected] of Object.entries(lock.pass.files)){
   const bytes=await readFile(resolve(dir,safePath(path)))
   assert.equal(sha(bytes),expected,'Pass source hash mismatch: '+path)
   assert.ok(bytes.equals(git(root,'show',commit+':pass-site/public/'+path)),'Uncommitted Pass source')
   entries.push({path:'pass/'+path,sourcePath:path,sourceSha256:expected,sha256:expected,bytes})
 }
 return entries
}
const publicPath=path=>path.endsWith('/index.html')?path.slice(0,-'index.html'.length):path==='index.html'?'':path
export async function mount({lock,productRoot,articleRoot,articleOutput,output,publisherCommit}){
 assert.equal(process.env.FUNDLIX_PUBLICATION_PROFILE,'brand','Explicit brand profile is required')
 validateLock(lock)
 assert.match(publisherCommit,pin)
 const roots=rootEntries(lock) // fail closed before any output is written
 const product={commit:publisherCommit,tree:git(productRoot,'rev-parse','HEAD^{tree}').toString().trim()}
 assertSource(productRoot,product);assertSource(articleRoot,lock.article)
 assertSource(resolve(productRoot,'agent-source'),lock.agentEvidence)
 await mkdir(output,{recursive:false})
 const { canonicalUrl }=await import(pathToFileURL(resolve(articleRoot,'seo-routes.mjs')))
 const { preparePublicationLock,stampPublication }=await import(pathToFileURL(resolve(articleRoot,'scripts/publication-receipt.mjs')))
 const { buildRedirects }=await import(pathToFileURL(resolve(articleRoot,'scripts/build-legacy-redirects.mjs')))
 const articleLock=await preparePublicationLock()
 assert.equal(articleLock.profile,'brand');assert.equal(articleLock.commit,lock.article.commit);assert.equal(articleLock.tree,lock.article.tree)
 // Product only reads the explicit, locked public static directory. No repo
 // private config, environment files, database, or runtime source is opened.
 const publicDir=resolve(productRoot,'docs-site/public')
 assert.deepEqual((await list(publicDir)).sort(),Object.keys(lock.product.files).sort(),'Product public allowlist mismatch')
 const productFiles=[]
 for(const [path,expected] of Object.entries(lock.product.files)){
  safePath(path);assert.match(expected,hex)
  assert.ok((await lstat(resolve(publicDir,path))).isFile())
  const bytes=await readFile(resolve(publicDir,path))
  assert.equal(sha(bytes),expected)
  assert.ok(bytes.equals(git(productRoot,'show',product.commit+':docs-site/public/'+path)))
  const target=path==='sitemap.xml'?'product-sitemap.xml':path
  const projected=/\.(html|xml|txt)$/.test(path)?Buffer.from(projectProductLinks(bytes.toString('utf8'),canonicalUrl)):bytes
  await put(output,target,projected)
  productFiles.push({path:target,sourcePath:path,sourceSha256:expected,sha256:sha(projected)})
 }
 const passFiles=await passSource(lock,productRoot,product.commit)
 for(const file of passFiles)await put(output,file.path,file.bytes)
 const builtArticle=resolve(output,'article')
 await list(articleOutput) // reject symlinks/devices before mounting generated output
 await cp(articleOutput,builtArticle,{recursive:true,errorOnExist:true,force:false})
 const articleReceipt=await stampPublication(articleLock,builtArticle,publisherCommit)
 // Old root-relative links in historical portable HTML keep their original
 // bytes. An HTML-only alias on the new host routes them to the new article
 // mount; old public hpoenixf.com services are not changed here.
 const aliases=await buildRedirects(builtArticle,resolve(output,'fundlix-article'),{targetBase:newArticle})
 // Reuse the reader's own redirect-only pages, including its no-script
 // fallback. Exclusive writes prevent a future alias from replacing a product.
 const readerAliases=readerAliasPaths(articleReceipt.files)
 for(const path of readerAliases){
   assert.ok((await lstat(resolve(builtArticle,path))).isFile(),'Missing reader destination: '+path)
   await put(output,path,await readFile(resolve(output,'fundlix-article',path)))
 }
 const rootFiles=[]
 for(const [path,body] of roots){await put(output,path,body);rootFiles.push({path,sha256:sha(Buffer.from(body))})}
 await writeFile(resolve(output,'.nojekyll'),'',{flag:'wx'})
 const receipt={schemaVersion:1,profile:'brand',publisherCommit,product:{...product,files:productFiles},agentEvidence:lock.agentEvidence,article:{sourceCommit:articleReceipt.sourceCommit,sourceTree:articleReceipt.sourceTree,receiptSha256:sha(await readFile(resolve(builtArticle,'reader-release.json'))),editions:articleReceipt.files.length},aliases,readerAliases:readerAliases.length,rootFiles,passPreview:lock.passPreview,...(passFiles.length?{pass:{repository:lock.pass.repository,files:passFiles.map(({bytes,...file})=>file)}}:{})}
 await put(output,'publication-receipt.json',JSON.stringify(receipt,null,2)+'\n')
 return receipt
}
// The same verifier handles local candidate readback; a future post-deployment job calls it only after the new Pages host is
// explicitly authorized. It recomputes the approved product projection and
// delegates article byte readback to the same article-owned gate.
export async function verifySite({lock,productRoot,articleRoot,publisherCommit,fetcher=fetch}){
 assert.equal(process.env.FUNDLIX_PUBLICATION_PROFILE,'brand')
 validateLock(lock)
 const product={commit:publisherCommit,tree:git(productRoot,'rev-parse','HEAD^{tree}').toString().trim()}
 assertSource(productRoot,product);assertSource(articleRoot,lock.article)
 assertSource(resolve(productRoot,'agent-source'),lock.agentEvidence)
 const {canonicalUrl}=await import(pathToFileURL(resolve(articleRoot,'seo-routes.mjs')))
 const {preparePublicationLock,verifyPublication}=await import(pathToFileURL(resolve(articleRoot,'scripts/publication-receipt.mjs')))
 const {redirectPage}=await import(pathToFileURL(resolve(articleRoot,'scripts/build-legacy-redirects.mjs')))
 const get=async href=>{
   const result=await fetcher(href,{redirect:'error',signal:AbortSignal.timeout(30000),headers:{'cache-control':'no-cache'}})
   assert.equal(result.status,200,'Readback failed: '+href)
   return Buffer.from(await result.arrayBuffer())
 }
 const receipt=JSON.parse((await get(newProduct+'publication-receipt.json')).toString('utf8'))
 assert.equal(receipt.schemaVersion,1);assert.equal(receipt.profile,'brand')
 assert.equal(receipt.publisherCommit,publisherCommit)
 assert.equal(receipt.product.commit,product.commit);assert.equal(receipt.product.tree,product.tree)
 assert.deepEqual(receipt.agentEvidence,lock.agentEvidence)
 assert.equal(receipt.article.sourceCommit,lock.article.commit);assert.equal(receipt.article.sourceTree,lock.article.tree)
 assert.equal(receipt.passPreview,lock.passPreview??'disabled')
 const publicDir=resolve(productRoot,'docs-site/public')
 assert.deepEqual((await list(publicDir)).sort(),Object.keys(lock.product.files).sort())
 assert.equal(receipt.product.files.length,Object.keys(lock.product.files).length)
 for(const [path,expected] of Object.entries(lock.product.files)){
   const target=path==='sitemap.xml'?'product-sitemap.xml':path
   const bytes=await readFile(resolve(publicDir,safePath(path)))
   assert.equal(sha(bytes),expected);assert.ok(bytes.equals(git(productRoot,'show',product.commit+':docs-site/public/'+path)))
   const projected=/\.(html|xml|txt)$/.test(path)?Buffer.from(projectProductLinks(bytes.toString('utf8'),canonicalUrl)):bytes
   const entry=receipt.product.files.find(x=>x.path===target)
   assert.equal(entry?.sourcePath,path);assert.equal(entry?.sourceSha256,expected)
   assert.equal(entry?.sha256,sha(projected))
   assert.equal(sha(await get(newProduct+publicPath(target))),entry.sha256,'Stale product body: '+target)
 }
 const passFiles=await passSource(lock,productRoot,product.commit)
 if(passFiles.length){
   assert.deepEqual(receipt.pass,{repository:lock.pass.repository,files:passFiles.map(({bytes,...file})=>file)})
   for(const file of passFiles)assert.equal(sha(await get(newProduct+publicPath(file.path))),file.sha256,'Stale Pass body: '+file.path)
 }else assert.equal(receipt.pass,undefined)
 const roots=rootEntries(lock);assert.equal(receipt.rootFiles.length,roots.length)
 for(const [path,body] of roots){
   const entry=receipt.rootFiles.find(x=>x.path===path)
   assert.equal(entry?.sha256,sha(Buffer.from(body)))
   assert.equal(sha(await get(newProduct+publicPath(path))),entry.sha256,'Stale root route: '+path)
 }
 const articleReceipt=await get(newArticle+'reader-release.json')
 assert.equal(receipt.article.receiptSha256,sha(articleReceipt))
 const articleLock=await preparePublicationLock()
 const verified=await verifyPublication(articleLock,{publisherCommit,fetcher})
 assert.equal(receipt.article.editions,verified.files.length)
 const paths=readerAliasPaths(verified.files)
 assert.equal(receipt.readerAliases,paths.length)
 for(const path of paths){
   const url=newProduct+publicPath(path).replace(/\.html$/,'')
   const expected=Buffer.from(redirectPage(path,{targetBase:newArticle}))
   assert.ok((await get(url)).equals(expected),'Wrong reader redirect: '+url)
 }
 assert.ok(receipt.aliases>0)
 for(const p of ['index.html','en/index.html','catalog.html','visuals/owner-architecture/index.html']){
   const oldUrl=p.startsWith('visuals/')?p:publicPath(p).replace(/\.html$/,'')
   assert.equal(sha(await get(newProduct+'fundlix-article/'+oldUrl)),sha(Buffer.from(redirectPage(p,{targetBase:newArticle}))))
 }
 return receipt
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [lockPath,productRoot,articleRoot,articleOutput,output,publisherCommit]=process.argv.slice(2)
 if(!publisherCommit)throw Error('Usage: mount.mjs lock.json product-source article-source article-output output publisher-commit')
 const receipt=await mount({lock:JSON.parse(await readFile(lockPath,'utf8')),productRoot:resolve(productRoot),articleRoot:resolve(articleRoot),articleOutput:resolve(articleOutput),output:resolve(output),publisherCommit})
 const localFetch=async href=>{
   const url=new URL(href)
   assert.equal(url.origin,new URL(newProduct).origin)
   const path=url.pathname.slice(1)
   const name=path.endsWith('/')||!path?path+'index.html':/\.[a-z]+$/.test(path)?path:path+'.html'
   return new Response(await readFile(resolve(output,safePath(name))))
 }
 const lock=JSON.parse(await readFile(lockPath,'utf8'))
 assert.deepEqual(await verifySite({lock,productRoot:resolve(productRoot),articleRoot:resolve(articleRoot),publisherCommit,fetcher:localFetch}),receipt)
 console.log('Verified combined static candidate, no deploy: '+receipt.product.files.length+' product files; '+receipt.article.editions+' article editions; '+receipt.aliases+' HTML aliases; '+(receipt.pass?.files.length??0)+' Pass public files.')

}
