import {mkdir,cp,writeFile} from 'node:fs/promises';
import {allRoutes} from '../src/data.ts';
import {renderPage} from '../src/pages.ts';
const root=new URL('../',import.meta.url),out=new URL('../dist/',import.meta.url);
await mkdir(out,{recursive:true});
for(const file of ['src','public','server.ts','package.json','README.md','.env.example','Start PMR.command'])await cp(new URL(file,root),new URL(file,out),{recursive:true});
await writeFile(new URL('routes.json',out),JSON.stringify(allRoutes,null,2));
for(const route of allRoutes){const page=renderPage(new URL(route,'http://127.0.0.1:4173'));if(page.status!==200)throw Error('Invalid route: '+route)}
console.log(`Portable build ready: ${allRoutes.length} routes. Start: node dist/server.ts`);
