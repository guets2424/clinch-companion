import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../dist/server/index.js',import.meta.url),'utf8');const worker=(await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))).default;
const profiles=new Map(),DB={prepare(sql){return {bind(...v){return {async first(){return profiles.get(v[0])||null},async run(){if(sql.startsWith('INSERT')){if(profiles.has(v[0]))return {meta:{changes:0}};profiles.set(v[0],{preferences:v[1],revision:1,updated_at:v[2]});return {meta:{changes:1}}}const row=profiles.get(v[2]);if(!row||row.revision!==v[3])return {meta:{changes:0}};profiles.set(v[2],{preferences:v[0],revision:row.revision+1,updated_at:v[1]});return {meta:{changes:1}}}}}}}};
const base='https://clinch.example',call=(path,method='GET',user='',body,origin=base)=>worker.fetch(new Request(base+path,{method,headers:{...(user?{'oai-authenticated-user-id':user,'oai-authenticated-user-email':user+'@example.com'}:{}),...(body?{'Content-Type':'application/json','Origin':origin}:{})},...(body?{body:JSON.stringify(body)}:{})}),{DB});
assert.equal((await call('/')).status,200);assert.match(await (await call('/')).text(),/Clinch Companion/);assert.equal((await call('/roster.js')).status,200);
assert.equal((await call('/api/profile')).status,401);assert.equal((await call('/api/profile','PUT','',{revision:0,preferences:{sports:['MMA']}})).status,401);
let r=await call('/api/profile','GET','alex');assert.equal((await r.json()).registered,false);
const p={sports:['MMA'],favorites:['Ciryl Gane'],accent:'#bcf44a',profile:'Alex',calendarReminder:30};r=await call('/api/profile','PUT','alex',{revision:0,preferences:p});assert.equal(r.status,200);assert.equal((await r.json()).revision,1);
r=await call('/api/profile','GET','alex');assert.equal((await r.json()).preferences.favorites[0],'Ciryl Gane');
r=await call('/api/profile','GET','other');assert.equal((await r.json()).registered,false);
assert.equal((await call('/api/profile','PUT','alex',{revision:0,preferences:p})).status,409);
assert.equal((await call('/api/profile','PUT','alex',{revision:1,preferences:p},'https://other.example')).status,403);
r=await call('/api/profile','PUT','alex',{revision:1,preferences:{...p,favorites:['Manon Fiorot']}});assert.equal(r.status,200);assert.equal((await r.json()).revision,2);r=await call('/api/profile','GET','alex');assert.deepEqual((await r.json()).preferences.favorites,['Manon Fiorot']);
console.log('Worker: assets, identité, création, synchronisation, isolation, conflit et contrôle origine OK.');
assert.equal((await call('/world-data.js')).status,200);
assert.equal((await call('/world-ui.js')).status,200);
assert.equal((await call('/sw.js')).status,200);
assert.equal((await call('/manifest.webmanifest')).status,200);
assert.equal((await call('/icon-192.png')).headers.get('content-type'),'image/png');
assert.equal((await (await call('/api/push/config')).json()).ready,false);
assert.equal((await call('/api/push/subscription','PUT','alex',{endpoint:'https://example.com/'})).status,503);
assert.equal((await call('/api/push/dispatch','POST')).status,503);
r=await call('/api/profile','PUT','alex',{revision:2,preferences:{...p,alerts:[{id:'mvp',lead:120},{id:'invalid',lead:4}],favoriteOrgs:['Gamebred FC'],favoriteOrgOnly:true}});
assert.equal(r.status,200);r=await call('/api/profile','GET','alex');const ap=(await r.json()).preferences;
assert.deepEqual(ap.alerts,[{id:'mvp',lead:120}]);assert.deepEqual(ap.favoriteOrgs,['Gamebred FC']);assert.equal(ap.favoriteOrgOnly,true);
console.log('Worldwide assets, PWA, safe disabled push, cloud alert and organization persistence OK.');
const feedStore=new Map(),feedDB={prepare(sql){return {bind(...v){return {async first(){return feedStore.get(v[0])||null},async run(){feedStore.set(v[0],{payload:v[1],fetched_at:v[2]});return {meta:{changes:1}}}}}}}};
const start=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).split('/').reverse().join('-');
const feedCall=(user,body,origin=base)=>worker.fetch(new Request(base+'/api/data/refresh',{method:'POST',headers:{...(user?{'oai-authenticated-user-id':user,'oai-authenticated-user-email':user+'@example.com'}:{}),'Content-Type':'application/json','Origin':origin},body:JSON.stringify(body)}),{DB:feedDB});
const originalFetch=globalThis.fetch;let queries=0;
try{
 globalThis.fetch=async url=>{
  queries++;assert.ok(url.startsWith('https://www.thesportsdb.com/api/v1/json/123/'));
  const r={idEvent:'77',strEvent:'UFC 400',strSport:'Fighting',dateEvent:start,strLeague:'UFC',strCountry:'United Kingdom',strChannel:'DAZN',strTime:'20:00:00'};
  return new Response(JSON.stringify(url.includes('eventsday.php')?{events:[r]}:{tvevents:[r]}),{status:200});
 };
 assert.equal((await feedCall('',{start,days:99})).status,400); // shared data, restricted by owner-private Sites dispatch
 assert.equal((await feedCall('alex',{start,days:99})).status,400);
 assert.equal((await feedCall('alex',{start,days:1},'https://evil.example')).status,403);
 let result=await (await feedCall('alex',{start,days:1})).json();
 assert.equal(result.days[0].status,'ok');assert.equal(result.days[0].events[0].id,'77');assert.equal(result.days[0].tv[0].country,'United Kingdom');
 assert.equal(queries,2);
 result=await (await feedCall('alex',{start,days:1})).json();assert.equal(result.days[0].cached,true);assert.equal(queries,2);
 feedStore.get(start).fetched_at='2020-01-01T00:00:00Z';globalThis.fetch=async()=>new Response('unavailable',{status:503});
 result=await (await feedCall('alex',{start,days:1})).json();assert.equal(result.days[0].status,'stale');assert.equal(result.days[0].tv[0].channel,'DAZN');
 assert.equal((await call('/refresh.js')).status,200);
 console.log('Refresh API: validation, normalized entries, shared cache and safe fallback OK.');
}finally{globalThis.fetch=originalFetch}

