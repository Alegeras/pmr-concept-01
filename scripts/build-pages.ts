import {cp, mkdir, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';
import {allRoutes} from '../src/data.ts';
import {renderStaticPage} from '../src/static-page.ts';

const root = new URL('../', import.meta.url);
const out = new URL('dist/pages/', root);
const basePath = (process.argv[2] ?? '/pmr-concept-01').replace(/\/$/, '');
if (!/^(?:\/[a-zA-Z0-9._-]+)*$/.test(basePath) || basePath.split('/').some(part => part === '.' || part === '..')) {
  throw new Error('Expected a URL base path such as /pmr-concept-01 or /');
}

await rm(out, {recursive: true, force: true});
await mkdir(new URL('modules/', out), {recursive: true});
for (const name of ['styles.css', 'app.js', 'robots.txt', 'documents/equipment-brief.txt']) {
  await cp(new URL('public/' + name, root), new URL(name, out));
}
await mkdir(new URL('assets/', out));
const assets = await readdir(new URL('public/assets/', root), {withFileTypes: true});
for (const asset of assets) {
  if (asset.isFile() && /^(?:equipment-[a-z]+\.svg|favicon\.svg|logo-(?:dark|light)\.png|(?:hero|factory)\.webp)$/.test(asset.name)) {
    await cp(new URL('public/assets/' + asset.name, root), new URL('assets/' + asset.name, out));
  }
}
for (const name of ['data', 'components', 'pages', 'static-page']) {
  const source = await readFile(new URL('src/' + name + '.ts', root), 'utf8');
  const javascript = stripTypeScriptTypes(source).replace(/(from '\.\/[^']+)\.ts'/g, "$1.js'");
  await writeFile(new URL('modules/' + name + '.js', out), javascript);
}

const origin = 'https://example.invalid';
for (const route of [...allRoutes, '/404.html']) {
  const page = renderStaticPage(new URL(basePath + route, origin), basePath);
  const isMissing = route === '/404.html';
  if (page.status !== (isMissing ? 404 : 200)) throw new Error('Unexpected status for ' + route);
  const destination = new URL(isMissing ? '404.html' : route.slice(1) + (route === '/' ? '' : '/') + 'index.html', out);
  await mkdir(new URL('./', destination), {recursive: true});
  const marker = `<meta name="pmr-static-base" content="${basePath}">`;
  await writeFile(destination, page.html.replace('<head>', '<head>' + marker));
}
await writeFile(new URL('.nojekyll', out), '');
console.log(`Built ${allRoutes.length} static routes and a 404 for ${basePath || '/'}`);
