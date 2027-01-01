// Countries and territories (ISO 3166-1), grouped geographically, not by broadcast rights.
const REGIONS={
'Europe':'AD AL AT AX BA BE BG BY CH CY CZ DE DK EE ES FI FO FR GB GG GI GR HR HU IE IM IS IT JE LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SJ SK SM UA VA',
'Afrique':'AO BF BI IO BJ BW CD CF CG CI CM CV DJ DZ EG EH ER ET GA GH GM GN GQ GW KE KM LR LS LY MA MG ML MR MU MW MZ NA NE NG RE RW SC SD SH SL SN SO SS ST SZ TD TG TN TZ UG YT ZA ZM ZW',
'Asie':'AE AF AM AZ BD BH BN BT CN GE HK ID IL IN IQ IR JO JP KG KH KP KR KW KZ LA LB LK MM MN MO MV MY NP OM PH PK PS QA SA SG SY TH TJ TL TM TR TW UZ VN YE',
'Amérique du Nord':'AG AI AW BB BL BM BQ BS BZ CA CR CU CW DM DO GD GL GP GT HN HT JM KN KY LC MF MQ MS MX NI PA PM PR SV SX TC TT US VC VG VI',
'Amérique du Sud':'AR BO BR CL CO EC FK GF GY PE PY SR UY VE',
'Océanie':'AS AU CC CX CK FJ FM GU KI MH MP NC NF NR NU NZ PF PG PN PW SB TK TO TV UM VU WF WS',
'Antarctique':'AQ BV GS HM TF'
};
const COUNTRY_NAMES=new Intl.DisplayNames(['fr'],{type:'region'});
const countryName=c=>c?COUNTRY_NAMES.of(c):'International / non renseigné';
const continentOf=c=>Object.keys(REGIONS).find(k=>REGIONS[k].split(' ').includes(c))||'Non renseigné';
const COUNTRIES=[...new Set(Object.values(REGIONS).flatMap(v=>v.split(' ')))].sort((a,b)=>countryName(a).localeCompare(countryName(b),'fr'));
const ORG_CATALOG=[
['UFC','US','MMA','https://www.ufc.com/events','https://www.ufc.com/watch'],
['PFL','US','MMA','https://pflmma.com/','https://www.pflmma.com/'],
['ARES','FR','MMA','https://aresfighting.com','https://www.twitch.tv/canalplus_sport','CANAL+ ; préliminaires parfois sur Twitch.'],
['Hexagone','FR','MMA','https://hexagonemma.fr/evenements/','https://www.youtube.com/@hexagonemma','RMC Sport ; préliminaires parfois en accès libre.'],
['ONE','SG','MMA|Muay Thai|Kickboxing|Grappling','https://www.onefc.com/events/','https://watch.onefc.com','ONE Friday Fights : télévision et YouTube selon les droits.','https://www.youtube.com/@onechampionship'],
['OKTAGON','CZ','MMA','https://oktagonmma.com/en/','https://oktagon.tv/'],
['KSW','PL','MMA','https://www.kswmma.com/','https://www.kswtv.com/'],
['Cage Warriors','GB','MMA','https://cagewarriors.com/cage-warriors-events/','https://ufcfightpass.com/'],
['LFA','US','MMA','https://www.lfa.com/','https://ufcfightpass.com/'],
['BRAVE CF','BH','MMA','https://www.bravecf.com/','https://www.youtube.com/bravemmaf','Combats et replays ; directs selon territoire.'],
['ACA','RU','MMA','https://www.aca-mma.com/','https://www.aca-mma.com/'],
['RIZIN','JP','MMA','https://rizinff.com/','https://rizin.tv/'],
['Naiza FC','KZ','MMA','https://naiza.tv/','https://www.youtube.com/channel/UCJpYM1roghKA8JfBh9cSaUg','DAZN ou YouTube selon le territoire.'],
['Alash Pride','KZ','MMA','','https://www.youtube.com/@sportplus_qaz','Piste : Sport+ Qazaqstan.'],
['Gamebred FC','US','MMA sans gants','https://www.gamebredfc.com/about-us/','https://www.youtube.com/@GamebredBareknuckleMMA','DAZN / préliminaires TikTok suivant le gala.','https://www.DAZN.com/en-FR/home/16t4cvsu78nw918zynq0dab762/1vlrkkjtogog11d245xh65nmsp'],
['Dirty Boxing Championship (DBX)','US','Dirty Boxing','','https://www.youtube.com/@DirtyBoxingOfficial','Boxe hybride ; directs à vérifier.','https://www.twitch.tv/dirtyboxingofficial'],
['IBA Bare Knuckle','CH','Bare knuckle','https://ibabk.com','https://www.youtube.com/channel/UCaWJxXpqb209iUp3flERc-g','Directs YouTube à vérifier.'],
['BKB','GB','Bare knuckle','https://bkbbareknuckle.com/','https://bkbbareknuckle.com/watch','Ring triangulaire ; droits variables.','https://www.youtube.com/@bkbbareknuckle','https://www.tiktok.com/@bkbbareknuckle'],
['Top Dog FC','RU','Bare knuckle','','https://www.youtube.com/channel/UCAeCwHL4T91FKoYiFXHy0-g','Replays ; certains galas PPV.'],
['Karate Combat','US','Karate','https://karate.com','https://www.youtube.com/channel/UCrx0XRJeIhstGD8H60kLYYA','Directs YouTube à vérifier.'],
['BKFC','US','Bare knuckle','https://www.bkfc.com/events','https://www.bkfc.com/'],
['Streetbeefs','US','MMA|Boxe','','https://www.youtube.com/@streetbeefs_','Combats amateurs, contenus vidéo ; cadre et droits à vérifier.'],
['The Scrapyard','US','MMA|Boxe','','https://www.youtube.com/@TheScrapyard','Amateur ; contenus vidéo, pas de calendrier importé.'],
['King of the Streets','SE','Bare knuckle','','https://www.youtube.com/@KINGOFTHESTREETS','Format hors compétitions sportives habituelles ; contenu et conditions d’accès à vérifier.'],
['Invicta FC','US','MMA','https://invictafc.com/','https://www.youtube.com/@InvictaFC'],
['Combate Global','US','MMA','https://combateglobal.com/',''],
['Fury FC','US','MMA','https://furyfc.tv/','https://ufcfightpass.com/'],
['CFFC','US','MMA','https://cffc.tv/','https://ufcfightpass.com/'],
['Titan FC','US','MMA','https://titanfighting.com/',''],
['CES MMA','US','MMA','https://cesfights.com/',''],
['XFC','US','MMA','https://xfcfight.com/',''],
['Jungle Fight','BR','MMA','https://junglefight.com.br/',''],
['Shooto Brasil','BR','MMA','https://shootobrasil.com.br/',''],
['Lux Fight League','MX','MMA','https://luxfightleague.com/',''],
['Tuff-N-Uff','US','MMA','https://tuffnuff.com/',''],
['Unified MMA','CA','MMA','https://unifiedmma.ca/',''],
['Battlefield Fight League','CA','MMA','https://battlefieldfl.com/',''],
['UAE Warriors','AE','MMA','https://uaewarriors.com/',''],
['EFC','ZA','MMA','https://efcworldwide.com/',''],
['Cage Fury','US','MMA','https://cffc.tv/',''],
['AFC (Australian Fighting Championship)','AU','MMA','',''],
['Eternal MMA','AU','MMA','https://eternalmma.com/',''],
['Road FC','KR','MMA','https://www.roadfc.com/',''],
['DEEP','JP','MMA','https://www.deep2001.com/',''],
['Pancrase','JP','MMA','https://www.pancrase.co.jp/',''],
['Shooto Japan','JP','MMA','https://www.shooto-mma.com/',''],
['Black Combat','KR','MMA','','https://www.youtube.com/@blackcombat'],
['Matrix Fight Night','IN','MMA','https://matrixfightnight.com/',''],
['MMA Series','RU','MMA','',''],
['M-1 Global','RU','MMA','https://m1global.tv/',''],
['Fight Nights Global','RU','MMA','',''],
['Cage Fight Series','AT','MMA','',''],
['FNC','HR','MMA','https://www.fnc.hr/','https://fnc.tv/'],
['FEN','PL','MMA','https://fen-mma.com/',''],
['Babilon MMA','PL','MMA','https://babilonmma.pl/',''],
['Superior Challenge','SE','MMA','https://superiorchallenge.com/',''],
['Fight Club Rush','SE','MMA','https://fightclubrush.com/',''],
['Cage MMA','FI','MMA','https://cagemma.fi/',''],
['MMA Bushido','LT','MMA','https://bushido.lt/',''],
['Levels Fight League','NL','MMA','https://levelsfightleague.com/',''],
['Sprawl & Brawl','DE','MMA','',''],
['We Love MMA','DE','MMA','https://www.welovemma.de/',''],
['GMC','DE','MMA','https://www.german-mma.de/',''],
['100% Fight','FR','MMA','',''],
['MMA GP','FR','MMA','https://mmagp.fr/',''],
['Fight Night One','FR','MMA|Kickboxing','https://fightnightone.fr/',''],
['SFT · FINCA','FR','MMA','https://finca.fr/',''],
['FINCA','FR','Grappling|Jiu-jitsu','https://finca.fr/',''],
['FMMAF','FR','MMA','https://www.fmmaf.fr/calendrier-evenement-mma-france/',''],
['GLORY','NL','Kickboxing','https://glorykickboxing.com/events','https://glorykickboxing.com/watch'],
['K-1','JP','Kickboxing','https://www.k-1.co.jp/',''],
['RISE','JP','Kickboxing','https://rise-rc.com/',''],
['Enfusion','NL','Kickboxing','https://enfusionlive.com/',''],
['SENSHI','BG','Kickboxing','https://senshi.com/',''],
['Rajadamnern World Series','TH','Muay Thai','https://rajadamnern.com/',''],
['Thai Fight','TH','Muay Thai','https://www.thaifight.com/',''],
['MVP','US','Boxe','https://www.mostvaluablepromotions.com/',''],
['Top Rank','US','Boxe','https://www.toprank.com/',''],
['Matchroom','GB','Boxe','https://www.matchroomboxing.com/',''],
['Queensberry','GB','Boxe','https://queensberry.co.uk/',''],
['Golden Boy','US','Boxe','https://www.goldenboypromotions.com/',''],
['Zuffa Boxing','US','Boxe','',''],
['PBC','US','Boxe','https://www.premierboxingchampions.com/',''],
['Boxxer','GB','Boxe','https://www.boxxer.com/',''],
['Misfits Boxing','GB','Boxe','https://misfitsboxing.com/',''],
['IBJJF','US','Jiu-jitsu','https://ibjjf.com/','https://www.flograppling.com/'],
['ADCC','AE','Grappling','https://adcombat.com/',''],
['AIGA','KZ','Grappling','https://aigaglobal.com/',''],
['Polaris','GB','Grappling','https://polarisprograppling.com/',''],
['WNO','US','Grappling','https://www.flograppling.com/',''],
].filter(o=>o[0]!=='Cage Fury').map(([name,country,sports,site,watch,note='',...extra])=>({name,country,sports:sports.split('|'),site,watch,note,extra}));
const TV_GUIDE='https://sport-tv-guide.live/fr/live/mma';
const WORLD_RIGHTS={};
const mvpWorld='https://www.mostvaluablepromotions.com/paul-vs-doumbe-dubai-four-world-title-fights-10-new-bouts/';
const ufcWorld='https://www.ufc.com/news/how-watch-and-stream-ufc';
const oneWorld='https://www.onefc.com/news/how-to-watch-the-inner-circle-43-and-one-friday-fights-183-live-stream-start-times-full-fight-cards/';
const one50World='https://www.onefc.com/how-to-watch/onefightnight50/';
const addRights=(id,codes,name,origin,language,bouquet,access,url,source,segment='Carte principale',regionNote='')=>{
  (WORLD_RIGHTS[id]??=[]).push(...codes.split(' ').filter(Boolean).map(country=>({country,name,origin,language,bouquet,access,url,source,segment,regionNote,confirmed:true})));
};
const M=(codes,name,origin,language,bouquet,access,url,note)=>addRights('mvp',codes,name,origin,language,bouquet,access,url,mvpWorld,'Carte principale',note);
M('US CA GB DE','Prime Video','US','Non précisée','Prime Video','PPV','https://www.primevideo.com/detail/0NKKSBXAFAF1HKEIS05HEIDN7O');
M('FR','Prime Video','US','Français / Anglais','Prime Video','PPV','https://www.primevideo.com/detail/0K3GKXGRK6Y5P4VEB88EK2NNN3?tr=fr');
M('US CA GB FR DE IE BE NO SE DK FI AU NZ JP BR NL','DAZN','GB','Non précisée','DAZN','PPV','https://www.dazn.com/');
M('AD AL AT BA BG CH CY CZ EE ES GR HR HU IS IT LI LT LU LV MC ME MK MT PL PT RO RS SI SK SM VA','DAZN','GB','Non précisée','DAZN','PPV','https://www.dazn.com/','Annonce régionale « reste de l’Europe » ; vérifier disponibilité locale.');
M('NL','KIJK (Talpa)','NL','Non précisée','Talpa','Non précisé','https://www.kijk.nl/');
M('AU','Foxtel Main Event','AU','Non précisée','Foxtel','PPV','https://mainevent.com.au/');
M('AE BH DZ EG IQ JO KW LB LY MA OM PS QA SA SD SY TN YE','STARZPLAY','AE','Non précisée','STARZPLAY','Abonnement','https://starzplay.com/','Annonce régionale MENA ; confirmer la disponibilité dans le territoire.');
const U=(codes,name,origin,language,bouquet,access,url,note)=>addRights('ufc335',codes,name,origin,language,bouquet,access,url,ufcWorld,'Carte principale',note);
U('FR','RMC Sport','FR','Français','RMC Sport','Abonnement','https://www.rmcsport.tv/');
U('CH','RMC Sport','FR','Français','RMC Sport','Abonnement','https://www.rmcsport.tv/','Suisse francophone');
U('DE CH AT','DAZN','GB','Allemand','DAZN','Abonnement','https://www.dazn.com/','Suisse germanophone');
U('DE IT','UFC Fight Pass PPV','US','Non précisée','UFC Fight Pass','PPV','https://ufcfightpass.com/');
U('IT NL ES','HBO Max','US','Non précisée','HBO Max','Abonnement','https://www.hbomax.com/');
U('CZ SK','Nova','CZ','Non précisée','Nova','Non précisé','https://tv.nova.cz/');
U('PL','Polsat Sport','PL','Polonais','Polsat','Abonnement','https://www.polsatsport.pl/');
U('DK NO SE','Viaplay','SE','Non précisée','Viaplay','Abonnement','https://viaplay.com/');
U('HU','NET4+','HU','Hongrois','NET4+','Abonnement','https://net4plus.network4.hu/');
U('CZ HU PL SK CH','UFC Fight Pass','US','Non précisée','UFC Fight Pass','Abonnement','https://ufcfightpass.com/');
const O=(codes,name,origin,language,bouquet,access,url)=>addRights('one183',codes,name,origin,language,bouquet,access,url,oneWorld,'ONE Friday Fights');
O('TH','Channel 7 HD','TH','Thaï','TV locale','Non précisé','https://www.ch7.com/');
O('AU NZ','ESPN','US','Non précisée','ESPN','Non précisé','https://www.espn.com/');
O('JP','U-NEXT','JP','Non précisée','U-NEXT','Non précisé','https://video.unext.jp/');
O('CN','Migu','CN','Non précisée','Migu','Non précisé','https://www.migu.cn/');
O('HK MY SG','beIN Sports','QA','Non précisée','beIN Sports','Non précisé','https://connect-hk.beinsports.com/');
O('PH','One Sports / One Sports+','PH','Non précisée','One Sports','Non précisé','https://onesports.ph/');
O('MN','Premier Sports Network','MN','Non précisée','Premier Sports Network','Non précisé','');
O('ID','Vidio','ID','Non précisée','Vidio','Non précisé','https://www.vidio.com/');
O('VN','HTV Thể Thao','VN','Non précisée','HTV','Non précisé','https://www.htv.com.vn/');
O('KG UZ TM TJ GE AZ AM','TelecomTV','','Non précisée','TelecomTV','Non précisé','');
O('IN','Star Sports Select 2 / JioHotstar','IN','Non précisée','JioHotstar','Non précisé','https://www.hotstar.com/');
O('OM AE QA SA KW IQ YE JO SY BH LB LY PS EG MA','beIN Sports','QA','Non précisée','beIN Sports','Non précisé','https://www.beinsports.com/');
O('IL','One','IL','Non précisée','One','Non précisé','https://www.one.co.il/');
O('RU','Match TV / Match Planeta / Match Boets!','RU','Russe','Match TV','Non précisé','https://matchtv.ru/');
O('RO','Voyo','RO','Non précisée','Voyo','Non précisé','https://voyo.protv.ro/');
O('GB','Sky Sports (site, app, YouTube)','GB','Anglais','Sky Sports','Non précisé','https://www.skysports.com/');
O('US CA','beIN Sports USA','US','Non précisée','beIN Sports','Non précisé','https://www.beinsports.com/en-us/');
O('KR KH MM BR','ONE YouTube / Facebook','SG','Non précisée','YouTube / Facebook','Non précisé','https://www.youtube.com/@onechampionship');
O('BY TR FI EE UA MD DE SE HU IT DK NO MT AL ES AD DZ TN KR KH MM BR','watch.onefc.com','SG','Non précisée','ONE','Non précisé','https://watch.onefc.com/events/one-friday-fights-183');
addRights('one50','US CA','Prime Video','US','Non précisée','Amazon Prime','Abonnement','https://www.primevideo.com/',one50World);
addRights('okt100','CZ','prima+','CZ','Tchèque','prima+ PREMIUM + OKTAGON','Abonnement','https://oktagonprimaplus.cz/','https://oktagonprimaplus.cz/','Carte principale','Diffusion annoncée à 18h ; abonnement 349 CZK/mois annoncé.');
// Preserve the previously sourced domestic records; no rights are extrapolated from one event to another.
const DOMESTIC_META={prime:['US','Non précisée','Prime Video','PPV'],dazn:['GB','Non précisée','DAZN','PPV'],rmc:['FR','Français','RMC Sport','Abonnement'],rmc1:['FR','Français','RMC Sport','Abonnement'],twitch:['FR','Français','Twitch','Gratuit'],oktagon:['CZ','Non précisée','OKTAGON.TV','PPV']};
Object.assign(SOURCES,{mvpWorld:['MVP · guide mondial',mvpWorld],ufcWorld:['UFC · guide international',ufcWorld],oneWorld:['ONE · guide international',oneWorld],one50World:['ONE · diffusion par pays',one50World],bkb63:['BKB · carte officielle','https://bkbbareknuckle.com/schedule/bkb-63-foxwoods/'],bkfcOfficial:['BKFC · calendrier officiel','https://www.bkfc.com/events'],bkfcPD:['BKFC · Palm Desert','https://www.bkfc.com/events/bkfc-fight-night-palm-desert'],cwSchedule:['Cage Warriors · calendrier officiel','https://cagewarriors.com/cage-warriors-events/'],primaOkt:['prima+ · diffusion OKTAGON 100','https://oktagonprimaplus.cz/']});
for(const [id,key] of [['mvp','mvpWorld'],['ufc335','ufcWorld'],['one183','oneWorld'],['one50','one50World'],['okt100','primaOkt']]){const e=events.find(e=>e.id===id);if(e&&!e.source.includes(key))e.source.push(key)}
events.push(
 E('bkb63','BKB 63 · Nelson vs Montgomery','Bare knuckle','BKB','2026-12-19','Mashantucket','Foxwoods Resort Casino',{source:['bkb63'],status:'Résultats à vérifier',fights:[F('Lorawnt-T Nelson','Rowdy Montgomery')]}),
 E('bkfc-pd','BKFC Fight Night · Kurdanov vs Peralta','Bare knuckle','BKFC','2027-02-05','Palm Desert','Acrisure Arena',{source:['bkfcPD'],fights:[F('Evgenii Kurdanov','Robbie Peralta')],note:'Date locale officielle ; horaire de Paris et diffuseur à confirmer.'}),
 ...[['217','Rome','Atlantico','2027-02-27'],['218','Dublin','RDS Arena','2027-03-06'],['220','Manchester','BEC Arena','2027-03-13'],['221','Londres','Lieu à confirmer','2027-03-19']].map(([n,city,venue,date])=>E('cw'+n,'Cage Warriors '+n+' · '+city,'MMA','Cage Warriors',date,city,venue,{source:['cwSchedule'],note:'Calendrier officiel ; carte et diffuseurs à venir.'}))
);