// Replay preferences are synced; playlist credentials and URLs are explicitly excluded.
const replayPrefs={...p,replayWatched:['pfl-lyon'],replaySources:[{name:'Mon catalogue',url:'https://example.com/replays',org:'PFL',eventId:'pfl-lyon',access:'Gratuit',kind:'Gala intégral'},{name:'Secret',url:'https://example.com/get.php?username=abc&password=xyz'},{name:'Bad',url:'javascript:alert(1)'}],iptvPassword:'test-secret',iptvPlaylist:'https://example.com/private.m3u'};
r=await call('/api/profile','PUT','alex',{revision:3,preferences:replayPrefs});assert.equal(r.status,200);
const replaySaved=(await (await call('/api/profile','GET','alex')).json()).preferences;
assert.deepEqual(replaySaved.replayWatched,['pfl-lyon']);assert.equal(replaySaved.replaySources.length,1);assert.equal(replaySaved.replaySources[0].eventId,'pfl-lyon');
assert.equal(replaySaved.iptvPassword,undefined);assert.equal(replaySaved.iptvPlaylist,undefined);
assert.equal((await call('/replay.js')).status,200);assert.equal((await call('/iptv.js')).status,200);
const vm=(await import('node:vm')).default,context=vm.createContext({URL,URLSearchParams});
const replayCode=await readFile(new URL('../web/replay.js',import.meta.url),'utf8'),iptvCode=await readFile(new URL('../web/iptv.js',import.meta.url),'utf8');
vm.runInContext(replayCode+'\n'+iptvCode,context);
const result=vm.runInContext('parseM3U('+JSON.stringify('#EXTM3U\n#EXTINF:-1 group-title="Sports, combat",Chaîne sport\nhttps://example.com/sport.m3u8\n#EXTINF:-1 group-title="MMA",Chaîne MMA\nhttps://example.com/mma.mp4\n#EXTINF:-1,Malveillant\njavascript:alert(1)\nhttps://example.com/mma.mp4')+')',context);
assert.equal(result.channels.length,2);assert.equal(result.channels[0].group,'Sports, combat');assert.equal(result.channels[1].name,'Chaîne MMA');
assert.equal(vm.runInContext('parseM3U("#EXTM3U\\n#EXT-X-VERSION:3\\nsegment.ts").hls',context),true);
assert.equal(vm.runInContext('new URL(xtreamPlaylist("https://example.com:443","name +","pass&")).searchParams.get("password")',context),'pass&');
assert.equal(vm.runInContext('replaySourceURL("https://example.com/get.php?password=secret")',context),'');
assert.equal(vm.runInContext('replaySourceURL("javascript:alert(1)")',context),'');
assert.equal(vm.runInContext('REPLAY_ENTRIES["pfl-lyon"][0].url',context),'https://www.youtube.com/watch?v=NY4vZtfWIgc');
console.log('Replay and IPTV: public source validation, watched status, cloud exclusion of IPTV credentials, M3U parsing and Xtream URL encoding OK.');

