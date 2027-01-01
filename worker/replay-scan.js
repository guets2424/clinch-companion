// A fixed allowlist prevents this endpoint being used as a general network proxy.
const SCAN_CHANNELS=[
 ['UFC','UCvgfXK4nTYKudb0rFR6noLA','MMA'],['PFL','UCPrONRG9hO1f-OrxW-WH-xg','MMA'],['ONE','UCiormkBf3jm6mfb7k0yPbKA','MMA|Muay Thai|Kickboxing|Grappling'],['Hexagone','UC2TnvcctRLs4GkwjnBpRXhg','MMA'],['ARES','UCKvc7DzyLhhECmqqN81YYhA','MMA'],['BKFC','UCEeMsInLdrUbIkbEcNm7g-A','Bare knuckle'],['BKB','UCrXNwThQC6mPwafSXgt8VEg','Bare knuckle'],['GLORY','UCKj5FIgxeihLRLDpVqKp_aA','Kickboxing'],['Karate Combat','UCrx0XRJeIhstGD8H60kLYYA','Karate'],['Naiza FC','UCJpYM1roghKA8JfBh9cSaUg','MMA'],['IBA Bare Knuckle','UCaWJxXpqb209iUp3flERc-g','Bare knuckle'],['Top Dog FC','UCAeCwHL4T91FKoYiFXHy0-g','Bare knuckle'],['Dirty Boxing Championship','UCJh0fnKUhijBDWgaikA79iw','Dirty Boxing']
];
const scanDecode=s=>s.replace(/&(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);/gi,m=>{const x=m.slice(1,-1),dict={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"};if(x in dict)return dict[x];const n=x.startsWith('#x')?parseInt(x.slice(2),16):x.startsWith('#')?Number(x.slice(1)):NaN;return Number.isInteger(n)&&n>=32&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):''});
const scanTag=(xml,tag)=>scanDecode((xml.match(new RegExp('<'+tag+'(?:\\s[^>]*)?>([\\s\\S]*?)<\\/'+tag+'>','i'))?.[1]||'').trim());
const scanNorm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function scanKind(title){const t=scanNorm(title);if(/\b(weigh ins?|weigh in|pes[ée]e|press conference|conference de presse|interviews?|preview|teaser|trailer|promo|predictions?|announcement|annonce|face off|faceoff|countdown|workouts?|behind the scenes|vlog|shorts|post fight show|before the bell|upcoming|reag(it|is)|reaction)\b/.test(t))return '';
 if(/\b(highlights?|best of|meilleurs moments|resume|recap)\b/.test(t))return 'Résumé';
 if(/\b(full (?:event|card|gala|show)|gala integral|carte (?:integrale|complete)|evenement (?:integral|complet)|replay (?:integral|complet))\b/.test(t))return 'Gala intégral';
 if(/\b(full (?:main card|prelims)|preliminaries replay)\b/.test(t))return 'À vérifier';
 if(/\b(full (?:bare knuckle |mma |boxing |kickboxing )?fight|free fight|combat (?:complet|integral)|fight replay|bataille integrale)\b/.test(t))return 'Combat complet';
 if(/\b(replay|rediffusion)\b/.test(t)&&! /\b(live|en direct|streaming)\b/.test(t))return 'À vérifier';return ''}
function scanParse(xml,channel,now=Date.now()){
 if(!/<feed(?:\s|>)/i.test(xml)||!/<\/feed>/i.test(xml)||/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('Feed format invalid');
 const header=xml.split(/<entry(?:\s|>)/i)[0];if(scanTag(header,'yt:channelId')!==channel[1])throw Error('Wrong source');
 const items=[];for(const m of xml.matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/gi)){
  const entry=m[1],id=scanTag(entry,'yt:videoId'),title=scanTag(entry,'title').slice(0,320),published=scanTag(entry,'published'),kind=scanKind(title),time=Date.parse(published);
  if(!/^[A-Za-z0-9_-]{11}$/.test(id)||scanTag(entry,'yt:channelId')!==channel[1]||!kind||!Number.isFinite(time)||time>now||time<now-60*86400000)continue;
  if(/\b(live|en direct)\b/.test(scanNorm(title))&&now-time<12*3600000)continue;
  items.push({id,title,kind,published:new Date(time).toISOString(),firstSeen:new Date(now).toISOString(),org:channel[0],sports:channel[2].split('|'),url:'https://www.youtube.com/watch?v='+id,via:'RSS'});
 }return items;
}
async function scanReadBody(response){const reader=response.body?.getReader();if(!reader)throw Error('No feed');const decoder=new TextDecoder();let data='',bytes=0;try{for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>512000)throw Error('Feed too large');data+=decoder.decode(value,{stream:true})}return data+decoder.decode()}finally{await reader.cancel().catch(()=>{})}}
// Optional official API fallback; server-side key only. No arbitrary URLs.
async function scanYouTubeAPI(channel,key,now){
 const query=async (resource,params)=>{
  const u=new URL('https://www.googleapis.com/youtube/v3/'+resource);
  for(const [k,v] of Object.entries(params))u.searchParams.set(k,v);
  const r=await fetch(u.href,{headers:{Accept:'application/json','X-Goog-Api-Key':key},redirect:'error',signal:AbortSignal.timeout(6000)});
  if(!r.ok)throw Error('HTTP '+r.status);const data=await r.json();if(!Array.isArray(data.items))throw Error('Format API');return data.items;
 };
 const channels=await query('channels',{part:'contentDetails',id:channel[1]});
 const playlist=channels.find(c=>c.id===channel[1])?.contentDetails?.relatedPlaylists?.uploads;
 if(!playlist||!/^UU[A-Za-z0-9_-]{22}$/.test(playlist))throw Error('Chaîne non reconnue');
 const rows=await query('playlistItems',{part:'snippet,contentDetails',playlistId:playlist,maxResults:'25'});
 return rows.flatMap(r=>{
  const sn=r.snippet||{},id=r.contentDetails?.videoId,title=String(sn.title||'').slice(0,320),kind=scanKind(title),time=Date.parse(r.contentDetails?.videoPublishedAt||sn.publishedAt);
  if(!/^[A-Za-z0-9_-]{11}$/.test(id||'')||sn.videoOwnerChannelId!==channel[1]||!kind||!Number.isFinite(time)||time>now||time<now-60*86400000||(/\b(live|en direct)\b/.test(scanNorm(title))&&now-time<12*3600000))return [];
  return [{id,title,kind,published:new Date(time).toISOString(),firstSeen:new Date(now).toISOString(),org:channel[0],sports:channel[2].split('|'),url:'https://www.youtube.com/watch?v='+id,via:'youtube-api'}];
 });
}
const scanFailure=e=>/^HTTP \d{3}$/.test(e?.message||'')?e.message:'Réseau ou format indisponible';
const scanFlights=new Map();
async function scanOne(channel,env){const key='replay-v1:'+channel[1],now=Date.now();const previous=await env.DB.prepare('SELECT payload, fetched_at FROM data_feed_cache WHERE day = ?').bind(key).first();let old={items:[],lastSuccess:null,status:'pending'};try{if(previous)old=JSON.parse(previous.payload)}catch{}
 const age=now-Date.parse(previous?.fetched_at||'');if(age<(old.status==='ok'?3600000:900000))return {...old,org:channel[0],checkedAt:previous.fetched_at,cached:true};
 if(scanFlights.has(key))return scanFlights.get(key);
 const work=(async()=>{const checkedAt=new Date(now).toISOString();let result;try{
  let found,via='RSS';try{const res=await fetch('https://www.youtube.com/feeds/videos.xml?channel_id='+channel[1],{headers:{Accept:'application/atom+xml, application/xml'},redirect:'error',signal:AbortSignal.timeout(8500)});if(!res.ok)throw Error('HTTP '+res.status);
  const xml=await scanReadBody(res);found=scanParse(xml,channel,now)}catch(e){if(!env.YOUTUBE_DATA_API_KEY)throw e;found=await scanYouTubeAPI(channel,env.YOUTUBE_DATA_API_KEY,now);via='API YouTube'}const byId=new Map((old.items||[]).filter(x=>Date.parse(x.published)>=now-60*86400000).map(x=>[x.id,x]));
  for(const entry of found){const existing=byId.get(entry.id);byId.set(entry.id,{...entry,firstSeen:existing?.firstSeen||entry.firstSeen})}
  result={status:'ok',via,lastSuccess:checkedAt,items:[...byId.values()].sort((a,b)=>Date.parse(b.published)-Date.parse(a.published)).slice(0,50)};
 }catch(e){result={status:'failed',detail:scanFailure(e),lastSuccess:old.lastSuccess||null,items:old.items||[]}}
 await env.DB.prepare('INSERT INTO data_feed_cache (day,payload,fetched_at) VALUES (?,?,?) ON CONFLICT(day) DO UPDATE SET payload=excluded.payload,fetched_at=excluded.fetched_at').bind(key,JSON.stringify(result),checkedAt).run();return {...result,org:channel[0],checkedAt,cached:false}})();scanFlights.set(key,work);try{return await work}finally{scanFlights.delete(key)}
}
async function scanReplays(req,env){
 // This endpoint only refreshes a fixed shared public-feed cache. It never writes personal data.
 // Owner-private Sites dispatch protects service access; public callers are not allowed to force arbitrary requests.
 if(req.method!=='GET'&&req.method!=='POST')return json({error:'Méthode non autorisée.'},405);
 if(req.method==='POST'&&req.headers.get('origin')&&req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Origine non autorisée.'},403);
 if(!env.DB)return json({error:'Cache Replay non initialisé.'},503);
 const results=await Promise.all(SCAN_CHANNELS.map(c=>scanOne(c,env).catch(()=>({org:c[0],status:'failed',lastSuccess:null,checkedAt:null,items:[]}))));
 const web=await readWebReplays(env),items=new Map(web.items.map(i=>[i.id,i]));for(const i of results.flatMap(s=>s.items))items.set(i.id,i);return json({sources:results.map(({items,...s})=>({...s,count:items.length})),items:[...items.values()].sort((a,b)=>Date.parse(b.published)-Date.parse(a.published)),webCheckedAt:web.checkedAt,webCount:web.items.length,checkedAt:new Date().toISOString(),intervalMin:60});
}

// A linked, owner-authorized cloud task can supplement unavailable RSS with public web research.
// This shared cache is not a user profile. The private Site dispatch is the access boundary.
const WEB_REPLAY_KEY='replay-web-v1';
async function readWebReplays(env){try{const row=await env.DB.prepare('SELECT payload, fetched_at FROM data_feed_cache WHERE day = ?').bind(WEB_REPLAY_KEY).first();const data=row?JSON.parse(row.payload):null;return {items:Array.isArray(data?.items)?data.items:[],checkedAt:row?.fetched_at||null}}catch{return {items:[],checkedAt:null}}}
async function writeWebReplays(req,env){
 if(req.method!=='POST')return json({error:'Méthode non autorisée.'},405);
 if(req.headers.get('origin')&&req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Origine non autorisée.'},403);
 if(!(req.headers.get('content-type')||'').includes('application/json'))return json({error:'JSON requis.'},415);
 if(!env.DB)return json({error:'Cache indisponible.'},503);
 if(Number(req.headers.get('content-length')||0)>50000)return json({error:'Requête trop grande.'},413);
 let data;try{const body=await req.text();if(body.length>50000)throw Error();data=JSON.parse(body);if(!Array.isArray(data.items)||data.items.length>80)throw Error()}catch{return json({error:'Données invalides.'},400)}
 const now=Date.now(),checkedAt=new Date(now).toISOString(),old=await readWebReplays(env),map=new Map(old.items.filter(x=>Date.parse(x.published)>=now-60*86400000).map(x=>[x.id,x]));let added=0,rejected=0;
 for(const row of data.items){const c=SCAN_CHANNELS.find(c=>c[1]===row?.channelId),id=row?.id,title=typeof row?.title==='string'?row.title.trim().slice(0,320):'',date=row?.published,time=Date.parse(date),kind=scanKind(title);
  if(!c||!/^[A-Za-z0-9_-]{11}$/.test(id||'')||!kind||!/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z)?$/.test(date||'')||!Number.isFinite(time)||time>now||time<now-60*86400000){rejected++;continue}
  const existing=map.get(id);if(!existing)added++;map.set(id,{id,title,kind,published:new Date(time).toISOString(),firstSeen:existing?.firstSeen||checkedAt,org:c[0],sports:c[2].split('|'),url:'https://www.youtube.com/watch?v='+id,via:'web'});
 }
 const items=[...map.values()].sort((a,b)=>Date.parse(b.published)-Date.parse(a.published)).slice(0,400);
 await env.DB.prepare('INSERT INTO data_feed_cache (day,payload,fetched_at) VALUES (?,?,?) ON CONFLICT(day) DO UPDATE SET payload=excluded.payload,fetched_at=excluded.fetched_at').bind(WEB_REPLAY_KEY,JSON.stringify({items}),checkedAt).run();
 return json({added,rejected,total:items.length,checkedAt});
}
