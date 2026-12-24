/* ---------- données : instantané ou DHIS2 en temps réel ---------- */
const KEYS=['k','id','nm','ep','sx','ag','vil','a','z','pv','dt','src','g','na','co','iv','pr','lb','nc','pec','fin'];
const TE_FIELDS='trackedEntity,attributes[attribute,value],enrollments[enrollment,program,orgUnit,deleted,events[event,programStage,orgUnit,occurredAt,status,deleted,dataValues[dataElement,value]]]';
const STF={GR:'Guéri',NC:'Non cas',DCD:'Décédé',EVD:'Évadé',TRF:'Transféré',Abandon:'Abandon',RMCAR:'Retour à la maison','Référé':'Référé'};
const isoLocal=s=>(s||'').slice(0,16).replace('T',' ');
let LIVE=null,ME_S=null; // {base,d0,ou,labs,src,vad:Set,cases:{},teK:{},nc:{},last,asof}
let BUSY=false,TIMER=null,USERSEL=null,SELINIT=false;

function prog(p){$('#prog').style.width=p==null?'0':Math.max(2,Math.min(100,p))+'%'}
function loadUI(on,tx,p){$('#load').classList.toggle('on',!!on);if(tx!=null)$('#loadtx').textContent=tx;if(p!=null)$('#loadbar').style.width=p+'%'}
function liveTx(state,tx){const l=$('#live');l.className='live '+state;$('#livetx').textContent=tx}

// Report Builder Dashboard : la page reçoit l'adresse du serveur par message
let RB_SERVER=null,RB_FILT=null;
window.addEventListener('message',ev=>{let d=ev.data;if(typeof d==='string'){try{d=JSON.parse(d)}catch(e){return}}
  if(d&&d.type==='report-builder-widget-payload'){const p=d.payload||d.filterProps||d;if(p&&p.dashboardItemFilters)RB_FILT=p.dashboardItemFilters;if(p&&p.server_url)RB_SERVER=String(p.server_url).replace(/\/+$/,'');if(typeof onDhisFilters==='function')setTimeout(onDhisFilters,0)}});
const FRAMED=(()=>{try{return window.self!==window.top}catch(e){return true}})();
async function okBase(b){try{const r=await fetch(b+'/api/system/info',{credentials:'include',headers:{Accept:'application/json'}});return r.ok&&(r.headers.get('content-type')||'').includes('json')}catch(e){return false}}
async function detectBase(){
  if(FRAMED){for(let i=0;i<40&&!RB_SERVER;i++)await new Promise(r=>setTimeout(r,100))}
  if(RB_SERVER)return RB_SERVER;
  let org=null,path='';try{if(/^https?:/.test(location.protocol)){org=location.origin;path=location.pathname}}catch(e){}
  if(!org&&FRAMED){try{org=window.parent.location.origin;path=window.parent.location.pathname}catch(e){}}
  if(!org||!/^https?:/.test(org))return null;
  if(/^https?:/.test(location.protocol)){try{const r=await fetch('manifest.webapp',{cache:'no-store'});if(r.ok){const m=await r.json();const h=m.activities&&m.activities.dhis&&m.activities.dhis.href;if(h&&h!=='*'&&/^https?:/.test(h))return h.replace(/\/+$/,'')}}catch(e){}}
  for(const mk of ['/api/apps/','/dhis-web-','/api/']){const i=path.indexOf(mk);if(i>=0){const b=org+path.slice(0,i);if(await okBase(b))return b}}
  for(const b of [org+'/dhis',org])if(await okBase(b))return b;
  return null}
async function api(path,params,tries=3){
  const q=params?'?'+new URLSearchParams(params).toString():'';
  for(let i=0;i<tries;i++){
    try{const r=await fetch(LIVE.base+'/api/'+path+q,{credentials:'include',headers:{Accept:'application/json'}});
      if(r.status===401)throw new Error('Session DHIS2 expirée (401). Reconnectez-vous à DHIS2.');
      if(r.status===403){const e=new Error('Accès refusé par DHIS2 (403) sur '+path+'.');e.forbidden=1;throw e}
      if(!r.ok)throw new Error('HTTP '+r.status);const ct=r.headers.get('content-type')||'';if(!ct.includes('json'))throw new Error('Réponse non JSON (session expirée ?)');return await r.json()}
    catch(e){if(i===tries-1||e.forbidden||/Session/.test(e.message))throw e;await new Promise(r=>setTimeout(r,1500*(i+1)))}}}
async function pool(items,n,fn){let i=0;const run=async()=>{while(i<items.length){const k=i++;await fn(items[k],k)}};await Promise.all(Array.from({length:Math.min(n,items.length)},run))}
const chunk=(a,n)=>{const o=[];for(let i=0;i<a.length;i+=n)o.push(a.slice(i,i+n));return o};

