// ASSETS are compiled in by scripts/build.mjs. The identity headers are supplied by Sites dispatch.
// All database reads/writes are scoped to that stable, site-specific subject, never a client ID.
const json=(obj,status=200)=>new Response(JSON.stringify(obj),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const readIdentity=req=>{const userId=req.headers.get('oai-authenticated-user-id'),email=req.headers.get('oai-authenticated-user-email');if(!userId||!email)return null;let name=req.headers.get('oai-authenticated-user-full-name')||'';if(name&&req.headers.get('oai-authenticated-user-full-name-encoding')==='percent-encoded-utf-8'){try{name=decodeURIComponent(name)}catch{name=''}}return {userId,displayName:name||email}};
const str=(v,max=160)=>typeof v==='string'?v.slice(0,max):'';
const list=(v,max=500,len=160)=>Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string').map(x=>x.slice(0,len)))].slice(0,max):[];
const safeURL=x=>{try{const u=new URL(x);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
const replaySafeURL=x=>{try{const u=new URL(x);if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.href.length>2048||/\.(?:m3u8?|ts)$/i.test(u.pathname)||/\/(?:get|player_api)\.php$/i.test(u.pathname)||[...u.searchParams.keys()].some(k=>/^(password|pass|username|user|token|key|auth|secret|access_token|api_key)$/i.test(k)))return '';return u.href}catch{return ''}};
function validatePrefs(p){
 if(!p||typeof p!=='object'||Array.isArray(p)||!Array.isArray(p.sports)||!p.sports.every(v=>typeof v==='string'))throw Error('Préférences invalides.');
 const eList=Array.isArray(p.customEvents)?p.customEvents.slice(0,200).filter(e=>e&&typeof e==='object'&&/^local-\d+$/.test(e.id||'')&&typeof e.date==='string'&&Number.isFinite(Date.parse(e.date))&&/^\d{4}-\d{2}-\d{2}/.test(e.date)).map(e=>({id:e.id,title:str(e.title),sport:str(e.sport,60),org:str(e.org,100),date:str(e.date,50),city:str(e.city,100),venue:str(e.venue,150),tv:list(e.tv,12,100),tvConfirmed:false,status:'Annoncé',source:[],fights:[],customSource:safeURL(e.customSource),note:'Événement personnel ajouté manuellement ; vérifier les informations.'})):[],
 sources=Array.isArray(p.sourceLinks)?p.sourceLinks.slice(0,80).filter(x=>x&&safeURL(x.url)).map(x=>({name:str(x.name,100),url:safeURL(x.url)})):[];
 return {theme:['night','day','oled','glass','auto'].includes(p.theme)?p.theme:'night',accent:/^#[0-9a-f]{6}$/i.test(p.accent||'')?p.accent:'#bcf44a',sports:list(p.sports,60,60),favorites:list(p.favorites,2000),saved:list(p.saved,2000),customSports:list(p.customSports,80,60),customEvents:eList,spoilers:p.spoilers!==false,city:str(p.city,100),radius:[25,50,100,120,150,250,500].includes(p.radius)?p.radius:120,profile:str(p.profile,100),themeFighter:str(p.themeFighter),sourceLinks:sources,showFrance:!!p.showFrance,calendarReminder:[0,15,30,60,120,360,1440,2880].includes(p.calendarReminder)?p.calendarReminder:30,calendarScope:['favorites','fr','week','filtered','all'].includes(p.calendarScope)?p.calendarScope:'favorites',favoriteOrgs:list(p.favoriteOrgs,300,120),favoriteOrgOnly:!!p.favoriteOrgOnly&&list(p.favoriteOrgs,300,120).length>0,replayWatched:list(p.replayWatched,2000,100),replaySources:Array.isArray(p.replaySources)?p.replaySources.slice(0,100).filter(x=>x&&str(x.name,100)&&replaySafeURL(x.url)).map(x=>({name:str(x.name,100),url:replaySafeURL(x.url),org:str(x.org,120),eventId:/^[a-z0-9-]{1,100}$/i.test(x.eventId||'')?x.eventId:'',access:['Non précisé','Gratuit','Abonnement','PPV'].includes(x.access)?x.access:'Non précisé',kind:['À vérifier','Gala intégral','Combat complet','Résumé'].includes(x.kind)?x.kind:'À vérifier'})):[],alerts:Array.isArray(p.alerts)?p.alerts.slice(0,200).filter(a=>a&&/^[a-z0-9-]{1,100}$/i.test(a.id)&&[15,30,60,120,360,1440,2880].includes(a.lead)).map(a=>({id:a.id,lead:a.lead})):[]};
}
async function profile(req,env){
 const user=readIdentity(req);if(!user)return json({error:'Connexion requise.'},401);
 if(!env.DB)return json({error:'Le stockage cloud n’est pas encore initialisé.'},503);
 if(req.method==='GET'){
  const row=await env.DB.prepare('SELECT preferences, revision, updated_at FROM profiles WHERE user_id = ?').bind(user.userId).first();
  return json({user:{displayName:user.displayName},registered:!!row,preferences:row?JSON.parse(row.preferences):null,revision:row?.revision||0,updatedAt:row?.updated_at||null});
 }
 if(req.method!=='PUT')return json({error:'Méthode non autorisée.'},405);
 const origin=req.headers.get('origin');if(origin&&(origin!==new URL(req.url).origin))return json({error:'Origine non autorisée.'},403);
 if(!(req.headers.get('content-type')||'').includes('application/json'))return json({error:'Format non autorisé.'},415);
 if(Number(req.headers.get('content-length')||0)>300000)return json({error:'Préférences trop volumineuses.'},413);
 let payload,prefs;
 try{const b=await req.text();if(b.length>300000)return json({error:'Préférences trop volumineuses.'},413);payload=JSON.parse(b);if(!Number.isSafeInteger(payload.revision)||payload.revision<0)throw Error('Version non valide');prefs=validatePrefs(payload.preferences)}catch{return json({error:'Préférences ou version invalides.'},400)}
 const updatedAt=new Date().toISOString(),data=JSON.stringify(prefs);
 let result,rev=payload.revision+1;
 if(payload.revision===0){
  result=await env.DB.prepare('INSERT INTO profiles (user_id, preferences, revision, updated_at) VALUES (?, ?, 1, ?) ON CONFLICT(user_id) DO NOTHING').bind(user.userId,data,updatedAt).run();
 }else{
  result=await env.DB.prepare('UPDATE profiles SET preferences = ?, revision = revision + 1, updated_at = ? WHERE user_id = ? AND revision = ?').bind(data,updatedAt,user.userId,payload.revision).run();
 }
 if(result.meta?.changes!==1)return json({error:'Une version plus récente existe.'},409);
 return json({registered:true,revision:rev,updatedAt});
}
export default {async fetch(req,env){
 try {
  const {pathname}=new URL(req.url);
  if(pathname==='/api/health'){
   if(!['GET','HEAD'].includes(req.method))return json({error:'Méthode non autorisée.'},405);
   let cache='indisponible';try{if(env.DB){await env.DB.prepare('SELECT payload, fetched_at FROM data_feed_cache WHERE day = ?').bind('health-check').first();cache='ok'}}catch{}
   return json({service:'clinch-companion',version:'0.8.0',time:new Date().toISOString(),mode:env.CLINCH_LOCAL?'local':'hosted',cache,secureTransport:new URL(req.url).protocol==='https:',pushReady:pushReady(env),replayApiConfigured:!!env.YOUTUBE_DATA_API_KEY});
  }
  if(pathname==='/mcp')return await siteMCP(req,env);
  if(pathname==='/api/live')return await readLive(req,env);
  if(pathname==='/api/replays/discover')return await writeWebReplays(req,env);
  if(pathname==='/api/replays/scan')return await scanReplays(req,env);
  if(pathname==='/api/data/refresh')return await refreshData(req,env);
  if(pathname==='/api/profile')return await profile(req,env);
  if(pathname==='/api/push/config')return json({ready:pushReady(env),publicKey:pushReady(env)?env.PUSH_PUBLIC_KEY:null});
  if(pathname==='/api/push/subscription')return await pushSubscription(req,env);
  if(pathname==='/api/push/dispatch')return await pushDispatch(req,env);
  if(req.method!=='GET'&&req.method!=='HEAD')return new Response('Method not allowed',{status:405});
  const route=pathname==='/'?'/index.html':pathname,asset=ASSETS[route];
  if(!asset)return new Response('Page introuvable',{status:404});
  return new Response(req.method==='HEAD'?null:asset.binary?Uint8Array.from(atob(asset.body),c=>c.charCodeAt(0)):asset.body,{headers:{'Content-Type':asset.type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'}});
 }catch(err){console.error('Clinch request failed',err?.message||'unknown');return json({error:'Service temporairement indisponible.'},503)}
}};

// RFC 8291 Web Push / RFC 8292 VAPID. Background delivery is disabled until
// the private deployment has runtime credentials and an authorized scheduler.
const pushReady=env=>!!(env.DB&&env.PUSH_PUBLIC_KEY&&env.PUSH_PRIVATE_JWK&&env.PUSH_CONTACT&&env.PUSH_DISPATCH_SECRET);
const b64url=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0));
const utf=s=>new TextEncoder().encode(s);
const concat=(...a)=>{const b=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let o=0;for(const x of a){b.set(x,o);o+=x.length}return b};
const validEndpoint=raw=>{try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com','wns.windows.com','notify.windows.com'].some(h=>u.hostname===h||u.hostname.endsWith('.'+h))&&raw.length<=2048}catch{return false}};
async function pushSubscription(req,env){
 const user=readIdentity(req);if(!user)return json({error:'Connexion requise'},401);
 if(!pushReady(env))return json({error:'Push non activé'},503);
 if(req.method!=='PUT'&&req.method!=='DELETE')return json({error:'Méthode non autorisée'},405);
 if(req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Origine non autorisée'},403);
 let p;try{const s=await req.text();if(s.length>6000)throw Error();p=JSON.parse(s);if(!validEndpoint(p.endpoint))throw Error()}catch{return json({error:'Abonnement invalide'},400)}
 if(req.method==='DELETE'){await env.DB.prepare('DELETE FROM push_subscriptions WHERE user_id = ? AND endpoint = ?').bind(user.userId,p.endpoint).run();return json({ok:true})}
 try{if(unb64(p.keys.p256dh).length!==65||unb64(p.keys.auth).length!==16)throw Error()}catch{return json({error:'Clés invalides'},400)}
 if(!await env.DB.prepare('SELECT preferences, revision, updated_at FROM profiles WHERE user_id = ?').bind(user.userId).first())return json({error:'Inscription requise'},403);
 await env.DB.prepare('INSERT INTO push_subscriptions (user_id, endpoint, p256dh, auth) VALUES (?, ?, ?, ?) ON CONFLICT(user_id, endpoint) DO UPDATE SET p256dh=excluded.p256dh,auth=excluded.auth').bind(user.userId,p.endpoint,p.keys.p256dh,p.keys.auth).run();return json({ok:true});
}
async function derive(ikm,salt,info,n){const k=await crypto.subtle.importKey('raw',ikm,'HKDF',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},k,n*8))}
async function sendWebPush(sub,payload,env){
 const receiver=unb64(sub.p256dh),auth=unb64(sub.auth),salt=crypto.getRandomValues(new Uint8Array(16));
 const ephemeral=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']),sender=new Uint8Array(await crypto.subtle.exportKey('raw',ephemeral.publicKey));
 const recipient=await crypto.subtle.importKey('raw',receiver,{name:'ECDH',namedCurve:'P-256'},false,[]);
 const shared=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:recipient},ephemeral.privateKey,256));
 const ikm=await derive(shared,auth,concat(utf('WebPush: info\0'),receiver,sender),32);
 const cek=await derive(ikm,salt,utf('Content-Encoding: aes128gcm\0'),16),nonce=await derive(ikm,salt,utf('Content-Encoding: nonce\0'),12);
 const key=await crypto.subtle.importKey('raw',cek,'AES-GCM',false,['encrypt']),plaintext=concat(utf(JSON.stringify(payload)),new Uint8Array([2]));
 const ciphertext=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce,tagLength:128},key,plaintext));const rs=new Uint8Array(4);new DataView(rs.buffer).setUint32(0,4096);
 const body=concat(salt,rs,new Uint8Array([sender.length]),sender,ciphertext);
 const header=b64url(utf(JSON.stringify({typ:'JWT',alg:'ES256'}))),claims=b64url(utf(JSON.stringify({aud:new URL(sub.endpoint).origin,exp:Math.floor(Date.now()/1000)+3600,sub:env.PUSH_CONTACT})));
 const signingKey=await crypto.subtle.importKey('jwk',JSON.parse(env.PUSH_PRIVATE_JWK),{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
 const token=header+'.'+claims+'.'+b64url(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},signingKey,utf(header+'.'+claims)));
 return fetch(sub.endpoint,{method:'POST',redirect:'error',headers:{'Authorization':'vapid t='+token+', k='+env.PUSH_PUBLIC_KEY,'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream','TTL':'300'},body});
}
async function pushDispatch(req,env){
 if(!pushReady(env))return json({error:'Push non activé'},503);
 if(req.method!=='POST'||req.headers.get('authorization')!=='Bearer '+env.PUSH_DISPATCH_SECRET)return json({error:'Non autorisé'},403);
 const {results=[]}=await env.DB.prepare('SELECT p.user_id,p.preferences,s.endpoint,s.p256dh,s.auth FROM profiles p JOIN push_subscriptions s ON s.user_id=p.user_id LIMIT 1000').all();
 let sent=0,failed=0;const now=Date.now();
 for(const row of results){
  let p;try{p=JSON.parse(row.preferences)}catch{continue}
  for(const a of p.alerts||[]){
   const e=ALERT_EVENTS[a.id]||p.customEvents?.find(e=>e.id===a.id&&e.date.includes('T'));
   if(!e||!validEndpoint(row.endpoint))continue;
   const start=Date.parse(e.date);if(!Number.isFinite(start)||now<start-a.lead*60000||now>=start)continue;
   const eventKey=a.id+'|'+e.date+'|'+a.lead;
   const result=await env.DB.prepare('INSERT INTO push_deliveries (user_id,endpoint,event_key,created_at) VALUES (?,?,?,?) ON CONFLICT DO NOTHING').bind(row.user_id,row.endpoint,eventKey,new Date().toISOString()).run();
   if(result.meta?.changes!==1)continue;
   try{const r=await sendWebPush(row,{title:'Clinch Companion',body:e.title+' · '+new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'}).format(new Date(start))+' (Paris)',id:a.id},env);
    if(r.ok){sent++;continue}
    if(r.status===404||r.status===410){await env.DB.prepare('DELETE FROM push_subscriptions WHERE user_id=? AND endpoint=?').bind(row.user_id,row.endpoint).run()}
    throw Error('Push rejected');
   }catch{failed++;await env.DB.prepare('DELETE FROM push_deliveries WHERE user_id=? AND endpoint=? AND event_key=?').bind(row.user_id,row.endpoint,eventKey).run()}
  }
 }
 return json({sent,failed});
}

// Free, documented TheSportsDB v1 endpoints. Never accept arbitrary endpoint URLs.
const feedISO=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')&&Number.isFinite(Date.parse(d))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
const parisDate=()=>new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).split('/').reverse().join('-');
const feedOffset=(d,n)=>{const a=new Date(d+'T12:00:00Z');a.setUTCDate(a.getUTCDate()+n);return a.toISOString().slice(0,10)};
const feedId=v=>/^\d{1,20}$/.test(String(v||''))?String(v):'';
async function queryFeed(endpoint,date,key){
 const url='https://www.thesportsdb.com/api/v1/json/123/'+endpoint+'?d='+encodeURIComponent(date)+'&s=Fighting';
 const response=await fetch(url,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw Error('HTTP '+response.status);
 const raw=await response.json();const rows=raw?.[key]===undefined&&key==='tvevents'?raw?.events:raw?.[key];if(rows!==null&&!Array.isArray(rows))throw Error('Format API incorrect.');
 return (rows||[]).slice(0,30);
}
async function refreshData(req,env){
 // Shared public-information feed, protected by this owner-private Site dispatch.
 // No account profile or personal data is accessed here.
 if(req.method!=='POST')return json({error:'Méthode non autorisée.'},405);
 const origin=req.headers.get('origin');if(origin&&origin!==new URL(req.url).origin)return json({error:'Origine non autorisée.'},403);
 if(!env.DB)return json({error:'Cache de mise à jour non initialisé.'},503);
 if(!(req.headers.get('content-type')||'').includes('application/json'))return json({error:'Format non autorisé.'},415);
 let body;try{const raw=await req.text();if(raw.length>1024)throw Error();body=JSON.parse(raw)}catch{return json({error:'Requête invalide.'},400)}
 if(!body||!feedISO(body.start)||![1,7].includes(body.days)||body.start<feedOffset(parisDate(),-7)||feedOffset(body.start,body.days-1)>feedOffset(parisDate(),90))return json({error:'Choisis une date entre les 7 derniers jours et les 90 prochains jours.'},400);
 const output=[];
 // Serial requests, shared cache for 30 min; leave room for provider's 30 requests/min limit.
 for(let i=0;i<body.days;i++){
  const date=feedOffset(body.start,i);
  const old=await env.DB.prepare('SELECT payload, fetched_at FROM data_feed_cache WHERE day = ?').bind(date).first();
  let cached=null;try{cached=old&&JSON.parse(old.payload)}catch{}
  if(cached&&Date.now()-Date.parse(old.fetched_at)<1800000){output.push({...cached,status:cached.eventStatus==='failed'||cached.tvStatus==='failed'?'partial':'ok',cached:true});continue}
  try{
   const rr=await Promise.allSettled([queryFeed('eventsday.php',date,'events'),queryFeed('eventstv.php',date,'tvevents')]);
   const eventOK=rr[0].status==='fulfilled',tvOK=rr[1].status==='fulfilled';
   if(!eventOK&&!tvOK)throw Error(rr.map(x=>/^HTTP \d{3}$/.test(x.reason?.message||'')?x.reason.message:'Réseau ou format indisponible').join(' / '));
   const events=eventOK?rr[0].value:[],tv=tvOK?rr[1].value:[];
   const valid=r=>r&&feedId(r.idEvent)&&str(r.strEvent,250)&&(!r.strSport||r.strSport==='Fighting');
   const data={date,events:events.filter(valid).map(r=>({id:feedId(r.idEvent),title:str(r.strEvent,250),league:str(r.strLeague,140),date:feedISO(r.dateEvent)?r.dateEvent:date,timestamp:str(r.strTimestamp||r.strTimeStamp,40),city:str(r.strCity,100),venue:str(r.strVenue,150)})),tv:tv.filter(valid).filter(r=>str(r.strChannel,150)).map(r=>({id:feedId(r.idEvent),title:str(r.strEvent,250),date:feedISO(r.dateEvent)?r.dateEvent:date,country:str(r.strCountry,100),channel:str(r.strChannel,150),time:str(r.strTime,30)}))};
   if(!eventOK)data.events=cached?.events||[];if(!tvOK)data.tv=cached?.tv||[];
   data.eventStatus=eventOK?'ok':'failed';data.tvStatus=tvOK?'ok':'failed';
   await env.DB.prepare('INSERT INTO data_feed_cache (day,payload,fetched_at) VALUES (?,?,?) ON CONFLICT(day) DO UPDATE SET payload=excluded.payload,fetched_at=excluded.fetched_at').bind(date,JSON.stringify(data),new Date().toISOString()).run();
   output.push({...data,status:eventOK&&tvOK?'ok':'partial'});
  }catch(err){const detail=/^(?:HTTP \d{3}|Réseau ou format indisponible)(?: \/ (?:HTTP \d{3}|Réseau ou format indisponible))?$/.test(err.message)?err.message:'Réseau indisponible';output.push(cached?{...cached,status:'stale',detail}:{date,status:'failed',events:[],tv:[],detail})}
 }
 return json({source:'TheSportsDB',days:output});
}
