import http from 'node:http';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../dist/server/index.js',import.meta.url),'utf8');
const worker=(await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))).default;
const feed=new Map();
const DB={prepare(sql){
 if(!/^(SELECT payload, fetched_at FROM data_feed_cache WHERE day = \?|INSERT INTO data_feed_cache \(day,\s*payload,\s*fetched_at\) VALUES)/i.test(sql))throw Error('Local runner: unsupported query');
 return {bind(...v){return {async first(){return feed.get(v[0])||null},async run(){feed.set(v[0],{payload:v[1],fetched_at:v[2]});return {meta:{changes:1}}}}}}
}};
const port=Number(process.env.PORT||4173);if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Port invalide');
const host='127.0.0.1',origin='http://'+host+':'+port,env={DB,CLINCH_LOCAL:true,YOUTUBE_DATA_API_KEY:process.env.YOUTUBE_DATA_API_KEY||''};
const allowedApi=new Set(['/api/health','/api/live','/api/replays/scan','/api/data/refresh','/api/profile','/api/push/config']);
const server=http.createServer(async(req,res)=>{
 try{
 if(req.headers.host!==host+':'+port&&req.headers.host!=='localhost:'+port){res.writeHead(403);return res.end('Hôte invalide')}
 const url=new URL(req.url,origin);
 if(url.origin!==origin){res.writeHead(403);return res.end('Origine invalide')}
 if(req.headers.origin&&![origin,'http://localhost:'+port].includes(req.headers.origin)){res.writeHead(403);return res.end('Origine invalide')}
 if(url.pathname==='/api/profile'){res.writeHead(req.method==='GET'?200:405,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({mode:'local',registered:false}))}
 if(url.pathname==='/mcp'||url.pathname.startsWith('/api/')&&!allowedApi.has(url.pathname)){res.writeHead(404);return res.end('Indisponible en local')}
 const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>4096){res.writeHead(413);return res.end('Requête trop grande')}chunks.push(chunk)}
 const headers=new Headers();if(req.headers['content-type'])headers.set('content-type',req.headers['content-type']);if(req.headers.origin)headers.set('origin',origin);
 const r=await worker.fetch(new Request(url,{method:req.method,headers,...(size?{body:Buffer.concat(chunks)}:{})}),env);
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));
 }catch{res.writeHead(503,{'Content-Type':'application/json'});res.end('{"error":"Service local indisponible"}')}
});
server.listen(port,host,()=>console.log('Clinch Companion 0.9.0 : '+origin+' (appareil uniquement)'));