/* --- conversion d'une entité DHIS2 en alertes (une par inscription) --- */
const dvOf=e=>{const o={};(e.dataValues||[]).forEach(x=>o[x.dataElement]=x.value);return o};
const eff=e=>!e.deleted&&e.occurredAt&&['ACTIVE','COMPLETED','VISITED'].includes(e.status)&&(e.dataValues||[]).some(d=>String(d.value||'').trim());
function village(v){v=String(v||'').trim().replace(/\s+/g,' ');if(!v||['-','.','0','NA','N/A'].includes(v))return '';return v.toLowerCase().replace(/(^|[^\p{L}])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase())}
function lvAt(ouId,l){const o=LIVE.ou[ouId];if(!o)return null;const p=o.path.split('/');return p[l]||null}
function teToCases(t){
  const at={};(t.attributes||[]).forEach(a=>at[a.attribute]=a.value);const out=[];
  (t.enrollments||[]).filter(en=>en.program==='wDFB7FFlYQM'&&!en.deleted).forEach(en=>{
    const z=lvAt(en.orgUnit,3);if(!z)return;const a=lvAt(en.orgUnit,4)||z;const pv=lvAt(en.orgUnit,2);
    const evs=(en.events||[]).filter(e=>!e.deleted);const S_=st=>evs.filter(e=>e.programStage===st);
    let co='',na='';S_('njs9IDEFVtC').forEach(e=>{const v=dvOf(e);if(v.KhsBtTYkFZd)co=v.KhsBtTYkFZd;if(v.kdOYmDgoyAA)na={Cas:'V',DCD:'D'}[v.kdOYmDgoyAA]||''});
    const inv=S_('fqrtWpCo7za').filter(eff).map(e=>e.occurredAt.slice(0,10)).sort();
    const pr=S_('GO2aLxqhDIS').filter(eff).map(e=>{const v=dvOf(e);return [(v.CxQAC5LkMtn||e.occurredAt).slice(0,10),v.lj0Zv0vbUN5||'',v.USnTDONKNN8||'',(v.hRDXEdSBqNF||'').trim(),v.nniQIfMGBDC||'']});
    const lb=S_('r7nrCHTBI5P').filter(eff).map(e=>{const v=dvOf(e);let lab=v.q0Ikw4jEbmP||'';if(lab==='AUT'&&v.yiYkTcTRZ2M)lab='AUT:'+v.yiYkTcTRZ2M.trim();
      return [e.event,(v.BTMKxJvLTer||e.occurredAt).slice(0,10),lab,(v.hRDXEdSBqNF||'').trim(),v.lj0Zv0vbUN5||'',v.j6xabrRDJuo||'',v.rtfha5Df5a8||'',v.nniQIfMGBDC||'',v.USnTDONKNN8||'']});
    let pec=null;const pe=S_('rMvKKqab4bW').filter(e=>dvOf(e).KGsTJ4jV7Fb);
    if(pe.length){const e=pe.sort((x,y)=>dvOf(x).KGsTJ4jV7Fb.localeCompare(dvOf(y).KGsTJ4jV7Fb)).pop();const v=dvOf(e);
      let cte=(LIVE.ou[e.orgUnit]&&LIVE.ou[e.orgUnit].name)||e.orgUnit;cte=cte.replace(/^[a-z]{2} /,'').replace(' Aire de Santé','');
      pec=[cte,v.KGsTJ4jV7Fb.slice(0,10),STF[v.WKZu0kp6wWu]||v.WKZu0kp6wWu||(v.Xy5J5MGpaZ7?'Sorti':'Au lit'),(v.Xy5J5MGpaZ7||'').slice(0,10)]}
    let fin=null;S_('kOyiPgabAuY').forEach(e=>{const v=dvOf(e);if(v.Za0cx3pmcWW)fin=[(v.x1aazi4fgKO||v.wIY8Kv2oWec||e.occurredAt||'').slice(0,10),{V:'Vivant',D:'Décédé'}[v.Za0cx3pmcWW]||v.Za0cx3pmcWW]});
    const aid=(at.otfO0yxrBj5||'').trim();
    out.push({k:en.enrollment,te:t.trackedEntity,id:aid||t.trackedEntity,nm:at.GK0zoBqrpAx||'',ep:at.tBvV2SfZxOf||'',sx:at.a4OXn5u2eJy||'',ag:at.ANjgCylgyBb||'',
      vil:village(at.WjYvI3l1i1r),a,z,pv,dt:isoLocal(at.brwGQexOEy6),src:at.B13G7Ir7bJU||'',aid:aid.toLowerCase(),na,co,iv:inv[0]||'',pr,lb,pec,fin})});
  return out}
// unités absentes de LIVE.ou (ex. niveau 5 quand on charge toute la RDC) : on les récupère puis on retraite l'entité
let PEND=[],MISS=new Set();
function missingOU(t){let m=false;(t.enrollments||[]).forEach(en=>{if(en.program!=='wDFB7FFlYQM'||en.deleted)return;
  [en.orgUnit,...(en.events||[]).filter(e=>e.programStage==='rMvKKqab4bW').map(e=>e.orgUnit)].forEach(o=>{if(o&&!LIVE.ou[o]){MISS.add(o);m=true}})});return m}
async function fixMissing(){if(!MISS.size)return;const ids=[...MISS];MISS=new Set();
  await pool(chunk(ids,100),3,async ch=>{const r=await api('organisationUnits.json',{filter:'id:in:['+ch.join(',')+']',fields:'id,name,level,path',paging:'false'});
    (r.organisationUnits||[]).forEach(o=>LIVE.ou[o.id]={name:o.name,level:o.level,path:o.path})});
  const pe=PEND;PEND=[];pe.forEach(t=>putTE(t,true))}
function putTE(t,again){if(!again&&missingOU(t))PEND.push(t);const old=LIVE.teK[t.trackedEntity]||[];old.forEach(k=>delete LIVE.cases[k]);
  const cs=teToCases(t).filter(c=>c.dt&&c.dt.slice(0,10)>=LIVE.d0);cs.forEach(c=>LIVE.cases[c.k]=c);
  if(cs.length)LIVE.teK[t.trackedEntity]=cs.map(c=>c.k);else delete LIVE.teK[t.trackedEntity]}
