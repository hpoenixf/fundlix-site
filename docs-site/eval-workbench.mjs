// fundlix-eval v0.9.0, 42b1b95ce434d5f6741f8fd05ab8f97f1f17a261
// https://github.com/hpoenixf/fundlix-eval/actions/runs/53091333869/artifacts/18381639786
// ZIP SHA-256 59f29522389b75f553bd75b6fc9fa8b429599ff56390e56ee9f3c9a7dc217e6f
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
assert.equal(hash(JSON.stringify(manifest)), '419f98403168ebd23f8c6325b26b1f8a413cb5f72e6255d41b614fd8a1ded1d5',
  'Eval workbench differs from the pinned public package');
