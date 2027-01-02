import test from 'node:test'
import assert from 'node:assert/strict'
import { readerAliasPaths, legacyDevopsArticleEntry } from '../mount.mjs'
import { runInNewContext } from 'node:vm'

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


test('the reported old DevOps article only redirects to its exact published canonical', () => {
  const [route, html] = legacyDevopsArticleEntry()
  const canonical = 'https://hpoenixf.com/blog/fundlix-devops-intro'
  assert.equal(route, 'blog/fundlix-devops-intro/index.html')
  assert.ok(html.includes('<link rel="canonical" href="'+canonical+'">'))
  assert.ok(html.includes('<meta name="robots" content="noindex,follow">'))
  assert.ok(html.includes('<a href="'+canonical+'">'))
  const destinations = []
  runInNewContext(html.match(/<script>(.*?)<\/script>/)[1], { location: {
    search: '?lang=zh&source=archive', hash: '#readback', replace: url => destinations.push(url)
  }})
  assert.deepEqual(destinations, [canonical+'?lang=zh&source=archive#readback'])
})