function dropTE(te){(LIVE.teK[te]||[]).forEach(k=>delete LIVE.cases[k]);delete LIVE.teK[te]}

/* --- requêtes --- */
const baseTE=sc=>({program:'wDFB7FFlYQM',orgUnit:sc,orgUnitMode:'DESCENDANTS'});
const SCOPE=()=>LIVE.scope||[ITURI];
/* périmètre DHIS2 de l'utilisateur : on n'interroge que les unités qu'il a le droit de rechercher */
const NOACC="Votre compte DHIS2 n'a pas accès aux données de cette unité d'organisation. Choisissez une unité de votre zone dans le filtre « Unité d'organisation » du tableau de bord.";
const pathOf=sc=>sc===ROOT?'/'+ROOT:'/'+ROOT+'/'+sc;
function effUnits(sc){const P=LIVE.sPaths||ME_S;if(!P||!P.length)return [sc];const sp=pathOf(sc);
  if(P.some(p=>sp===p||sp.startsWith(p+'/')))return [sc];
  return P.filter(p=>p.startsWith(sp+'/')).map(p=>p.split('/').pop())}
const QU=()=>[...new Set(SCOPE().flatMap(effUnits))];
async function soft(f,what){try{await f()}catch(e){if(!e.forbidden)throw e;(LIVE.noacc=LIVE.noacc||new Set()).add(what);console.warn('Accès refusé ('+what+') : données ignorées',e.message)}}
async function serverNow(){const i=await api('system/info');return i.serverDate}
async function fetchMeta(){
  LIVE.ou={};for(const sc of SCOPE()){const ou=await api('organisationUnits.json',{filter:sc===ROOT?'level:le:4':'path:like:'+sc,fields:'id,name,level,path',paging:'false'});
    ou.organisationUnits.forEach(o=>LIVE.ou[o.id]={name:o.name,level:o.level,path:o.path})}
  try{const l=await api('dataElements/q0Ikw4jEbmP',{fields:'optionSet[options[code,name]]'});LIVE.labs={};l.optionSet.options.forEach(o=>LIVE.labs[o.code]=o.name)}catch(e){LIVE.labs=LIVE.labs||{}}
  try{const s=await api('trackedEntityAttributes/B13G7Ir7bJU',{fields:'optionSet[options[code,name]]'});LIVE.src={};s.optionSet.options.forEach(o=>LIVE.src[o.code]=o.name)}catch(e){LIVE.src=LIVE.src||{}}}
async function fetchVAD(since){
  /* droit de lecture des données du programme VAD ? sinon, signalé à l'utilisateur */
  if(LIVE.vadRead===undefined){try{const pr=await api('programs/bPjiA2vJKeW',{fields:'access[data[read]]'});LIVE.vadRead=!(pr&&pr.access&&pr.access.data&&pr.access.data.read===false)}catch(e){LIVE.vadRead=!e.forbidden}}
  if(!LIVE.vadRead){const e=new Error('Pas d’accès aux données du programme VAD');e.forbidden=1;throw e}
  /* rechargement complet à l'ouverture puis toutes les 30 min (les autres fois : seulement les modifications) */
  const full=!since||!LIVE.vadAt||Date.now()-LIVE.vadAt>30*60000;if(full)since=null;const set=full?new Set():LIVE.vad;
  for(const sc of QU()){
  const prm={program:'bPjiA2vJKeW',programStage:'luCNgRz0vFa',orgUnit:sc,orgUnitMode:'DESCENDANTS',pageSize:2000,fields:'event,deleted,dataValues[dataElement,value]',order:'event:asc'};
  if(since)prm.updatedAfter=since;else{const d=new Date(LIVE.d0+'T00:00');d.setDate(d.getDate()-7);prm.occurredAfter=d.toISOString().slice(0,10)}
  for(let p=1;;p++){const r=await api('tracker/events',Object.assign({page:p},prm));const ev=r.events||r.instances||[];
    ev.forEach(e=>{if(e.deleted)return;const a=String(dvOf(e).kXpU2Wq9l73||'').trim().toLowerCase();if(a)set.add(a)});
    if(ev.length<prm.pageSize)break}}
  if(full){LIVE.vad=set;LIVE.vadAt=Date.now()}if(LIVE.noacc)LIVE.noacc.delete('visites à domicile')}
async function fetchContacts(){
  const pos=Object.values(LIVE.cases).filter(c=>c.lb.some(l=>l[5]==='POS'));const bykey={};const keys=new Set();
  pos.forEach(c=>[c.ep,c.id].forEach(k=>{if(k&&!/[;,]/.test(k)){keys.add(k.trim());const lk=k.trim().toLowerCase();if(!bykey[lk])bykey[lk]=c.te}}));
  const link={};const add=(a,b)=>{(link[a]=link[a]||new Set()).add(b)};
  await pool(chunk([...keys],60),3,async ks=>{const r=await api('tracker/trackedEntities',{program:'wyLS271t8Id',orgUnitMode:'ACCESSIBLE',filter:'tBvV2SfZxOf:in:'+ks.join(';'),pageSize:10000,fields:'trackedEntity,attributes[attribute,value],enrollments[program,deleted]'});
    (r.trackedEntities||r.instances||[]).forEach(t=>{if(!(t.enrollments||[]).some(e=>e.program==='wyLS271t8Id'&&!e.deleted))return;const at={};(t.attributes||[]).forEach(a=>at[a.attribute]=a.value);
      const k=String(at.tBvV2SfZxOf||'').trim().toLowerCase();if(bykey[k])add(bykey[k],t.trackedEntity)})});
  const tes=[...new Set(pos.map(c=>c.te))];
  await pool(chunk(tes,80),3,async ids=>{const r=await api('tracker/trackedEntities',{trackedEntities:ids.join(','),program:'wDFB7FFlYQM',orgUnitMode:'ACCESSIBLE',pageSize:200,fields:'trackedEntity,relationships[relationshipType,from[trackedEntity[trackedEntity]],to[trackedEntity[trackedEntity]]]'});
    (r.trackedEntities||r.instances||[]).forEach(t=>(t.relationships||[]).forEach(x=>{if(x.relationshipType!=='G5QMbTukupp')return;const a=x.from&&x.from.trackedEntity&&x.from.trackedEntity.trackedEntity,b=x.to&&x.to.trackedEntity&&x.to.trackedEntity.trackedEntity;add(t.trackedEntity,a===t.trackedEntity?b:a)}))});
  LIVE.nc={};Object.entries(link).forEach(([k,v])=>LIVE.nc[k]=v.size)}

