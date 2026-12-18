import http from 'node:http'
import {readFileSync} from 'node:fs'
const port=Number(process.env.PORT||18137)
const files=['index.html','app.mjs','ensemble.mjs','library.mjs','catalog.mjs','expansion.mjs','ferry.mjs','worker.mjs','vendor/core.mjs','vendor/GeneralUser-GS.sf2','vendor/Acoustic.sf2','vendor/Models.sf2']
const arg=process.argv.indexOf('--playlist')
const extra=arg<0?'[]':JSON.stringify(JSON.parse(readFileSync(process.argv[arg+1],'utf8')))
http.createServer((req,res)=>{
 const path=req.url.split('?')[0].slice(1)||'index.html'
 if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host)||!['HEAD','GET'].includes(req.method)){res.writeHead(403).end();return}
 res.setHeader('Cross-Origin-Resource-Policy','same-origin')
 res.setHeader('X-Content-Type-Options','nosniff')
 if(path==='playlist.json'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(extra);return}
 if(!files.includes(path)){res.writeHead(404).end();return}
 try{
 const type=path.endsWith('.html')?'text/html; charset=utf-8':path.endsWith('.mjs')?'text/javascript; charset=utf-8':'application/octet-stream'
 const bytes=readFileSync(new URL(path,import.meta.url))
 res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache','Content-Length':bytes.length}).end(bytes)
 }catch{res.writeHead(404).end()}
}).listen(port,'127.0.0.1',()=>console.log('Ensemble: http://127.0.0.1:'+port+'/'))