// Feed scanner: strict channel identity, title filtering, cache reuse, provider outage, duplicate handling.
const scanDBStore=new Map(),scanDB={prepare(sql){return {bind(...v){return {async first(){return scanDBStore.get(v[0])||null},async run(){scanDBStore.set(v[0],{payload:v[1],fetched_at:v[2]});return {meta:{changes:1}}}}}}}};
const scanCall=()=>worker.fetch(new Request(base+'/api/replays/scan'),{DB:scanDB});
const scanDate=new Date(Date.now()-86400000).toISOString();let scanQueries=0;
try{globalThis.fetch=async url=>{scanQueries++;const ch=new URL(url).searchParams.get('channel_id');assert.match(ch,/^UC[A-Za-z0-9_-]{22}$/);assert.match(url,/^https:\/\/www\.youtube\.com\/feeds\/videos\.xml\?/);const item=(id,title,channel=ch)=>`<entry><yt:videoId>${id}</yt:videoId><yt:channelId>${channel}</yt:channelId><title>${title}</title><published>${scanDate}</published></entry>`;return new Response(`<feed xmlns:yt="http://www.youtube.com/xml/schemas/2015"><yt:channelId>${ch}</yt:channelId>${ch==='UCPrONRG9hO1f-OrxW-WH-xg'?item('abcdefghijk','PFL Lyon | Full Event &amp; replay')+item('abcdefghijl','PFL Lyon Press Conference Full Event')+item('abcdefghijm','Full Fight','UCfakefakefakefakefakefa'):''}</feed>`,{status:200})};
 let out=await(await scanCall()).json();assert.equal(out.sources.length,13);assert.equal(out.items.length,1);assert.equal(out.items[0].kind,'Gala intégral');assert.equal(out.items[0].title,'PFL Lyon | Full Event & replay');assert.equal(scanQueries,13);assert.equal(out.sources.every(s=>s.status==='ok'),true);
 const first=out.items[0].firstSeen;out=await(await scanCall()).json();assert.equal(scanQueries,13);assert.equal(out.items[0].firstSeen,first);assert.equal(out.sources.every(s=>s.cached),true);
 for(const row of scanDBStore.values())row.fetched_at='2020-01-01T00:00:00Z';globalThis.fetch=async()=>new Response('blocked',{status:503});out=await(await scanCall()).json();assert.equal(out.sources.every(s=>s.status==='failed'),true);assert.equal(out.items.length,1);assert.equal(out.items[0].firstSeen,first);
 assert.equal((await worker.fetch(new Request(base+'/api/replays/scan',{method:'POST',headers:{origin:'https://evil.example'}}),{DB:scanDB})).status,403);
 assert.equal((await call('/replay-scan.js')).status,200);
}finally{globalThis.fetch=originalFetch}
const scanCode=await readFile(new URL('../web/replay-scan.js',import.meta.url),'utf8');const scanContext=vm.createContext({localStorage:{getItem:()=>null}});vm.runInContext(scanCode,scanContext);
const samples=[{id:'pfl-lyon',org:'PFL',title:'PFL Lyon · Lapilus vs McKee',date:'2026-12-19',status:'Terminé'},{id:'one50',org:'ONE',title:'ONE Fight Night 50',date:'2026-12-19',status:'Terminé'}];
scanContext.samples=samples;scanContext.now=Date.parse('2026-12-22');scanContext.item={org:'PFL',title:'PFL Lyon | Full Event',published:'2026-12-21'};assert.equal(vm.runInContext('matchReplayItem(item,samples,now)?.id',scanContext),'pfl-lyon');scanContext.item={org:'ONE',title:'ONE Fight Night 50 Highlights',published:'2026-12-21'};assert.equal(vm.runInContext('matchReplayItem(item,samples,now)?.id',scanContext),'one50');scanContext.item={org:'ONE',title:'ONE Fight Night 51 Highlights',published:'2026-12-21'};assert.equal(vm.runInContext('matchReplayItem(item,samples,now)',scanContext),null);scanContext.item={org:'PFL',title:'PFL Lyon Full Event',published:'2026-12-01'};assert.equal(vm.runInContext('matchReplayItem(item,samples,now)',scanContext),null);
console.log('Replay scan: fixed sources, XML and matching, deduplication, caches, error fallback and origin checks OK.');
const discoverCall=(body,origin=base)=>worker.fetch(new Request(base+'/api/replays/discover',{method:'POST',headers:{'Content-Type':'application/json',origin},body:JSON.stringify(body)}),{DB:scanDB});
const webItem={channelId:'UCKj5FIgxeihLRLDpVqKp_aA',id:'661-aVvme3Q',title:'Fight Highlights: Collision 10',published:scanDate};
// Native task sends sanitized, allowed-channel public video metadata only.
let webResult=await (await discoverCall({items:[webItem,{...webItem,id:'invalid'}, {...webItem,channelId:'evil'}]})).json();assert.equal(webResult.added,1);assert.equal(webResult.rejected,2);webResult=await(await discoverCall({items:[webItem]})).json();assert.equal(webResult.added,0);assert.equal((await discoverCall({items:[]},'https://evil.example')).status,403);const webRead=await(await scanCall()).json();assert.equal(webRead.webCount,1);assert.ok(webRead.items.some(i=>i.id===webItem.id&&i.via==='web'));assert.ok(webRead.webCheckedAt);console.log('Web discovery writer: validation, deduplication and readback OK.');
// Real-statistics fixtures are checked against the exact existing card and order.
const statsCtx=vm.createContext({Intl,URL,URLSearchParams,localStorage:{getItem:()=>null}});
vm.runInContext(await readFile(new URL('../web/data.js',import.meta.url),'utf8')+'\n'+await readFile(new URL('../web/combat-data.js',import.meta.url),'utf8')+'\n'+await readFile(new URL('../web/combat-ui.js',import.meta.url),'utf8'),statsCtx);
assert.equal(vm.runInContext('events.find(e=>e.id==="ufc335").fights.filter(f=>combatDetail(f)?.metrics.length>=9).length',statsCtx),13);
assert.equal(vm.runInContext('events.find(e=>e.id==="pfl-lyon").fights.filter(f=>combatDetail(f)?.metrics.length>=6).length',statsCtx),14);
assert.equal(vm.runInContext('combatDetail(events.find(e=>e.id==="ufc335").fights[0]).metrics[0][1]',statsCtx),'1');
assert.equal(vm.runInContext('combatDetail(events.find(e=>e.id==="pfl-lyon").fights[0]).metrics[1][1]',statsCtx),'16 / 20');
assert.equal(vm.runInContext('PFL_JUDGES.length',statsCtx),2);
assert.equal(vm.runInContext('LIVE_SEED.fights.length',statsCtx),14);
assert.equal(vm.runInContext('new URL(xtreamAPI("http://provider.example:8080","name +","pass&","get_live_streams","12")).searchParams.get("category_id")',context),'12');
assert.equal(vm.runInContext('xtreamStream("http://provider.example:8080","name +","pass&",12,"ts")',context),'http://provider.example:8080/live/name%20%2B/pass%26/12.ts');
console.log('Combat stats: 27 matching bouts, ordered metrics, source scorecards, live snapshot. Xtream: direct API, safe encoding and HTTP playlist route.');
const liveStore=new Map(),liveDB={prepare(sql){return{bind(...v){return{async first(){return liveStore.get(v[0])||null},async run(){liveStore.set(v[0],{payload:v[1],fetched_at:v[2]});return{meta:{changes:1}}}}}}}};
const mcpCall=(method,params={})=>worker.fetch(new Request(base+'/mcp',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})}),{DB:liveDB});
let m=await (await mcpCall('tools/list')).json();assert.ok(m.result.tools.find(t=>t.name==='publish_live_fights'));
const snap={eventId:'mvp',asOf:new Date().toISOString(),source:'https://www.mmafighting.com/test',status:'En cours',fights:[{a:'Fighter A',b:'Fighter B',status:'En cours',round:2,clock:'1:35'}]};
m=await(await mcpCall('tools/call',{name:'publish_live_fights',arguments:{snapshots:[snap,{...snap,source:'https://evil.example/'}]}})).json();assert.equal(JSON.parse(m.result.content[0].text).accepted,1);
m=await(await mcpCall('tools/call',{name:'read_live_status'})).json();assert.equal(JSON.parse(m.result.content[0].text).snapshots[0].fights[0].round,2);
let resp=await worker.fetch(new Request(base+'/api/live'),{DB:liveDB});assert.equal(resp.status,200);assert.equal((await resp.json()).snapshots[0].fights[0].round,2);
console.log('Live API MCP: list, strict source validation, persistent snapshot, readback and cached endpoint OK.');
const health=await (await call('/api/health')).json();assert.equal(health.version,'0.9.0');assert.equal(health.service,'clinch-companion');assert.equal(health.cache,'ok');assert.equal(health.mode,'hosted');assert.equal((await call('/api/health','POST')).status,405);assert.equal((await call('/connection.js')).status,200);
assert.equal(vm.runInContext('LIVE_SEED.status',statsCtx),'Terminé');assert.equal(vm.runInContext('LIVE_SEED.fights.filter(f=>f.status==="Terminé").length',statsCtx),14);
console.log('Health endpoint, transport and finished event snapshot OK.');
for(const row of scanDBStore.values())row.fetched_at='2020-01-01T00:00:00Z';
try{
 globalThis.fetch=async (raw,opts)=>{
  const u=new URL(raw);if(u.hostname==='www.youtube.com')return new Response('blocked',{status:503});
  assert.equal(u.hostname,'www.googleapis.com');assert.equal(opts.headers['X-Goog-Api-Key'],'test-only');assert.equal(u.searchParams.has('key'),false);
  if(u.pathname.endsWith('/channels')){const id=u.searchParams.get('id');return Response.json({items:[{id,contentDetails:{relatedPlaylists:{uploads:'UU'+id.slice(2)}}}]})}
  const owner='UC'+u.searchParams.get('playlistId').slice(2);
  return Response.json({items:owner==='UCPrONRG9hO1f-OrxW-WH-xg'?[{snippet:{title:'Full Fight',videoOwnerChannelId:owner},contentDetails:{videoId:'abcdefghijz',videoPublishedAt:scanDate}},{snippet:{title:'Full Fight',videoOwnerChannelId:'fake'},contentDetails:{videoId:'abcdefghijy',videoPublishedAt:scanDate}}]:[]});
 };
 const res=await worker.fetch(new Request(base+'/api/replays/scan'),{DB:scanDB,YOUTUBE_DATA_API_KEY:'test-only'});
 const d=await res.json();assert.equal(d.sources.every(x=>x.status==='ok'&&x.via==='API YouTube'),true);assert.ok(d.items.some(i=>i.id==='abcdefghijz'));assert.ok(!d.items.some(i=>i.id==='abcdefghijy'));assert.ok(!JSON.stringify(d).includes('test-only'));
}finally{globalThis.fetch=originalFetch}
console.log('YouTube API fallback: key stays server-side; official channel identity verified (mock).');