async function fullLoad(gapLt){
  const t0=await serverNow();
  if(!gapLt){loadUI(1,'Unités d’organisation et listes de choix…',3);LIVE.cases={};LIVE.teK={};LIVE.vad=new Set();await fetchMeta()}
  const sco=QU();if(!sco.length)throw new Error(NOACC);for(let si=0;si<sco.length;si++){
  const prm=Object.assign(baseTE(sco[si]),{filter:'brwGQexOEy6:ge:'+LIVE.d0+(gapLt?':lt:'+gapLt:''),pageSize:250,order:'trackedEntity:asc',fields:TE_FIELDS});
  const first=await api('tracker/trackedEntities',Object.assign({page:1,totalPages:'true'},prm));
  const pc=(first.pager&&first.pager.pageCount)||first.pageCount||1,tot=(first.pager&&first.pager.total)||first.total||0;
  (first.trackedEntities||first.instances||[]).forEach(t=>putTE(t));let done=1;const pn=sco.length>1?` — ${cleanName((LIVE.ou[sco[si]]||{}).name||'')} (${si+1}/${sco.length})`:'';
  const step=()=>loadUI(1,`Alertes${pn} : page ${done} / ${pc} (${fmt(tot)} entités)`,5+Math.round(80*(si+done/pc)/sco.length));step();
  await pool(Array.from({length:pc-1},(_,i)=>i+2),4,async p=>{const r=await api('tracker/trackedEntities',Object.assign({page:p},prm));(r.trackedEntities||r.instances||[]).forEach(t=>putTE(t));done++;step()})}
  await fixMissing();loadUI(1,'Visites à domicile…',88);await soft(()=>fetchVAD(null),'visites à domicile');
  loadUI(1,'Contacts des cas confirmés…',94);await soft(fetchContacts,'contacts');
  if(!gapLt){LIVE.last=t0;LIVE.asof=isoLocal(t0)}}

async function incLoad(){
  const t0=await serverNow();const since=LIVE.last;const ids=new Set();prog(10);
  const listIds=async(path,prm,key)=>{for(let p=1;;p++){const r=await api(path,Object.assign({page:p,pageSize:1000},prm));const it=r[key]||r.instances||[];it.forEach(x=>x.trackedEntity&&ids.add(x.trackedEntity));if(it.length<1000)break}};
  for(const sc of QU()){await listIds('tracker/trackedEntities',Object.assign(baseTE(sc),{updatedAfter:since,fields:'trackedEntity'}),'trackedEntities');prog(25);
  await listIds('tracker/events',{program:'wDFB7FFlYQM',orgUnit:sc,orgUnitMode:'DESCENDANTS',updatedAfter:since,fields:'trackedEntity'},'events');prog(40)}
  const list=[...ids];
  await pool(chunk(list,100),3,async ch=>{const r=await api('tracker/trackedEntities',{program:'wDFB7FFlYQM',orgUnitMode:'ACCESSIBLE',trackedEntities:ch.join(','),pageSize:200,fields:TE_FIELDS});
    const got=new Set();(r.trackedEntities||r.instances||[]).forEach(t=>{got.add(t.trackedEntity);putTE(t)});ch.forEach(id=>{if(!got.has(id))dropTE(id)})});prog(70);
  await fixMissing();await soft(()=>fetchVAD(since),'visites à domicile');prog(80);
  await soft(fetchContacts,'contacts');prog(95);
  LIVE.last=t0;LIVE.asof=isoLocal(t0);return list.length}

function cleanName(n){n=n.replace(/^[a-z]{2} /,'');[' Zone de Santé',' Zone de santé',' Aire de Santé',' Aire de santé',' Province'].forEach(x=>n=n.split(x).join(''));return n.trim()}
function liveDATA(){
  const ou={[ROOT]:['RD Congo',1,null]};
  Object.entries(LIVE.ou).forEach(([id,o])=>{if(o.level>=2&&o.level<=4){const pp=o.path.split('/');ou[id]=[cleanName(o.name),o.level,pp[pp.length-2]]}});
  const labs=Object.assign({},LIVE.labs);const rows=[];
  Object.values(LIVE.cases).forEach(c0=>{const c=Object.assign({},c0);
    if(c.a===c.z){const vid=c.z+'_zs';ou[vid]=['(Saisi au niveau ZS)',4,c.z];c.a=vid}
    c.g=c.aid&&LIVE.vad.has(c.aid)?1:0;c.nc=c.lb.some(l=>l[5]==='POS')?(LIVE.nc[c.te]||0):0;
    c.lb.forEach(l=>{if(l[2].startsWith('AUT:'))labs[l[2]]='Autres ('+l[2].slice(4)+')'});
    rows.push(KEYS.map(k=>c[k]))});
  return {root:ROOT,prov:PROV,ou,labs,src:LIVE.src,asof:LIVE.asof,d0:LIVE.d0,d1:LIVE.asof.slice(0,10),keys:KEYS,cases:rows}}

