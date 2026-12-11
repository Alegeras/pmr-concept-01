import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {renderPage,filterProducts} from '../src/pages.ts';
import {allRoutes,products,categories} from '../src/data.ts';
const base='http://127.0.0.1:4173';
test('all required routes render and have one H1, title, noindex and accessible main',()=>{
 for(const path of allRoutes){const p=renderPage(new URL(path,base));assert.equal(p.status,200,path);assert.equal((p.html.match(/<h1[> ]/g)||[]).length,1,path);assert.ok(p.html.includes('noindex, nofollow'),path);assert.ok(p.html.includes('id="main"'),path);assert.ok(p.title.length>2,path)}
});
test('every internal page link resolves, every local asset and document exists',()=>{
 for(const path of allRoutes){const {html}=renderPage(new URL(path,base));for(const m of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)){const target=m[1].replaceAll('&amp;','&');const url=new URL(target,base);if(/\.(css|js|png|svg|webp|txt)$/.test(url.pathname)){assert.ok(existsSync(new URL('../public'+url.pathname,import.meta.url)),path+' missing '+target)}else assert.equal(renderPage(url).status,200,path+' broken link '+target)}}
});
test('filters combine and reset correctly, user queries cannot inject HTML',()=>{
 assert.equal(filterProducts(new URL('/catalog',base)).length,16);
 for(const c of categories)assert.equal(filterProducts(new URL('/catalog',base),c.slug).length,2);
 const p=products[0];assert.equal(filterProducts(new URL('/catalog?category='+p.category+'&industry='+p.industry,base)).length,1);
 assert.equal(filterProducts(new URL('/catalog?q=zznonexistent',base)).length,0);
 const html=renderPage(new URL('/search?q='+encodeURIComponent('<script>alert(1)</script>'),base)).html;assert.ok(!html.includes('<script>alert(1)</script>'));assert.ok(html.includes('&lt;script&gt;'));
 const contact=renderPage(new URL('/contacts?topic='+encodeURIComponent('</textarea><script>alert(1)</script>'),base)).html;assert.ok(!contact.includes('</textarea><script>'));
});
test('deep invalid routes return 404, never content from a valid prefix',()=>{
 for(const path of ['/unknown','/catalog/deck-cranes/unknown','/equipment/missing','/news/technical-brief/extra','/industries/missing'])assert.equal(renderPage(new URL(path,base)).status,404,path);
});
test('search returns category, product and industry results; empty state exists',()=>{
 assert.match(renderPage(new URL('/search?q=Палубные',base)).html,/\/equipment\/deck-cranes-demo-1/);
 assert.match(renderPage(new URL('/search?q=Шельф',base)).html,/\/industries\/offshore/);
 assert.match(renderPage(new URL('/search?q=zznonexistent',base)).html,/Оборудование не найдено/);
});
test('pagination retains filters and isolates result pages',()=>{
 const html=renderPage(new URL('/catalog?page=2',base)).html;assert.match(html,/page=3/);assert.match(html,/aria-current="page">2/);assert.ok(html.includes('/equipment/winches-demo-1'));
});
