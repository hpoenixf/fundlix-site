import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export async function verifyIndexResponse(response, expected) {
  assert.equal(response.status, 200, 'Index HTTP status');
  assert.match(response.headers.get('content-type') ?? '', /^text\/plain(?:\s*;|$)/i, 'Index content type');
  assert.equal(await response.text(), expected, 'Index body must match this checkout; do not accept HTML fallbacks or stale content');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  assert.equal(process.argv.length,3,'Usage: node docs-site/check-published-index.mjs VERIFIED_ARTIFACT/llms.txt');
  const indexURL = 'https://fundlix.net/llms.txt';
  const expected = await readFile(process.argv[2], 'utf8');
  const response = await fetch(indexURL, { redirect: 'error', signal: AbortSignal.timeout(10000) });
  await verifyIndexResponse(response, expected);
  console.log('Published Fundlix index matches this checkout, HTTP 200 text/plain.');
}