/* --- cache local (IndexedDB) pour ouvrir vite --- */
const IDB={db:null,
  open(){return new Promise(res=>{try{const r=indexedDB.open('mve-flux',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{IDB.db=r.result;res(true)};r.onerror=()=>res(false)}catch(e){res(false)}})},
  get(k){return new Promise(res=>{if(!IDB.db)return res(null);const q=IDB.db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)})},
  put(k,v){return new Promise(res=>{if(!IDB.db)return res(false);const tx=IDB.db.transaction('kv','readwrite');tx.objectStore('kv').put(v,k);tx.oncomplete=()=>res(true);tx.onerror=()=>res(false)})}};
const cacheKey=()=>'live2|'+LIVE.base+'|'+SCOPE().join(',');
function saveCache(){return IDB.put(cacheKey(),{v:2,scope:SCOPE(),d0:LIVE.d0,ou:LIVE.ou,labs:LIVE.labs,src:LIVE.src,vad:[...LIVE.vad],cases:LIVE.cases,teK:LIVE.teK,nc:LIVE.nc,last:LIVE.last,asof:LIVE.asof})}

/* --- validations « rendus » partagées dans le dataStore DHIS2 --- */
const DSNS='mve-flux-alertes',DSKEY='rendus';let DS={ok:null,exists:false,timer:null};
async function dsGet(){const r=await fetch(LIVE.base+'/api/dataStore/'+DSNS+'/'+DSKEY,{credentials:'include',headers:{Accept:'application/json'}});
  if(r.status===404){DS.exists=false;return {}}if(!r.ok)throw new Error(r.status);DS.exists=true;return await r.json()}
function dsMerge(rem){let ch=0;Object.entries(rem||{}).forEach(([k,v])=>{if(PENDING.has(k))return;if(!REND[k]||(v.at||'')>(REND[k].at||'')){REND[k]=v;ch++}});if(ch)try{localStorage.setItem(SKEY,JSON.stringify(REND))}catch(e){}return ch}
/* validations du rendu des résultats : système existant (dataStore mve-rendus/validations), lecture seule */
async function valLoad(){if(!LIVE)return;try{const r=await fetch(LIVE.base+'/api/dataStore/mve-rendus/validations',{credentials:'include',headers:{Accept:'application/json'}});
  if(r.status===404){RVAL={};RVAL_OK=true;return}if(!r.ok)throw new Error(r.status);const o=await r.json();const m={};Object.entries(o||{}).forEach(([k,v])=>{if(v&&v.valide!==false)m[String(k).trim().toUpperCase()]=v});RVAL=m;RVAL_OK=true}
  catch(e){RVAL_OK=false;console.warn('validations rendu indisponibles',e)}}
