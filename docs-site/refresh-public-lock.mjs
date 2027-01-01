// Refresh only the product-owned output hashes after its complete static check.
// Article, agent evidence, and Pass remain exactly as locked.
import { workbenchFiles } from './eval-workbench.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { slugs } from './content.mjs';
import { developerPublicFiles } from './developer-center.mjs';
import { validateLock } from '../mount.mjs';

const root=fileURLToPath(new URL('./public/',import.meta.url));
const lockPath=new URL('../source-lock.json',import.meta.url);
const lock=validateLock(JSON.parse(readFileSync(lockPath,'utf8')));
const fixed=[...workbenchFiles, ...developerPublicFiles,'llms.txt','analytics.js','calculators.js','local-address.js','assets/fundlix-logo.svg','assets/xiaoling.png','assets/xiaoling-128.png','docs.css','sitemap.xml','overview.txt','zh-CN/overview.txt'];
const expected=[...fixed,...slugs.flatMap(slug=>[slug+'index.html','zh-CN/'+slug+'index.html'])].sort();
function walk(path=''){
  return readdirSync(resolve(root,path),{withFileTypes:true}).flatMap(entry=>{
    const name=path+entry.name;
    if(entry.isDirectory())return walk(name+'/');
    assert.ok(entry.isFile(),'Nonregular public source: '+name);
    return [name];
  });
}
assert.deepEqual(walk().sort(),expected,'Unexpected public file list');
lock.product.files=Object.fromEntries(expected.map(name=>[name,createHash('sha256').update(readFileSync(resolve(root,name))).digest('hex')]));
writeFileSync(lockPath,JSON.stringify(lock,null,2)+'\n');
