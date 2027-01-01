let alertEventId=null,alertLead=60,pushState='unknown';
const ALERT_LEADS=[15,30,60,120,360,1440,2880];
function alertList(){return Array.isArray(prefs.alerts)?prefs.alerts:[]}
function getAlert(id){return alertList().find(a=>a.id===id)}
function leadName(n){return n>=1440?n/1440+' j avant':n>=60?n/60+' h avant':n+' min avant'}
function exactStart(e){return e&&e.date.includes('T')&&(e.alertTimeConfirmed||e.id.startsWith('local-'))&&upcoming(e)&&stamp(e)>Date.now()}
function openAlert(id){alertEventId=id;alertLead=getAlert(id)?.lead||60;openSheet('Alerte événement',alertPanel);checkPush()}
async function checkPush(){
 try{const res=await fetch('/api/push/config',{cache:'no-store'});if(!res.headers.get('content-type')?.includes('application/json'))throw Error();const x=await res.json();pushState=x.ready?'available':'preview';}catch{pushState='preview'}
 if(modalStack.at(-1)?.content===alertPanel)refreshModal();
}
function alertPanel(){
 const e=getEvent(alertEventId);if(!e)return '<div class="empty">Événement indisponible.</div>';
 const a=getAlert(e.id),exact=exactStart(e),noti=typeof Notification!=='undefined'?Notification.permission:'unsupported';
 return '<div class="world-intro"><div class="row wrapline">'+sportBadge(e)+'</div><h3>'+esc(e.title)+'</h3><p class="note">'+esc(longDay(dayOf(e)))+' · '+esc(timeOf(e))+' · heure de Paris</p></div>'+
 (!exact?'<div class="notice">'+ic('info')+'<div>L’horaire est estimé, passé ou à confirmer. Un rappel horaire ne peut pas être déclenché avec fiabilité tant que le début n’est pas confirmé.</div></div>':'')+
 '<label class="world-field section"><span>Me prévenir</span><select aria-label="Délai du rappel" onchange="alertLead=Number(this.value)">'+nativeOptions(ALERT_LEADS.map(n=>[n,leadName(n)]),alertLead)+'</select></label>'+
 '<div class="panel section"><div class="row between"><b>'+ic('bell')+' Notifications push</b><span class="badge '+(pushState==='available'?'good':'warn')+'">'+(pushState==='available'?'Disponible':pushState==='unknown'?'Vérification…':'À activer au lancement')+'</span></div><p class="note">Sur iPhone : ajouter l’application à l’écran d’accueil, puis autoriser les notifications. Le push hors application nécessite l’hébergement et le service d’envoi activés.</p><div class="actions">'+btn('Autoriser les notifications','onclick="enableNotifications()"','bell','full')+'</div><p class="note">Permission : '+esc({granted:'accordée',denied:'refusée',default:'non demandée',unsupported:'non disponible ici'}[noti]||noti)+'</p></div>'+
 '<div class="actions">'+btn(a?'Modifier le rappel':'Enregistrer le rappel','onclick="saveAlert()"','check','primary full')+(a?btn('Supprimer ce rappel','onclick="removeAlert('+arg(e.id)+')"','x','full'):'')+btn('Rappel dans mon calendrier','onclick="prefs.calendarReminder=alertLead;persist();openCalendar('+arg(e.id)+')"','calendar','full')+'</div><p class="note">Dans cet aperçu, le rappel est enregistré et vérifié lorsque l’application est ouverte. Un rappel de calendrier est la solution hors application immédiatement disponible après import.</p>';
}
function saveAlert(){const e=getEvent(alertEventId);if(!e||!upcoming(e)){toast('Cet événement n’est plus à venir.');return}prefs.alerts=[...alertList().filter(a=>a.id!==e.id),{id:e.id,lead:alertLead}];persist();toast('Rappel enregistré'+(exactStart(e)?'':' · horaire à confirmer'));refreshModal();renderMain();checkLocalAlerts()}
function removeAlert(id){prefs.alerts=alertList().filter(a=>a.id!==id);persist();toast('Rappel supprimé');refreshModal();renderMain()}
function alertShortcut(e){return upcoming(e)?'<button class="world-shortcut '+(getAlert(e.id)?'alert-active':'')+'" onclick="openAlert('+arg(e.id)+')">'+ic('bell')+'<span><b>'+(getAlert(e.id)?'Rappel enregistré':'Créer une alerte')+'</b><small>'+(getAlert(e.id)?leadName(getAlert(e.id).lead):'Notification · rappel calendrier')+'</small></span>'+ic('chevron')+'</button>':''}
function openAlerts(){openSheet('Mes alertes',()=>'<div class="notice">'+ic('bell')+'<div>Les rappels sont distincts des favoris. Le calendrier peut prévenir même lorsque l’application est fermée.</div></div><div class="actions">'+btn('Autoriser les notifications','onclick="enableNotifications()"','bell','full')+'</div><div class="section-title">'+alertList().length+' rappels</div>'+ (alertList().map(a=>{const e=getEvent(a.id);return e?'<div class="world-channel"><div class="row between"><b>'+esc(e.title)+'</b><button class="icon-btn" aria-label="Supprimer le rappel" onclick="removeAlert('+arg(a.id)+')">'+ic('x')+'</button></div><p class="note">'+esc(dateShort(e))+' · '+esc(timeOf(e))+' · '+esc(leadName(a.lead))+'</p>'+btn('Modifier','onclick="openAlert('+arg(a.id)+')"','settings')+'</div>':''}).join('')||'<div class="empty">Pas encore d’alerte. Ouvre un événement à venir et choisis « Créer une alerte ».</div>'))}
async function enableNotifications(){
 if(!('Notification' in window)){toast('Notifications indisponibles dans cet aperçu ; utilise le calendrier.');return}
 try{
 const permission=await Notification.requestPermission();
 if(permission!=='granted'){toast('Permission non accordée.');refreshModal();return}
 const res=await fetch('/api/push/config',{cache:'no-store'});if(!res.headers.get('content-type')?.includes('application/json')){toast('Notifications locales autorisées ; push hébergé non activé.');refreshModal();return}
 const config=await res.json();
 if(!config.ready||!navigator.serviceWorker||!('PushManager' in window)){toast('Notifications locales autorisées ; push hébergé non activé.');refreshModal();return}
 const reg=await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready;
 const existing=await reg.pushManager.getSubscription();
 const key=Uint8Array.from(atob(config.publicKey.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(config.publicKey.length/4)*4,'=')),c=>c.charCodeAt(0));
 const sub=existing||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
 const response=await fetch('/api/push/subscription',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(sub)});
 if(!response.ok){toast('Connecte-toi puis crée ton profil pour activer le push.');return}
 pushState='available';toast('Cet appareil est inscrit aux notifications push.');refreshModal();
 }catch{toast('Autorisation ou activation indisponible ; utilise le calendrier.');refreshModal()}
}
function checkLocalAlerts(){const now=Date.now();for(const a of alertList()){
 const e=getEvent(a.id);if(!exactStart(e))continue;const start=stamp(e),key='clinch-alert-'+e.id+'-'+a.lead+'-'+e.date;
 if(now<start-a.lead*60000||now>=start)continue;
 try{if(localStorage.getItem(key))continue;localStorage.setItem(key,'1')}catch{}
 toast('Rappel : '+e.title+' · '+timeOf(e));
 if(typeof Notification!=='undefined'&&Notification.permission==='granted'){
 navigator.serviceWorker?.getRegistration().then(r=>r?r.showNotification('Clinch Companion',{body:e.title+' · '+timeOf(e)+' (Paris)',tag:key}):new Notification('Clinch Companion',{body:e.title+' · '+timeOf(e)+' (Paris)',tag:key})).catch(()=>{});
 }
 }}