async function dsSync(){await valLoad();if(!LIVE||DS.ok===false)return 0;
  try{const rem=await dsGet();const ch=dsMerge(rem);
    if(PENDING.size){const out=Object.assign({},rem);PENDING.forEach(k=>{if(REND[k]&&(!out[k]||(REND[k].at||'')>=(out[k].at||'')))out[k]=REND[k]});
      const r=await fetch(LIVE.base+'/api/dataStore/'+DSNS+'/'+DSKEY,{method:DS.exists?'PUT':'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify(out)});
      if(!r.ok)throw new Error(r.status);DS.exists=true;PENDING.clear()}
    DS.ok=true;return ch}catch(e){DS.ok=false;console.warn('dataStore indisponible',e);return 0}}
function dsSchedule(){if(!LIVE)return;clearTimeout(DS.timer);DS.timer=setTimeout(dsSync,800)}

/* --- affichage après chargement --- */
function accWarn(){let w=document.getElementById('accwarn');const no=LIVE&&LIVE.noacc&&LIVE.noacc.size?[...LIVE.noacc]:[];
  if(!no.length){if(w)w.remove();return}
  if(!w){w=document.createElement('div');w.id='accwarn';const t=document.querySelector('.tabs');t.parentNode.insertBefore(w,t)}
  w.innerHTML='<b>Données incomplètes :</b> votre compte DHIS2 n’a pas le droit de lire les données '+no.map(x=>'des '+x).join(' et ')+'. '+(no.includes('visites à domicile')?'Les alertes ne peuvent pas être classées « Visite à domicile » (elles apparaissent dans « Autres sources »). ':'')+'Demandez à l’administrateur DHIS2 de vous donner l’accès en lecture au programme concerné.'}
function applyData(D){
  const wasEnd=!S.d1||S.d1===DATA.d1,wasStart=!S.d0||S.d0===DATA.d0;
  if(USERSEL&&!SELINIT){S.sel=USERSEL.slice();SELINIT=true;var openSel=true}
  loadData(D);
  if(typeof openSel!=='undefined')S.sel.forEach(id=>{ancIds(id).forEach(p=>S.open[p]=1)});
  if(wasStart||S.d0<D.d0)S.d0=D.d0;if(wasEnd||S.d1>D.d1)S.d1=D.d1;
  if(DF){S.pr=PR.ranges;S.d0=PR.d0<D.d0?D.d0:PR.d0;S.d1=PR.d1>D.d1?D.d1:PR.d1;if(S.d1<S.d0)S.d1=S.d0}
  if(DF){window.PRL=PR.label;const ouN=((RB_FILT&&RB_FILT.ou)||[]).map(o=>o.name||o.displayName||o.id).join(', ');
    $('#dfinfo').innerHTML=`<b>${esc(PR.label)}</b><br>Unité d'organisation : <b>${esc(ouN||'ZS Bunia (par défaut)')}</b><br><span class="muted">Pour changer la période ou l'unité d'organisation, utilisez les filtres du tableau de bord DHIS2 (« Ajouter un filtre » › Période / Unité d'organisation).</span>`}
  d0.min=d1.min=D.d0;d0.max=d1.max=D.d1;d0.value=S.d0;d1.value=S.d1;
  const LOC=LIVE&&/\/\/(localhost|127\.0\.0\.1)[:/]/.test(LIVE.base);const src=LIVE?(LOC?'DHIS2 ezd.snisrdc.com · en direct (version locale)':`DHIS2 ${LIVE.base.replace(/^https?:\/\//,'')} · en direct`):'DHIS2 ezd.snisrdc.com · instantané';
  $('#hbsub').textContent=`Source : ${src} · données au ${fdt(ASOF)} · alertes notifiées du ${fd(D.d0)} au ${fd(D.d1)}`;
  $('#foot').innerHTML=`Données DHIS2 (programme Notification MVE, visites à domicile, laboratoire, prise en charge, suivi des contacts) ${LIVE?'lues en direct':'extraites'} le ${fdt(ASOF)}. ${fmt(CASES.length)} alertes. `+(LIVE?(DS.ok?(LOC?'Les validations « résultats rendus » sont enregistrées sur ce poste (fichier validations_rendus.json). ':'Les validations « résultats rendus » sont partagées entre utilisateurs (dataStore DHIS2). '):'Les validations « résultats rendus » sont gardées dans ce navigateur. '):'')+'Données nominatives : à partager uniquement avec les personnes autorisées.';
  renderTree();render();accWarn()}
async function refresh(){
  if(!LIVE||BUSY)return;BUSY=true;liveTx('busy','Mise à jour…');
  try{const n=await incLoad();await dsSync();SOFT=true;try{applyData(liveDATA())}finally{SOFT=false}saveCache();
    liveTx('on','En direct · '+LIVE.asof.slice(11,16)+(n?` · ${n} modif.`:''))}
  catch(e){liveTx('err','Erreur : '+e.message);console.error(e)}
  finally{BUSY=false;prog(null);plan()}}
function plan(){clearTimeout(TIMER);const m=+($('#lvint').value||0);if(LIVE&&m)TIMER=setTimeout(refresh,m*60000)}
$('#lvint').value=localStorage.getItem('mve_int')||'5';
$('#lvint').onchange=()=>{localStorage.setItem('mve_int',$('#lvint').value);plan()};
$('#lvref').onclick=()=>{clearTimeout(TIMER);refresh()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&LIVE&&!BUSY&&LIVE.last){const m=+($('#lvint').value||0);if(m)refresh()}});
const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);const p=x=>String(x).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())};
const DEFZS='GPi6i83o7l6'; // ZS Bunia : sélection par défaut
/* --- filtres du tableau de bord DHIS2 (Période, Unité d'organisation) --- */
const DF=FRAMED; // dans le tableau de bord : les filtres viennent de DHIS2
const pz=x=>String(x).padStart(2,'0'),dI=d=>d.getFullYear()+'-'+pz(d.getMonth()+1)+'-'+pz(d.getDate());
const dA=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const dS=(s,n)=>dI(dA(new Date(s+'T00:00'),n));
const isoWk=(y,w)=>{const j=new Date(y,0,4);const m=dA(j,-((j.getDay()+6)%7));return dA(m,(w-1)*7)};
function periodRange(id){
  const T=new Date();T.setHours(0,0,0,0);const Y=T.getFullYear(),M=T.getMonth();let m;
  const rg=(a,b)=>[dI(a),dI(b)],mon=(y,mm,n)=>rg(new Date(y,mm,1),new Date(y,mm+n,0));
  const wk0=dA(T,-((T.getDay()+6)%7)),q0=Math.floor(M/3)*3,s0=M<6?0:6,b0=M-M%2;
  const fx={TODAY:rg(T,T),YESTERDAY:rg(dA(T,-1),dA(T,-1)),THIS_WEEK:rg(wk0,dA(wk0,6)),LAST_WEEK:rg(dA(wk0,-7),dA(wk0,-1)),
    THIS_MONTH:mon(Y,M,1),LAST_MONTH:mon(Y,M-1,1),THIS_BIMONTH:mon(Y,b0,2),LAST_BIMONTH:mon(Y,b0-2,2),THIS_QUARTER:mon(Y,q0,3),LAST_QUARTER:mon(Y,q0-3,3),
    THIS_SIX_MONTH:mon(Y,s0,6),LAST_SIX_MONTH:mon(Y,s0-6,6),LAST_2_SIXMONTHS:mon(Y,s0-12,12),LAST_4_QUARTERS:mon(Y,q0-12,12),QUARTERS_THIS_YEAR:mon(Y,0,12),
    MONTHS_THIS_YEAR:mon(Y,0,12),WEEKS_THIS_YEAR:rg(isoWk(Y,1),dA(wk0,-1)),BIMONTHS_THIS_YEAR:mon(Y,0,12),THIS_YEAR:mon(Y,0,12),LAST_YEAR:mon(Y-1,0,12),
    THIS_FINANCIAL_YEAR:mon(Y,0,12),LAST_FINANCIAL_YEAR:mon(Y-1,0,12),MONTHS_LAST_YEAR:mon(Y-1,0,12),QUARTERS_LAST_YEAR:mon(Y-1,0,12)};
  if(fx[id])return fx[id];
  if(m=/^LAST_(\d+)_DAYS$/.exec(id))return rg(dA(T,-m[1]),dA(T,-1));
  if(m=/^LAST_(\d+)_WEEKS$/.exec(id))return rg(dA(wk0,-7*m[1]),dA(wk0,-1));
  if(m=/^LAST_(\d+)_BIWEEKS$/.exec(id))return rg(dA(wk0,-14*m[1]),dA(wk0,-1));
  if(m=/^(THIS|LAST)_BIWEEK$/.exec(id))return m[1]==='THIS'?rg(dA(wk0,-7),dA(wk0,6)):rg(dA(wk0,-21),dA(wk0,-8));
  if(m=/^LAST_(\d+)_MONTHS$/.exec(id))return mon(Y,M-m[1],+m[1]);
  if(m=/^LAST_(\d+)_YEARS$/.exec(id))return mon(Y-m[1],0,12*m[1]);
  if(m=/^(\d{4})(\d{2})(\d{2})$/.exec(id)){const d=new Date(+m[1],m[2]-1,+m[3]);return rg(d,d)}
  if(m=/^(\d{4})(?:Wed|Thu|Sat|Sun)?W(\d{1,2})$/.exec(id)){const a=isoWk(+m[1],+m[2]);return rg(a,dA(a,6))}
  if(m=/^(\d{4})BiW(\d{1,2})$/.exec(id)){const a=isoWk(+m[1],2*m[2]-1);return rg(a,dA(a,13))}
  if(m=/^(\d{4})(\d{2})$/.exec(id))return mon(+m[1],m[2]-1,1);
  if(m=/^(\d{4})(\d{2})B$/.exec(id))return mon(+m[1],2*(m[2]-1),2);
  if(m=/^(\d{4})Q([1-4])$/.exec(id))return mon(+m[1],3*(m[2]-1),3);
  if(m=/^(\d{4})S([12])$/.exec(id))return mon(+m[1],6*(m[2]-1),6);
  if(m=/^(\d{4})(?:April|July|Oct|Nov)?S?$/.exec(id))return mon(+m[1],0,12);
  return null}
