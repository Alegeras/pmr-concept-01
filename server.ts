import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {renderPage} from './src/pages.ts';
const root=fileURLToPath(new URL('./public/',import.meta.url));
const mime:Record<string,string>={'.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.txt':'text/plain; charset=utf-8','.xml':'application/xml; charset=utf-8'};
export const server=createServer(async(req,res)=>{
 res.setHeader('X-Robots-Tag','noindex, nofollow');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'self'; object-src 'none'");res.setHeader('Cache-Control','no-store');
 if(!['GET','HEAD'].includes(req.method||'')){res.writeHead(405,{'Allow':'GET, HEAD'});return res.end('Method not allowed')}
 try{const url=new URL(req.url||'/','http://localhost');const pathname=decodeURIComponent(url.pathname);if(pathname.endsWith('/')&&pathname!=='/'){res.writeHead(301,{'Location':url.pathname.slice(0,-1)+url.search});return res.end()}
 if(pathname.startsWith('/assets/')||pathname.startsWith('/documents/')||['/app.js','/styles.css','/robots.txt'].includes(pathname)){const file=resolve(root,'.'+pathname);if(!file.startsWith(root+sep)&&!file.startsWith(root)){res.writeHead(404);return res.end('Not found')}try{const info=await stat(file);if(!info.isFile())throw Error();const content=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});return res.end(req.method==='HEAD'?undefined:content)}catch{res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Файл не найден')}}
 const page=renderPage(url);res.writeHead(page.status,{'Content-Type':'text/html; charset=utf-8'});res.end(req.method==='HEAD'?undefined:page.html)
 }catch{res.writeHead(400,{'Content-Type':'text/plain; charset=utf-8'});res.end('Некорректный запрос')}
});
if(process.argv[1]===fileURLToPath(import.meta.url)){const port=Number(process.env.PORT||4173);server.listen(port,'127.0.0.1',()=>console.log(`PMR Concept 01: http://127.0.0.1:${port}`))}