const mvpEvent=events.find(e=>e.id==='mvp');mvpEvent.timeLabel='20h00';mvpEvent.alertTimeConfirmed=true;
const gloryEvent=events.find(e=>e.id==='glory7');gloryEvent.alertTimeConfirmed=true;

WORLD_RIGHTS.okt100.push({country:'GB',name:'DAZN',origin:'',language:'Non précisée',bouquet:'DAZN',access:'Non précisé',url:'https://www.dazn.com/en-GB/home',source:'https://www.wheresthematch.com/events/live-oktagon-mma-on-tv.html',confirmed:false,segment:'Programme TV',regionNote:'Guide britannique : 19h00 heure de Paris annoncée ; vérifier auprès de DAZN.'});
Object.assign(SOURCES,{oneSchedule:['ONE · calendrier officiel','https://www.onefc.com/events/']});
for(const [id,title,date,city,venue,sport] of [
 ['one-samurai7','ONE SAMURAI 7','2027-01-16T08:30:00Z','Tokyo','EBARA WAVE Arena Ota','MMA'],
 ['one185','ONE Friday Fights 185','2027-01-29T11:30:00Z','Bangkok','Lumpinee Stadium','Muay Thai'],
 ['one51','ONE Fight Night 51','2027-01-30T02:00:00Z','Bangkok','Lumpinee Stadium','MMA'],
 ['one186','ONE Friday Fights 186','2027-02-05T11:30:00Z','Bangkok','Lumpinee Stadium','Muay Thai'],
 ['one-samurai8','ONE SAMURAI 8','2027-02-11T08:30:00Z','Yokohama','Yokohama Buntai','MMA'],
 ['one187','ONE Friday Fights 187','2027-02-12T11:30:00Z','Bangkok','Lumpinee Stadium','Muay Thai'],
 ['one188','ONE Friday Fights 188','2027-02-19T11:30:00Z','Bangkok','Lumpinee Stadium','Muay Thai'],
 ['one52','ONE Fight Night 52','2027-02-20T02:00:00Z','Bangkok','Lumpinee Stadium','MMA'],
 ['one189','ONE Friday Fights 189','2027-02-26T11:30:00Z','Bangkok','Lumpinee Stadium','Muay Thai']
])events.push(E(id,title,sport,'ONE',date,city,venue,{source:['oneSchedule'],multiSports:['MMA','Muay Thai','Kickboxing'],note:'Horaire général issu du calendrier officiel. Disciplines exactes, cartes et diffuseurs à confirmer.',alertTimeConfirmed:true}));
const one174=events.find(e=>e.id==='one174');one174.date='2027-03-25';one174.source=['oneSchedule'];