let PR={ranges:null,d0:null,d1:null,label:''};
function readDhisPeriod(){
  const pe=(RB_FILT&&RB_FILT.pe)||[];const rs=[],nms=[];
  pe.forEach(p=>{const r=periodRange(p&&p.id);if(r){rs.push(r);nms.push(p.name||p.id)}});
  if(!rs.length){rs.push([ago(1),ago(0)]);PR.label='Par défaut : J-1 et aujourd\'hui'}else PR.label='Période DHIS2 : '+nms.join(', ');
  PR.ranges=rs;PR.d0=rs.map(r=>r[0]).sort()[0];PR.d1=rs.map(r=>r[1]).sort().pop()}
let FKEY=null,STARTED=false,FORCE_OU=null;
function needScope(id){return !!(LIVE&&LIVE.scope&&id===ROOT&&LIVE.scope[0]!==ROOT)}
function defScope(){ // sans filtre : ZS Bunia, ou la zone de l'utilisateur s'il n'a pas accès à Bunia
  const P=LIVE.sPaths||ME_S||[],bun='/'+ROOT+'/'+ITURI+'/'+DEFZS;
  if(!P.length||P.some(p=>bun===p||bun.startsWith(p+'/')))return {scope:[ITURI],sel:[DEFZS],prov:ITURI};
  const pv=new Set(),sel=new Set();P.forEach(pa=>{const pp=pa.split('/'),lv=pp.length-1;if(lv<2)return;pv.add(pp[2]);sel.add(lv===2?pp[2]:lv===3?pp[3]:pp[4])});
  const sc=[...pv].sort();return {scope:sc,sel:[...sel],prov:sc.length===1?sc[0]:ROOT}}
async function resolveScope(){ // filtre Unité d'organisation → provinces à charger + sélection
  const items=FORCE_OU||(DF&&RB_FILT&&RB_FILT.ou)||[];const paths=[];
  for(const o of items){const id=o&&o.id;if(!id||/^(LEVEL|OU_GROUP)-/.test(id))continue;
    if(/^USER_ORGUNIT/.test(id)){(LIVE.mePaths||[]).forEach(x=>paths.push(x));continue}
    let pa=o.path||(LIVE.ou[id]&&LIVE.ou[id].path);if(!pa){try{pa=(await api('organisationUnits/'+id,{fields:'path'})).path}catch(e){}}
    if(pa)paths.push(pa)}
  if(!paths.length)return defScope();
  let all=false;const provs=new Set(),sel=new Set();
  paths.forEach(pa=>{const pp=pa.split('/');const lv=pp.length-1;
    if(lv<=1){all=true;sel.add(ROOT);return}provs.add(pp[2]);sel.add(lv===2?pp[2]:lv===3?pp[3]:pp[4])});
  if(all)return {scope:[ROOT],sel:[ROOT],prov:ROOT};
  const sc=[...provs].sort();return {scope:sc,sel:[...sel],prov:sc.length===1?sc[0]:ROOT}}
