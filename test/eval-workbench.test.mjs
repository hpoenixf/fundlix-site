import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

const sha = data => createHash('sha256').update(data).digest('hex');
const prefix = 'eval/workbench/';

function sample(t, names = ['selection.mjs']) {
  const root = mkdtempSync(join(tmpdir(), 'eval-workbench-test-'));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  const dir = join(root, 'docs-site/public', prefix);
  mkdirSync(dir, {recursive: true});
  const check = join(root, 'docs-site/eval-workbench.mjs');
  copyFileSync(new URL('../docs-site/eval-workbench.mjs', import.meta.url), check);
  const files = {};
  const manifest = ['index.html', 'comparison.html', ...names].sort().map(name => {
    const bytes = name.endsWith('.html')
      ? readFileSync(new URL('../docs-site/public/eval/workbench/' + name, import.meta.url))
      : Buffer.from('fixture');
    writeFileSync(join(dir, name), bytes);
    files[prefix + name] = sha(bytes);
    return {byteLength: bytes.length, name, sha256: sha(bytes)};
  });
  const evalWorkbench = {
    repository: 'hpoenixf/fundlix-eval', commit: 'a'.repeat(40), runId: 15, runAttempt: 1,
    artifactId: 18, archiveSha256: 'b'.repeat(64), contentSha256: sha(JSON.stringify(manifest))
  };
  const verify = async () => {
    writeFileSync(join(root, 'source-lock.json'), JSON.stringify({product: {files, evalWorkbench}}));
    return (await import(pathToFileURL(check))).workbenchFiles;
  };
  return {files, evalWorkbench, verify, dir};
}

test('each reviewed file set can grow, shrink or rename assets without editing the verifier', async t => {
  for (const names of [['a.mjs', 'b.mjs', 'c.css'], ['a.mjs'], ['renamed.mjs']]) {
    const {files, verify} = sample(t, names);
    assert.deepEqual(await verify(), Object.keys(files).sort());
  }
});

test('matching individual file hashes cannot replace the approved whole artifact', async t => {
  const {files, verify, dir} = sample(t);
  writeFileSync(join(dir, 'selection.mjs'), 'changed');
  files[prefix + 'selection.mjs'] = sha('changed');
  await assert.rejects(verify, /pinned public package/);
});

test('a locked file cannot be replaced by a symlink to identical bytes', async t => {
  const {dir, verify} = sample(t, ['copy.mjs', 'selection.mjs']);
  rmSync(join(dir, 'selection.mjs'));
  symlinkSync('copy.mjs', join(dir, 'selection.mjs'));
  await assert.rejects(verify, /regular Eval asset/);
});

test('missing or extra files, links and invalid source records stop the check', async t => {
  for (const change of [
    ({dir}) => rmSync(join(dir, 'selection.mjs')),
    ({dir}) => writeFileSync(join(dir, 'extra.css'), 'not part of the package'),
    ({dir}) => symlinkSync('index.html', join(dir, 'linked.html')),
    ({files}) => { files[prefix + '../outside.mjs'] = sha('fixture'); },
    ({files}) => { files[prefix + 'selection.mjs'] = 'c'.repeat(64); },
    ({evalWorkbench}) => { evalWorkbench.repository = 'other/project'; },
    ({evalWorkbench}) => { evalWorkbench.runAttempt = 0; },
    ({evalWorkbench}) => { delete evalWorkbench.archiveSha256; }
  ]) {
    const fixture = sample(t);
    change(fixture);
    await assert.rejects(fixture.verify);
  }
});
