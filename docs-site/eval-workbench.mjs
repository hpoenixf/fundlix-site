// fundlix-eval public workbench source 68521fbb74cb781f3339a036b5936c2e98bd73c3 (independent of npm publication)
// https://github.com/hpoenixf/fundlix-eval/actions/runs/53134886544/artifacts/18399617039
// ZIP SHA-256 5595e4a335665d2a7cb5b9bf2d6696cdaa6af03fd537c3abe40e1775801f6f73
// Copy only the listed static files from eval/ and verify the independent content pin
// before either checking the site or refreshing source-lock.json.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const names = [
  'app.mjs', 'browser-plan.mjs', 'calibration-rows.mjs', 'comparison.html',
  'environment-comparison.mjs', 'evaluate.mjs', 'index.html', 'packets.mjs',
  'pass-audit.mjs', 'scored-plan.mjs', 'selection-plan.mjs', 'style.css'
];
const hash = data => createHash('sha256').update(data).digest('hex');
export const workbenchFiles = names.map(name => 'eval/workbench/' + name);
const manifest = workbenchFiles.map((path, i) => {
  const bytes = readFileSync(new URL('public/' + path, import.meta.url));
  return { byteLength: bytes.length, name: names[i], sha256: hash(bytes) };
});
assert.equal(hash(JSON.stringify(manifest)), '70d7ae2b74730debcfb44fda26d0b0d0fef3bdf5ce5f282a764223a5d9d0b512',
  'Eval workbench differs from the pinned public package');

// The public artifact is an offline UI; the only Star navigation is explicit.
for (const name of ['index.html', 'comparison.html']) {
  const header = readFileSync(new URL('public/eval/workbench/' + name, import.meta.url), 'utf8').split('</header>')[0];
  const stars = [...header.matchAll(/<a class="github-star" href="([^"]+)"[^>]*>/g)];
  assert.equal(stars.length, 1, name + ' prominent Eval Star');
  assert.equal(stars[0][1], 'https://github.com/hpoenixf/fundlix-eval');
  assert.match(stars[0][0], /target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"/);
  assert.match(stars[0][0], /Fundlix Eval 点亮 Star/);
}