async function loadScope(){
  const r=await resolveScope();if(DF)readDhisPeriod();const need=DF?PR.d0:ago(liveDays());
  const same=LIVE.scope&&LIVE.scope.join()===r.scope.join()&&LIVE.last;
  PROV=r.prov;USERSEL=r.sel;SELINIT=false;S.open={[ROOT]:1,[PROV]:1};
  const done=()=>{liveTx('on','En direct · '+LIVE.asof.slice(11,16));BUSY=false;loadUI(0);prog(null);plan()};
  if(same){if(need<LIVE.d0){const old=LIVE.d0;LIVE.d0=need;BUSY=true;liveTx('busy','Chargement du '+fd(need)+' au '+fd(dS(old,-1))+'…');
      try{await fullLoad(old);saveCache()}finally{BUSY=false;loadUI(0)}}
    applyData(liveDATA());return}
  Object.assign(LIVE,{scope:r.scope,d0:need,vadAt:0,ou:{},labs:{},src:{},vad:new Set(),cases:{},teK:{},nc:{},last:null,asof:''});
  const c=await IDB.get(cacheKey());const old=c&&c.v===2&&c.last&&c.d0;
  const use=c=>Object.assign(LIVE,c,{vad:new Set(c.vad),scope:r.scope});
  if(old&&(DF?(old<=need&&old>=dS(need,-31)):old===need)){use(c);applyData(liveDATA());liveTx('busy','Données du '+fdt(LIVE.asof)+' · mise à jour…');BUSY=false;await refresh();return}
  BUSY=true;
  if(DF&&old&&old>need&&need>=dS(old,-120)){use(c);LIVE.d0=need;liveTx('busy','Chargement du '+fd(need)+' au '+fd(dS(old,-1))+'…');
    await fullLoad(old);await dsSync();applyData(liveDATA());saveCache();loadUI(0);BUSY=false;await refresh();return}
  liveTx('busy','Chargement…');await fullLoad();await dsSync();applyData(liveDATA());saveCache();done()}
async function onDhisFilters(){ // filtres DHIS2 reçus (ou modifiés) après le démarrage
  if(!DF||!STARTED||!LIVE)return;const k=JSON.stringify(RB_FILT||{});if(k===FKEY)return;
  if(BUSY){setTimeout(onDhisFilters,1000);return}
  FKEY=k;FORCE_OU=null;try{await loadScope()}catch(e){BUSY=false;liveTx('err','Erreur : '+e.message);loadUI(0);console.error(e)}}
const liveDays=()=>{const n=parseInt(localStorage.getItem('mve_live_days')||'1',10);return n>=1&&n<=120?n:1}; // J-1 par défaut
$('#ldgo').onclick=async()=>{const v=$('#ld0').value;if(!v||!LIVE||BUSY)return;const n=Math.max(1,Math.round((new Date(ago(0)+'T00:00')-new Date(v+'T00:00'))/864e5));localStorage.setItem('mve_live_days',String(n));LIVE.d0=ago(n);$('#ld0').value=LIVE.d0;BUSY=true;
  try{await fullLoad();await dsSync();applyData(liveDATA());saveCache();liveTx('on','En direct · '+LIVE.asof.slice(11,16))}catch(e){liveTx('err','Erreur : '+e.message)}finally{BUSY=false;loadUI(0);plan()}};

(async function start(){
  const base=await detectBase();
  if(!base){ // fichier ouvert hors DHIS2 : instantané intégré
    document.querySelectorAll('.live-ctl').forEach(e=>e.style.display='none');
    if(!SNAP){liveTx('err','Hors DHIS2 : aucune donnée');loadUI(1,'Cette page doit être ouverte depuis DHIS2 (application installée).',0);return}
    applyData(SNAP);liveTx('','Instantané du '+fdt(SNAP.asof)+' (hors ligne)');return}
  document.body.classList.add('is-live');
  if(DF)readDhisPeriod();
  LIVE={base,scope:null,d0:'',ou:{},labs:{},src:{},vad:new Set(),cases:{},teK:{},nc:{},last:null,asof:''};
  // utilisateur connecté : nom (validations) et unités d'organisation (filtre « unité de l'utilisateur »)
  try{const me=await api('me',{fields:'displayName,username,organisationUnits[id,level,path],teiSearchOrganisationUnits[id,level,path],dataViewOrganisationUnits[id,level,path]'});LIVE.me=me;
    if(me.displayName){whoI.value=me.displayName;whoI.readOnly=true;try{localStorage.setItem('mve_who',me.displayName)}catch(e){}}
    LIVE.mePaths=(me.organisationUnits||[]).map(o=>o.path).filter(Boolean);
    {const ts=(me.teiSearchOrganisationUnits||[]).map(o=>o.path).filter(Boolean);LIVE.sPaths=ts.length?ts:LIVE.mePaths;ME_S=LIVE.sPaths}
    const sp=document.createElement('span');sp.className='me';sp.textContent=(me.displayName||me.username||'')+' ·';sp.title='Utilisateur DHIS2 connecté';$('#live').insertBefore(sp,$('#live').firstChild)}
  catch(e){console.warn('api/me',e)}
  await IDB.open();
  try{FKEY=JSON.stringify(RB_FILT||{});await loadScope();$('#ld0').value=LIVE.d0;STARTED=true;onDhisFilters()}
  catch(e){BUSY=false;liveTx('err','Erreur : '+e.message);loadUI(1,'Erreur de chargement : '+e.message+' — rechargez la page.',0);console.error(e)}
})();
