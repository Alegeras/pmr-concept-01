import test from 'node:test';
import assert from 'node:assert/strict';
import {allRoutes, categories} from '../src/data.ts';
import {renderStaticPage} from '../src/static-page.ts';

const base = '/pmr-concept-01';
const render = (path: string) => renderStaticPage(new URL(base + path, 'https://example.test'), base);

test('Pages routes preserve noindex and use project-relative URLs', () => {
  assert.equal(new Set(allRoutes).size, 49);
  for (const route of allRoutes) {
    const {status, html} = render(route);
    assert.equal(status, 200);
    assert.match(html, /name="robots" content="noindex, nofollow"/);
    assert.match(html, /href="\/pmr-concept-01\/styles\.css"/);
    assert.doesNotMatch(html, /\b(?:href|src|action|data-gallery)="\/(?!pmr-concept-01\/)/);
  }
  assert.equal(render('/missing/route/').status, 404);
});

test('Pages query URLs preserve search, filters, pagination and contact topics', () => {
  assert.match(render('/catalog/?page=2').html, /href="\/pmr-concept-01\/catalog\/\?page=2" aria-current="page"/);
  assert.match(render('/catalog/?category=' + categories[0].slug).html, /Найдено: 2/);
  const search = render('/search/?q=' + encodeURIComponent(categories[0].name)).html;
  assert.match(search, /class="search-results"/);
  assert.match(search, /href="\/pmr-concept-01\/equipment\/[^"]+\/"/);
  assert.match(render('/search/?q=__unknown__').html, /найдено: 0/);
  const topic = render('/contacts/?topic=' + encodeURIComponent('<тема>')).html;
  assert.match(topic, /&lt;тема&gt;<\/textarea>/);
});