// v0.9: unified replay search, privacy-safe player, and explicit reveal.
const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const playerCtx=vm.createContext({URL,URLSearchParams,localStorage:{getItem:()=>null},prefs:{sports:['MMA','Dirty Boxing'],favoriteOrgOnly:false,favoriteOrgs:[],replayWatched:[]},sport:'Tout',french:false,onlyFav:false,query:'',dayOf:e=>e.date.slice(0,10),today:()=>new Date().toISOString().slice(0,10),esc:escapeHTML,fmt:()=> '21 déc.',ic:()=>'',arg:v=>escapeHTML(JSON.stringify(v)),btn:(label,action)=>'<button '+action+'>'+escapeHTML(label)+'</button>',renderMain:()=>{}});
vm.runInContext(scanCode+'\n'+replayCode,playerCtx);
playerCtx.eventsFixture=samples.map(e=>({...e,sport:"MMA"}));
playerCtx.itemsFixture=[{id:'abcdefghijk',url:'https://www.youtube.com/watch?v=abcdefghijk',title:'PFL Lyon full event — résultat à masquer',org:'PFL',sports:['MMA'],kind:'Gala intégral',published:'2026-12-21',via:'RSS'},{id:'NY4vZtfWIgc',url:'https://www.youtube.com/watch?v=NY4vZtfWIgc',title:'PFL Lyon Full Event',org:'PFL',sports:['MMA'],kind:'Gala intégral',published:'2026-12-21',via:'RSS'},{id:'abcdefghijl',url:'https://www.youtube.com/watch?v=abcdefghijl',title:'Full fight',org:'Dirty Boxing Championship',sports:['Dirty Boxing'],kind:'Combat complet',published:'2026-12-21',via:'web'}];
const ev=code=>vm.runInContext(code,playerCtx);
assert.equal(ev('replayUnified(eventsFixture,itemsFixture).filter(r=>r.url.endsWith("NY4vZtfWIgc")).length'),1);
assert.equal(ev('replayUnified(eventsFixture,itemsFixture).find(r=>r.url.endsWith("NY4vZtfWIgc")).verified'),true);
assert.equal(ev('replayEmbedURL({url:"https://www.youtube.com/watch?v=abcdefghijk",via:"RSS"})'),'https://www.youtube-nocookie.com/embed/abcdefghijk?rel=0&playsinline=1');
for(const row of [{url:'https://evil.example/watch?v=abcdefghijk',verified:true},{url:'https://www.youtube.com.evil.example/watch?v=abcdefghijk',verified:true},{url:'https://www.youtube.com/watch?v=abcdefghijk&x=secret',verified:true},{url:'https://www.youtube.com/watch?v=abcdefghijk',via:'web'},{url:'https://www.youtube.com/watch?v=abcdefghijk',verified:true,custom:true}]){playerCtx.row=row;assert.equal(ev('replayEmbedURL(row)'),'')}
const safeHTML=ev('replayUnifiedCard(replayUnified(eventsFixture,itemsFixture).find(r=>r.url.endsWith("abcdefghijk")))');
assert.ok(safeHTML.includes('Lire dans Clinch'));assert.ok(!safeHTML.includes('résultat à masquer'));assert.ok(!safeHTML.includes('<iframe'));
assert.ok(!ev('replayUnifiedCard(replayUnified(eventsFixture,itemsFixture).find(r=>r.url.endsWith("abcdefghijl")))').includes('Lire dans Clinch'));
assert.ok(ev('query="lyon pfl";replayUnified(eventsFixture,itemsFixture).filter(replayUnifiedMatches).every(r=>r.org==="PFL")'));
assert.equal(ev('query="";replayProvider="Molotov";replayUnified(eventsFixture,itemsFixture).filter(replayUnifiedMatches).length'),1);
assert.equal(ev('replayProvider="Tout";replayFilters.access="Gratuit";replayUnified(eventsFixture,itemsFixture).filter(replayUnifiedMatches).every(r=>r.access==="Gratuit")'),true);
assert.ok(ev('replayFilters.access="Tout";toggleReplayRecord("https://www.youtube.com/watch?v=abcdefghijk");replayUnifiedCard(replayUnified(eventsFixture,itemsFixture).find(r=>r.url.endsWith("abcdefghijk")))').includes('résultat à masquer'));
console.log('v0.9 replay search: deduplication, filters, hidden titles, explicit reveal, strict official embed allowlist OK.');
