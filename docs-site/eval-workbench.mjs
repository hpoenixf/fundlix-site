// The reviewed Package pin stays independent of the hashes refreshed by the site.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync } from 'node:fs';

const { product } = JSON.parse(readFileSync(new URL('../source-lock.json', import.meta.url)));
const pin = product.evalWorkbench;
assert.equal(pin.repository, 'hpoenixf/fundlix-eval');
assert.match(pin.commit, /^[a-f0-9]{40}$/);
for (const value of [pin.runId, pin.runAttempt, pin.artifactId])
  assert.ok(Number.isSafeInteger(value) && value > 0, 'Invalid Eval Package origin');
assert.match(pin.archiveSha256, /^[a-f0-9]{64}$/);
assert.match(pin.contentSha256, /^[a-f0-9]{64}$/);

const prefix = 'eval/workbench/';
export const workbenchFiles = Object.keys(product.files).filter(path => path.startsWith(prefix)).sort();
const names = workbenchFiles.map(path => path.slice(prefix.length));
const base = new URL('public/eval/workbench/', import.meta.url);
for (const dir of ['../../', '../', './'])
  assert.ok(lstatSync(new URL(dir, base)).isDirectory(), 'Expected a regular workbench directory');
assert.deepEqual(readdirSync(base).sort(), names, 'Eval workbench file set differs from the lock');
const hash = data => createHash('sha256').update(data).digest('hex');
const manifest = names.map(name => {
  assert.ok(/^[a-z0-9][a-z0-9._-]*\.(?:html|css|mjs)$/.test(name) && !name.includes('..'), 'Invalid Eval asset');
  const file = new URL(name, base);
  assert.ok(lstatSync(file).isFile(), 'Expected a regular Eval asset');
  const bytes = readFileSync(file);
  const sha256 = hash(bytes);
  assert.equal(sha256, product.files[prefix + name], 'Eval asset differs from the lock');
  return { byteLength: bytes.length, name, sha256 };
});
assert.equal(hash(JSON.stringify(manifest)), pin.contentSha256,
  'Eval workbench differs from the pinned public package');

// The public artifact is an offline UI; the only Star navigation is explicit.
for (const name of ['index.html', 'comparison.html']) {
  assert.ok(names.includes(name), 'Missing Eval entry page');
  const header = readFileSync(new URL(name, base), 'utf8').split('</header>')[0];
  const stars = [...header.matchAll(/<a class="github-star" href="([^"]+)"[^>]*>/g)];
  assert.equal(stars.length, 1, name + ' prominent Eval Star');
  assert.equal(stars[0][1], 'https://github.com/hpoenixf/fundlix-eval');
  assert.match(stars[0][0], /target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"/);
  assert.match(stars[0][0], /Fundlix Eval 点亮 Star/);
}
