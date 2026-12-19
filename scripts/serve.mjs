import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
const root = resolve(process.cwd());
const mime = {
  '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.mjs':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8', '.txt':'text/plain; charset=utf-8',
  '.webmanifest':'application/manifest+json', '.map':'application/json; charset=utf-8',
  '.woff2':'font/woff2', '.woff':'font/woff',
  '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.ico':'image/x-icon',
  '.mp3':'audio/mpeg', '.ogg':'audio/ogg', '.wav':'audio/wav', '.wasm':'application/wasm'
};
const port = Number(process.env.PORT) || 4173;
const board=process.env.PULSO_RANKING_FILE;
if(board&&resolve(board).startsWith(root+sep))throw Error('Guardá el ranking fuera de la carpeta pública');
const rank=board?(await import('./curve-ranking.mjs')).ranking(resolve(board)):null;
const server = http.createServer(async (req,res) => {
  if(rank&&req.url==='/api/curves')return rank(req,res);
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, {Allow:'GET, HEAD'}).end(); return; }
  const pathname = new URL(req.url || '/', 'http://localhost').pathname;
  let decoded;
  try { decoded = decodeURIComponent(pathname); } catch { res.writeHead(400).end(); return; }
  const file = resolve(root, '.' + (decoded === '/' ? '/index.html' : decoded));
  if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
  try {
    if (!(await stat(file)).isFile()) { res.writeHead(404).end(); return; }
    let body = await readFile(file);
    if(rank&&decoded==='/curvas.html')body=body.toString().replace('<head>','<head><meta name="ranking" content="/api/curves">');
    res.writeHead(200, {'Content-Type':mime[extname(file)] || 'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}).end(body);
  } catch { res.writeHead(404).end('Not Found'); }
});
server.listen(port,'127.0.0.1',()=>console.log(`Pulso Fino test server at http://127.0.0.1:${port}`));
