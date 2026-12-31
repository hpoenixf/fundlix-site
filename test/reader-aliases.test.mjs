import test from 'node:test'
import assert from 'node:assert/strict'
import { readerAliasPaths } from '../mount.mjs'

test('only published article editions and the six known section routes get root aliases', () => {
  const paths = readerAliasPaths([{htmlPath:'articles/example.html'}, {htmlPath:'en/articles/example.html'}])
  assert.deepEqual(paths.sort(), [
    'articles/example.html', 'en/articles/example.html', 'en/catalog.html', 'en/index.html',
    'financial-research-backlog.html', 'fintech.html', 'fundlix.html', 'panorama.html'
  ].sort())
  for (const htmlPath of ['../escape.html', 'articles/../index.html', 'index.html',
    'try/index.html', 'articles/unknown.js', 'articles/one/two.html']) {
    assert.throws(() => readerAliasPaths([{htmlPath}]))
  }
})
