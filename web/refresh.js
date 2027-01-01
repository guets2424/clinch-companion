// External programme sources. Only TheSportsDB is queried by the refresh action.
const GUIDE_SOURCES=[
 ['Sport TV Guide','Monde · chaînes par pays','https://sport-tv-guide.live/fr/live/mma','Guide TV'],
 ['SportEventz','Monde · chaînes satellite / TV','https://www.sporteventz.com/','Guide TV'],
 ["Where’s The Match",'Royaume-Uni · MMA et boxe','https://www.wheresthematch.com/live-mma-on-tv/','Guide TV'],
 ['Le Zap TV','France · programme des sports de combat','https://lezaptv.com/','Guide TV'],
 ['Programme TV','France · grilles des chaînes, directs et replays','https://www.programme-tv.com/','Guide TV'],
 ['CombAgenda','Agenda francophone ; données à recouper','https://combagenda.com/','Agenda'],
 ['Next Fight','Agenda MMA ; sources Sherdog, Tapology et organisations','https://next-fight.com/fr/mma-calendar','Agenda'],
 ['Tapology','Cartes des combats, résultats et événements','https://www.tapology.com/','Référence'],
 ['Sherdog','Cartes et résultats MMA','https://www.sherdog.com/','Référence'],
 ['Boxemag','Actualité et annonces de diffusion','https://boxemag.ouest-france.fr/','Presse'],
 ['TheSportsDB','API publique de calendriers et programmes TV','https://www.thesportsdb.com/documentation','API'],
 ['ONE Championship','Calendrier et annonces territoriales','https://www.onefc.com/events/','Officiel'],
 ['UFC','Calendrier et informations de diffusion','https://www.ufc.com/watch','Officiel']
];
Object.assign(SOURCES,{tsdb:['TheSportsDB · guide TV','https://www.thesportsdb.com/'],oneSchedule:['ONE · calendrier officiel','https://www.onefc.com/events/'],ukGuide:["Where’s The Match · programme UK",'https://www.wheresthematch.com/events/live-oktagon-mma-on-tv.html']});
let feedCache={days:{},last:null,lastAttempt:null};try{const raw=JSON.parse(localStorage.getItem('clinch-feed-v1')||'null');if(raw&&raw.days)feedCache=raw}catch{}
let feedData=null,refreshBusy=false,refreshStart='',refreshSpan=7,refreshMessage='';
const feedKey=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const feedLeague=(league,title)=>{
 const raw=feedKey(league+' '+title);
 const aliases=[['UFC','ufc|ultimate fighting championship'],['PFL','pfl|professional fighters league'],['ONE','one championship|one friday fights|one fight night|one samurai'],['ARES','ares|ares fighting'],['Hexagone','hexagone'],['OKTAGON','oktagon'],['KSW','ksw'],['BKFC','bkfc|bare knuckle fighting championship'],['BKB','bkb'],['Cage Warriors','cage warriors'],['GLORY','glory kickboxing|glory'],['RIZIN','rizin'],['LFA','lfa|legacy fighting alliance'],['ACA','aca|absolute championship akhmat'],['BRAVE CF','brave cf|brave combat federation'],['MVP','most valuable promotions|mvp'],['Matchroom','matchroom'],['Top Rank','top rank'],['Queensberry','queensberry']];
 const found=aliases.find(([,p])=>new RegExp('(?:^| )(?:'+p+')(?: |$)').test(raw));if(found)return found[0];
 return ORG_CATALOG.find(o=>feedKey(o.name).length>=5&&(' '+raw+' ').includes(' '+feedKey(o.name)+' '))?.name||'';
};
function feedCountry(value){const s=feedKey(value);if(!s)return '';const aliases={'uk':'GB','united kingdom':'GB','great britain':'GB','united states of america':'US','usa':'US','south korea':'KR','czech republic':'CZ','russia':'RU','turkey':'TR','uae':'AE'};if(aliases[s])return aliases[s];const en=new Intl.DisplayNames(['en'],{type:'region'});return COUNTRIES.find(c=>feedKey(c)===s||feedKey(en.of(c))===s||feedKey(countryName(c))===s)||''}
function feedModel(){
 if(feedData)return feedData;
 const imported=[],rights={},mapped=new Map(),eventRows=new Map(),tvs=[];
 for(const d of Object.values(feedCache.days)){for(const r of d.events||[])eventRows.set(r.id,r);for(const r of d.tv||[])tvs.push(r)}
 for(const r of eventRows.values()){
  const org=feedLeague(r.league,r.title); if(!org)continue;
  const exact=events.find(e=>e.org===org&&dayOf(e)===r.date&&feedKey(e.title)===feedKey(r.title));
  if(exact){mapped.set(r.id,exact.id);continue}
  // A unique same-organization/day card is not enough evidence unless its numbered edition matches.
  const editions=s=>feedKey(s).match(/\b(?:ufc|ksw|oktagon|bkfc|cage warriors|ares|hexagone|one friday fights|one fight night|glory) (\d+)\b/)?.[0];
  const edition=editions(r.title),candidate=edition&&events.find(e=>e.org===org&&Math.abs(Date.parse(dayOf(e))-Date.parse(r.date))<=86400000&&editions(e.title)===edition);
  if(candidate){mapped.set(r.id,candidate.id);continue}
  // If a sourced card already exists on the same day, don't create an uncertain duplicate.
  if(events.some(e=>e.org===org&&dayOf(e)===r.date))continue;
  const cat=ORG_CATALOG.find(o=>o.name===org),sport=cat?.sports[0]||(['MVP','Matchroom','Top Rank','Queensberry'].includes(org)?'Boxe':'MMA');
  const id='tsdb-'+r.id;
  const date=r.timestamp&&/(Z|[+-]\d\d:\d\d)$/.test(r.timestamp)&&Number.isFinite(Date.parse(r.timestamp))?r.timestamp:r.date;
  imported.push(E(id,r.title,sport,org,date,r.city||'Ville à confirmer',r.venue||'Lieu à confirmer',{source:['tsdb'],flag:'Import · à vérifier',note:'Calendrier TheSportsDB. Carte, heure exacte et droits de diffusion à confirmer auprès de l’organisation.',multiSports:cat?.sports||[sport]}));mapped.set(r.id,id);
 }
 for(const r of tvs){
  let id=mapped.get(r.id);
  if(!id){const org=feedLeague('',r.title);const found=events.find(e=>e.org===org&&dayOf(e)===r.date&&feedKey(e.title)===feedKey(r.title));id=found?.id}
  const country=feedCountry(r.country);if(!id||!country||!r.channel)continue;
  const row={country,name:r.channel,origin:'',language:'Non précisée',bouquet:'Non précisé',access:'Non précisé',source:SOURCES.tsdb[1],confirmed:false,segment:'Programme TV',regionNote:'Guide TheSportsDB : territoire et direct à vérifier.'+(r.time?' Horaire indiqué par le guide : '+r.time+' (fuseau non garanti).':'')};
  if(!(rights[id]||=[]).some(x=>x.country===country&&feedKey(x.name)===feedKey(r.channel)))rights[id].push(row);
 }
 return feedData={imported,rights};
}
function feedEvents(){return feedModel().imported}
function feedRights(id){return feedModel().rights[id]||[]}
function feedStatus(){return feedCache.last?'Dernière recherche réussie : '+fmt(new Date(feedCache.last),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'Aucune recherche API effectuée'}
function openDataSources(){openSheet('Sources & guide TV',()=>'<p class="note">Les droits sont vérifiés par gala. Les guides sont des pistes à recouper ; seuls les liens officiels ou les annonces identifiées sont marqués confirmés.</p>'+GUIDE_SOURCES.map(([name,desc,url,type])=>'<article class="world-channel"><div class="row between"><b>'+esc(name)+'</b><span class="badge">'+esc(type)+'</span></div><p class="note">'+esc(desc)+'</p><a class="btn" target="_blank" rel="noopener" href="'+esc(url)+'">Consulter ↗</a></article>').join(''))}
function guideLinks(){return '<div class="source-list">'+GUIDE_SOURCES.slice(0,5).map(([name,desc,url])=>'<a target="_blank" rel="noopener" href="'+esc(url)+'">'+esc(name)+' · '+esc(desc.split(' · ')[0])+' ↗</a>').join('')+'</div>'}
function openRefresh(){refreshStart=today();refreshSpan=7;refreshMessage='';openSheet('Actualiser les données',refreshPanel)}
function refreshPanel(){const counts=feedModel();return '<div class="panel"><div class="row between"><b>TheSportsDB</b><span class="badge">API publique</span></div><p class="note">Recherche de galas et chaînes TV sur une période choisie. Offre gratuite limitée à 3 événements et 1 entrée TV par jour ; elle ne couvre pas tous les galas. Les imports restent à vérifier, et ne remplacent jamais les annonces officielles.</p><div class="world-grid"><label class="world-field"><span>Date de départ</span><input type="date" aria-label="Date de départ" value="'+esc(refreshStart)+'" min="'+dateOffset(-7)+'" max="'+dateOffset(84)+'" onchange="refreshStart=this.value"></label><label class="world-field"><span>Période</span><select onchange="refreshSpan=Number(this.value)"><option value="7" '+(refreshSpan===7?'selected':'')+'>7 jours</option><option value="1" '+(refreshSpan===1?'selected':'')+'>1 jour</option></select></label></div><div class="actions"><button class="btn primary full" '+(refreshBusy?'disabled':'')+' onclick="refreshFeed()">'+ic('refresh')+(refreshBusy?'Recherche en cours…':'Rechercher les mises à jour')+'</button></div><p role="status" class="note">'+esc(refreshMessage||feedStatus())+'</p></div><div class="section-title">Base locale</div><div class="world-metrics"><div><strong>'+events.length+'</strong><span>événements sourcés</span></div><div><strong>'+counts.imported.length+'</strong><span>imports à vérifier</span></div><div><strong>'+Object.values(counts.rights).flat().length+'</strong><span>pistes TV importées</span></div></div><p class="note">Les recherches réussies sont conservées sur cet appareil. Si la source ne répond pas, les données existantes sont conservées. Pour les résultats et le direct, utilise le Centre direct. Une deuxième tentative est faite directement depuis ton navigateur si la connexion serveur échoue.</p>'+btn('Tous les guides et sources','onclick="openDataSources()"','globe','full')}
function dateOffset(n){const d=new Date(today()+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
async function refreshFeed(){
 if(refreshBusy)return;refreshBusy=true;refreshMessage='Interrogation du calendrier et des programmes TV…';refreshModal();
 try{
  const res=await fetch('/api/data/refresh',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({start:refreshStart,days:refreshSpan})});
  if(!(res.headers.get('content-type')||'').includes('application/json'))throw Error('Flux API indisponible dans cet aperçu. La base locale est conservée.');
  const result=await res.json();if(!res.ok)throw Error(result.error||'Source indisponible.');
  let success=0,stale=0,failed=0,partial=0;
  for(let d of result.days||[]){if(d.status==='failed'||d.status==='stale'||d.status==='partial'){const fallback=await browserFeedDay(d.date,d);if(fallback)d=fallback}if(d.status==='ok'||d.status==='partial'){feedCache.days[d.date]=d;success++;if(d.status==='partial')partial++}else if(d.status==='stale'){if(!feedCache.days[d.date])feedCache.days[d.date]=d;stale++}else failed++}
  feedCache.lastAttempt=new Date().toISOString();if(success)feedCache.last=feedCache.lastAttempt;
  for(const d of Object.keys(feedCache.days))if(d<dateOffset(-14)||d>dateOffset(90))delete feedCache.days[d];
  localStorage.setItem('clinch-feed-v1',JSON.stringify(feedCache));feedData=null;
  refreshMessage=success+' jour(s) consulté(s) ('+partial+' partiels) · '+stale+' en cache · '+failed+' en échec. '+(success?'Calendrier enrichi si de nouveaux éléments ont été trouvés.':'Aucune nouvelle donnée ; base conservée. Les accès serveur et navigateur n’ont pas pu joindre la source.');
 }catch(e){refreshMessage=e.message||'La source est indisponible. Base conservée.'}
 finally{refreshBusy=false;renderMain();refreshModal()}
}
function orgPreferencesPanel(){const n=prefs.favoriteOrgs.length;return '<section class="panel section"><div class="row between"><h2>Mes organisations</h2><span class="badge">'+n+' suivie'+(n>1?'s':'')+'</span></div><div class="row wrapline section">'+(prefs.favoriteOrgs.slice(0,8).map(o=>'<button class="chip active" onclick="openOrg('+arg(o)+')">★ '+esc(o)+'</button>').join('')||'<p class="note">Choisis les promotions que tu souhaites suivre.</p>')+'</div><div class="switch-row"><span>Afficher uniquement mes organisations</span><button class="switch '+(prefs.favoriteOrgOnly?'on':'')+'" role="switch" aria-label="Afficher uniquement mes organisations" aria-checked="'+!!prefs.favoriteOrgOnly+'" onclick="toggleOrgOnly()"></button></div><div class="actions">'+btn('Choisir mes organisations','onclick="openOrgPreferences()"','star','primary full')+'</div></section>'}
function toggleOrgOnly(){if(!prefs.favoriteOrgs.length){openOrgPreferences();toast('Choisis au moins une organisation.');return}prefs.favoriteOrgOnly=!prefs.favoriteOrgOnly;persist();renderMain()}
function openOrgPreferences(){Object.assign(orgFilters,{q:'',sport:'',continent:'',country:'',scope:'all',limit:24});openSheet('Mes organisations',()=>'<div class="notice">'+ic('star')+'<div><b>'+prefs.favoriteOrgs.length+' organisation(s) suivie(s)</b><p>Touche les étoiles pour les ajouter ou les retirer. Le filtre « Mes org. » sera disponible dans le calendrier et les résultats.</p></div></div>'+orgDirectory())}

// Public fallback from the device, with no account key or IPTV secret. A partial response preserves other cached fields.
async function browserFeedDay(date,previous){try{const req=(endpoint,key)=>fetch('https://www.thesportsdb.com/api/v1/json/123/'+endpoint+'?d='+encodeURIComponent(date)+'&s=Fighting',{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6000)}).then(async r=>{if(!r.ok)throw Error();const raw=await r.json();const rows=raw[key]===undefined&&key==='tvevents'?raw.events:raw[key];if(rows!==null&&!Array.isArray(rows))throw Error();return (rows||[]).slice(0,30)});const needEvents=previous.eventStatus!=='ok',needTv=previous.tvStatus!=='ok';const rr=await Promise.allSettled([needEvents?req('eventsday.php','events'):Promise.resolve(null),needTv?req('eventstv.php','tvevents'):Promise.resolve(null)]),valid=r=>r&&/^\d+$/.test(String(r.idEvent||''))&&typeof r.strEvent==='string'&&(!r.strSport||r.strSport==='Fighting'),trim=(v,n)=>typeof v==='string'?v.slice(0,n):'';let a=needEvents&&rr[0].status==='fulfilled',b=needTv&&rr[1].status==='fulfilled';if(!a&&!b)return null;return {...previous,date,status:(a||!needEvents)&&(b||!needTv)?'ok':'partial',eventStatus:a||!needEvents?'ok':'failed',tvStatus:b||!needTv?'ok':'failed',events:a?rr[0].value.filter(valid).map(r=>({id:String(r.idEvent),title:trim(r.strEvent,250),league:trim(r.strLeague,140),date:date,timestamp:trim(r.strTimestamp||r.strTimeStamp,40),city:trim(r.strCity,100),venue:trim(r.strVenue,150)})):previous.events||[],tv:b?rr[1].value.filter(r=>valid(r)&&r.strChannel).map(r=>({id:String(r.idEvent),title:trim(r.strEvent,250),date:date,country:trim(r.strCountry,100),channel:trim(r.strChannel,150),time:trim(r.strTime,30)})):previous.tv||[],via:'browser'}}catch{return null}}
