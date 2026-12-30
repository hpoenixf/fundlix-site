import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { articles } from '../docs-site/product-articles.mjs';

const article = articles.find(a => a.slug === 'account-returns');
const day = 86400000;
const dates = ['2025-01-01', '2025-07-01', '2026-01-01'].map(Date.parse);
const elapsed = (dates[1] - dates[0]) / day;
const year = (dates[2] - dates[0]) / day;

test('fictional account performance examples agree with dated cash flows', () => {
  assert.equal(elapsed, 181);
  assert.equal(year - elapsed, 184);
  assert.equal(year, 365);
  assert.ok(Math.abs(1.10 * 0.90 - 1 + 0.01) < 1e-12);
  assert.ok(Math.abs(0.90 * 1.10 - 1 + 0.01) < 1e-12);
  assert.equal(Math.round((100 * 1.10 + 100) * 0.90), 189);
  assert.equal(Math.round((100 * 0.90 + 100) * 1.10), 209);
  for (const [ending, rate] of [[189,-0.07267736796613716],[209,0.0601278184671824]]) {
    const residual = -100 - 100 / ((1 + rate) ** (elapsed / 365)) + ending / ((1 + rate) ** (year / 365));
    assert.ok(Math.abs(residual) < 1e-10);
  }
  assert.equal((189 - 200) / 200, -0.055);
});

test('both published educational routes are paired, source-linked and discoverable', () => {
  assert.equal(articles.find(a => a.slug === 'compound-returns').nextSlug, article.slug);
  assert.equal(article.nextSlug, 'kelly-growth');
  assert.equal(article.zh.length, article.en.length);
  const publicFile = (path) => readFileSync(new URL('../docs-site/public/' + path, import.meta.url), 'utf8');
  for (const prefix of ['', 'zh-CN/']) {
    const lesson = publicFile(prefix + 'learn/account-returns/index.html');
    const pageIndex = publicFile(prefix + 'learn/index.html');
    const previous = publicFile(prefix + 'learn/compound-returns/index.html');
    assert.match(pageIndex, /href="[^"]*account-returns\//);
    assert.match(previous, /href="[^"]*account-returns\//);
    assert.match(lesson, /−7\.27%/);
    assert.match(lesson, /\+6\.01%/);
    assert.match(lesson, /181\/365/);
    assert.match(lesson, /184/);
    assert.match(lesson, /XIRR\(B2:B4,A2:A4\)/);
    assert.match(lesson, /hreflang="en" href="https:\/\/hpoenixf\.com\/fundlix\/learn\/account-returns\/"/);
    assert.match(lesson, /hreflang="zh-CN" href="https:\/\/hpoenixf\.com\/fundlix\/zh-CN\/learn\/account-returns\/"/);
    for (const ref of article.references) assert.ok(lesson.includes(ref.url));
  }
});
