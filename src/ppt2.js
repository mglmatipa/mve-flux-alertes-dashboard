/* ---------- export PowerPoint : modèle « Flux d'Info … Africa CDC » (titre + 2 diapositives par unité) ---------- */
const XG='00843D',XH='009B46',XT='E8F6ED',XI='F6F7F6',XC='FFF8DC',XY='F6C500',XR='E7334C',XRD='A92343',XZ='A5ACA9',XN='3C4042',XB='D9DDDA',XS='787878';
const NARROW='Arial Narrow';
const srvTxt=()=>{const h=(typeof LIVE!=='undefined'&&LIVE&&LIVE.base)?LIVE.base.replace(/^https?:\/\//,'').replace(/[:\/].*$/,''):'';return 'DHIS2 ('+(h||'ezd.snisrdc.com')+')'};
const FLUXROWS=[
  {lb:'Alertes notifiées',f:c=>1,top:1},
  {g:'ISSUES',gf:XI,lb:'Validées',f:c=>c.co==='VAL'},{lb:'Invalidées',f:c=>c.co==='INV'},{lb:'En cours de vérification',f:c=>c.co==='Enc'},
  {lb:'Non vérifiées',f:c=>c.co==='Ninv'},{lb:'Sans conclusion',f:c=>!c.co},
  {g:'ALERTES\nVALIDÉES',gf:XT,lb:'Investiguées',f:c=>c.val&&!!c.iv},{lb:'Prélevées',f:c=>c.val&&c.prl},{lb:'Résultat reçu',f:c=>c.val&&c.ana},{lb:'Cas confirmés (POS)',f:c=>c.posi,red:1},
  {g:'CONTACTS',gf:XC,gs:7,lb:'Confirmés avec contacts',f:c=>c.posi&&c.nc>0},{lb:'Contacts listés',f:c=>c.posi?c.nc:0,green:1},{lb:'Confirmés non listés',f:c=>c.posi&&!c.nc,red:1,tred:1},
  {g:'PEC CTE',gf:XC,lb:'Admis au CTE',f:c=>!!c.pec},{lb:'Confirmés vivants',f:c=>c.posi&&c.na!=='D'},{lb:'Vivants enregistrés PEC',f:c=>c.posi&&c.na!=='D'&&!!c.pec},
  {lb:'Vivants non enreg. PEC',f:c=>c.posi&&c.na!=='D'&&!c.pec,red:1,tred:1}];
(()=>{let gf=XI,gs=8;FLUXROWS.forEach(r=>{if(r.g){gf=r.gf;gs=r.gs||8;r.span=0}r.fill=gf;r.gsize=gs});let cur=null;FLUXROWS.forEach(r=>{if(r.g){cur=r}if(cur&&!r.top)cur.span++})})();
const cnt=(r,list)=>list.reduce((s,c)=>{const v=r.f(c);return s+(v===true?1:v===false?0:+v||0)},0);
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
function perLong(a,b){const A=a.split('-').map(Number),B=b.split('-').map(Number);
  if(a===b)return `${A[2]} ${MOIS[A[1]-1]} ${A[0]}`;
  if(A[0]===B[0]&&A[1]===B[1])return `${A[2]}–${B[2]} ${MOIS[B[1]-1]} ${B[0]}`;
  return A[0]===B[0]?`${A[2]} ${MOIS[A[1]-1]} – ${B[2]} ${MOIS[B[1]-1]} ${B[0]}`:`${A[2]} ${MOIS[A[1]-1]} ${A[0]} – ${B[2]} ${MOIS[B[1]-1]} ${B[0]}`}
const unitLab=id=>{const l=lvOf(id);return id===DATA.root?'RDC':l===2?'Province '+nm(id):l===3?'ZS '+nm(id):l===4?'AS '+nm(id):nm(id)};
const childLab={2:'province',3:'zone de santé',4:'aire de santé',5:'village'};
const SH={type:'outer',blur:3,offset:1.5,angle:90,opacity:0.3,color:'000000'};
function pBar(pres,sl,h){sl.background={color:'FFFFFF'};sl.addShape(pres.shapes.RECTANGLE,{x:0,y:0,w:13.333,h,fill:{color:XG},line:{color:XG,width:0},shadow:SH})}
function makePPT(){
  if(typeof PptxGenJS==='undefined'){alert('Module PowerPoint indisponible.');return}
  if(!CUR||!CUR.length){alert('Aucune alerte pour ce filtre : rien à exporter.');return}
  const np=problems(CUR).length,nu=S.sel.length*(S.g==='all'?2:1),nc=casesWithProblems().length,nz=zsGroups().filter(g=>problems(g[1]).length).length;
  openModal(`<div class="pptdlg"><div class="mh"><h2>Exporter en PowerPoint</h2><button class="x" aria-label="Fermer">×</button></div><div class="mb">
    <p class="pq">Que voulez-vous mettre dans la présentation ?</p>
    <label class="popt"><input type="radio" name="pptm" value="prob" checked><span><b>Problèmes seulement</b><i>Page de titre et problèmes détectés${nz>1?`, par zone de santé (${nz} ZS)`:''}, séparés par source : autres sources, puis visite à domicile.</i></span></label>
    <label class="popt"><input type="radio" name="pptm" value="all"><span><b>Tableau de flux et problèmes</b><i>Page de titre, ${nu} diapositive${nu>1?'s':''} du tableau de flux, puis les problèmes détectés.</i></span></label>
    <label class="pchk"><input type="checkbox" id="pptcas"${nc?'':' disabled'}><span><b>Ajouter la liste des cas avec leurs problèmes</b><i>${nc?`Un tableau des ${fmt(nc)} cas concernés et de leurs problèmes${nz>1?`, par zone de santé (${nz} ZS)`:''} et par source, regroupés par aire de santé.`:'Aucun cas avec problème pour ce filtre.'}</i><em>Contient les noms des patients : à partager seulement avec les personnes autorisées.</em></span></label>
    <div class="pacts"><button class="btn" id="pptno">Annuler</button><button class="btn primary" id="pptgo">Exporter</button></div></div></div>`);
  $('#pptno').onclick=closeModal;
  $('#pptgo').onclick=()=>{const m=(md.querySelector('input[name=pptm]:checked')||{}).value||'prob';const wc=!!(md.querySelector('#pptcas')||{}).checked;closeModal();runPPT(m,wc)}}
function runPPT(mode,withCases){
  const btn=$('#pptbtn');const old=btn.textContent;btn.textContent='Génération…';btn.disabled=true;
  setTimeout(()=>{Promise.resolve().then(()=>buildPPT(mode,withCases)).catch(e=>{console.error(e);alert('Erreur pendant la génération : '+e.message)}).finally(()=>{btn.textContent=old;btn.disabled=false})},30)}
function fluxTable(sl,cols,all,x,y,w){
  const n=cols.length,vert=n>8;
  const cw=vert?[0.42,2.05]:[0.42,2.3],tw=vert?0.62:1.1,cx=Math.max(0.12,(w-cw[0]-cw[1]-tw)/Math.max(n,1));
  const fs=cx<0.22?6:cx<0.3?7:cx<0.4?8:9;
  const B={type:'solid',pt:0.5,color:XB};
  const H=(t,o)=>({text:t,options:Object.assign({fill:{color:XH},color:'FFFFFF',bold:true,fontSize:9,align:vert?'left':'center',valign:'middle',border:B,margin:[0.01,0.03,0.01,0.03]},vert?{vert:'vert270'}:{},o||{})});
  const rows=[[H('Indicateur',{colspan:2,align:'center',fontSize:12,fontFace:NARROW,vert:undefined}),...cols.map(([id])=>H(nm(id),{fontSize:fs>=8?9:fs+1})),H('Total',{fill:{color:XG},fontSize:10})]];
  FLUXROWS.forEach(r=>{const row=[];
    if(r.top)row.push({text:r.lb,options:{colspan:2,fill:{color:XT},color:XG,bold:true,fontSize:12,fontFace:NARROW,align:'left',valign:'middle',border:B,margin:[0.01,0.03,0.01,0.03]}});
    else{if(r.g)row.push({text:r.g,options:{rowspan:r.span,fill:{color:r.fill},color:'41484A',bold:true,fontSize:r.gsize,fontFace:NARROW,align:'center',valign:'middle',vert:'vert270',border:B,margin:[0.01,0.02,0.01,0.02]}});
      row.push({text:r.lb,options:{fill:{color:r.fill},color:XN,fontSize:12,fontFace:NARROW,align:'left',valign:'middle',border:B,margin:[0.01,0.03,0.01,0.03]}})}
    const num=(v,tot)=>{let color=XN,bold=!!r.top||tot;if(!v&&!r.top)color=XZ;if(r.red&&v){color=XRD;bold=true}if(r.green&&v)color=XG;
      if(tot){color=r.tred?XR:(r.red&&v?XRD:r.green&&v?XG:'232323');bold=true}
      return {text:fmt(v),options:{fill:{color:tot?XT:'FFFFFF'},color,bold,fontSize:r.top?Math.min(10,fs+1):fs,align:'center',valign:'middle',border:B,margin:[0.01,0.02,0.01,0.02]}}};
    cols.forEach(([id,cs])=>row.push(num(cnt(r,cs),false)));row.push(num(cnt(r,all),true));rows.push(row)});
  sl.addTable(rows,{x,y,colW:[...cw,...Array(n).fill(cx),tw],rowH:[vert?0.95:0.45,...Array(FLUXROWS.length).fill(0.225)],autoPage:false})}
function buildPPT(mode,withCases){
  const probOnly=mode==='prob';
  const pres=new PptxGenJS();pres.layout='LAYOUT_WIDE';pres.title='Analyse des alertes MVE';
  const asof=fd(ASOFD),per=perLong(S.d0,S.d1),units=S.sel.slice();
  const filt=S.n!=='all'?(S.n==='V'?'Vivants':'Décès'):'';
  /* page de titre */
  let sl=pres.addSlide();pBar(pres,sl,0.14);
  sl.addText('Africa CDC',{x:0.55,y:0.48,w:2.3,h:0.35,fontSize:18,bold:true,color:XG,margin:0});
  const same3=units.every(u=>lvOf(u)===3);
  const ttl=(probOnly?'PROBLÈMES DÉTECTÉS — ':'ANALYSE DES ALERTES — ')+(same3?'ZS '+units.map(nm).join(' & '):units.map(unitLab).join(' & ')).toUpperCase()+(filt?' — '+filt.toUpperCase():'');
  sl.addText(ttl,{x:0.55,y:1.45,w:11.9,h:0.95,fontSize:ttl.length>55?26:34,bold:true,color:XN,margin:0,valign:'middle',fit:'shrink'});
  sl.addShape(pres.shapes.RECTANGLE,{x:0.55,y:2.55,w:11.9,h:0.08,fill:{color:XY},line:{color:XY,width:0},shadow:SH});
  sl.addText(`Période : ${fd(S.d0)} → ${fd(S.d1)} | Relevé des données : ${asof}`,{x:0.55,y:2.85,w:11.9,h:0.35,fontSize:14,color:'5A6460',margin:0});
  sl.addText(`Source : ${srvTxt()} — ${probOnly?'problèmes détectés dans le flux des alertes':'détail par source, aire de santé et contacts'}`,{x:0.55,y:6.75,w:11,h:0.28,fontSize:10,color:XS,margin:0});
  /* 2 diapositives par unité : autres sources, visite à domicile */
  const SRCG=probOnly?[]:[['Autres sources',c=>!c.g,'0'],['Visite à domicile',c=>!!c.g,'1']].filter(s=>S.g==='all'||S.g===s[2]);
  let k=0;
  units.forEach(u=>{const inU=CUR.filter(c=>inOU(c,u));const L=lvOf(u),kl=L+1;
    SRCG.forEach(([sn,sf])=>{k++;const all=inU.filter(sf);
      let cols;if(String(u).startsWith('V|')||kl>5)cols=[[u,all]];else{const by={};all.forEach(c=>{const x=anc(c)[kl];(by[x]=by[x]||[]).push(c)});cols=Object.keys(by).map(x=>[x,by[x]]).sort((a,b)=>b[1].length-a[1].length||nm(a[0]).localeCompare(nm(b[0]),'fr'))}
      sl=pres.addSlide();pBar(pres,sl,0.11);
      sl.addText('Africa CDC',{x:0.45,y:0.24,w:2.4,h:0.3,fontSize:15,bold:true,color:XG,margin:0});
      sl.addText('BVD / MVE — ANALYSE DES ALERTES',{x:9.35,y:0.24,w:3.4,h:0.3,fontSize:10,bold:true,color:'50575A',margin:0,align:'right'});
      sl.addText(`${k}. ${unitLab(u)} — ${sn} : détail par ${childLab[Math.min(kl,5)]||'unité'}${filt?' ('+filt.toLowerCase()+')':''}`,{x:0.45,y:0.76,w:12.4,h:0.55,fontSize:24,bold:true,color:XN,margin:0,fit:'shrink'});
      sl.addShape(pres.shapes.RECTANGLE,{x:0.45,y:1.42,w:12.45,h:0.07,fill:{color:XY},line:{color:XY,width:0},shadow:SH});
      sl.addText(String(k).padStart(2,'0'),{x:12.25,y:7.06,w:0.5,h:0.2,fontSize:8,color:XS,margin:0,align:'right'});
      sl.addText(`Source : ${srvTxt()}, relevé du ${asof} (prise en charge CTE comprise). Période : ${per}.`,{x:0.45,y:6.75,w:11.5,h:0.25,fontSize:9,color:XS,margin:0});
      if(!all.length){sl.addText(`Aucune alerte « ${sn.toLowerCase()} » saisie dans DHIS2 sur la période.`,{x:0.45,y:1.8,w:12.4,h:0.4,fontSize:14,italic:true,color:XN,margin:0});return}
      const cards=sn==='Visite à domicile'&&cols.length<=8;
      fluxTable(sl,cols,all,0.45,1.68,cards?9.0:12.4);
      if(cards){const sc=all.filter(c=>!c.co).length,pr=all.filter(c=>c.val&&c.prl).length;
        [['ALERTES NOTIFIÉES',all.length,XT,XG,1.68],['SANS CONCLUSION',sc,'FFF8DC',XY,2.93],['PRÉLEVÉES',pr,'FDECEF',XR,4.18]].forEach(([t,v,bg,bar,y])=>{
          sl.addShape(pres.shapes.RECTANGLE,{x:9.8,y,w:3.05,h:1.05,fill:{color:bg},line:{color:bg,width:0},shadow:SH});
          sl.addShape(pres.shapes.RECTANGLE,{x:9.8,y,w:0.08,h:1.05,fill:{color:bar},line:{color:bar,width:0}});
          sl.addText(t,{x:10.0,y:y+0.12,w:2.75,h:0.25,fontSize:8,bold:true,color:'41484A',margin:0});
          sl.addText(fmt(v),{x:10.0,y:y+0.42,w:2.75,h:0.5,fontSize:24,bold:true,color:'232323',margin:0})});
        const t0=cols[0];if(t0)sl.addText(`${childLab[Math.min(kl,5)]==='aire de santé'?'Aire':'Unité'} principale : ${nm(t0[0])} (${fmt(t0[1].length)} alertes, ${Math.round(100*t0[1].length/all.length)} %).`,{x:9.8,y:5.38,w:3.05,h:0.5,fontSize:10,color:XN,margin:0,valign:'top'})}
      const ins=cols.slice(0,3).map(([id,cs])=>`${nm(id)} à ${Math.round(100*cs.filter(c=>c.co==='VAL'||c.co==='INV').length/cs.length)} % alertes vérifiées`).join(', ');
      if(cards&&ins)sl.addText(ins+'.',{x:0.45,y:6.41,w:12.4,h:0.29,fontSize:11,italic:true,color:XN,margin:0})})});
  /* diapositive(s) des problèmes détectés */
  /* problèmes (et cas) par zone de santé, puis par source : autres sources d'abord, visite à domicile ensuite */
  const G=zsGroups(),one=G.length<=1,SG=srcGroups();let any=false;
  G.forEach(([z,cs])=>{const zl=one?S.sel.map(unitLab).join(' & '):'ZS '+(nm(z)||'non renseignée');
    SG.forEach(([sn,sf])=>{const cc=cs.filter(sf);if(!problems(cc).length)return;any=true;const lab=zl+' — '+sn;
      k=probSlidesFor(pres,k,asof,per,filt,cc,lab);if(withCases)k=caseSlidesFor(pres,k,asof,per,filt,cc,lab)})});
  if(!any)k=probSlidesFor(pres,k,asof,per,filt,CUR,S.sel.map(unitLab).join(' & '));
  const fn=((probOnly?'Problemes_':'Flux_dInfo_')+(withCases?'avec_cas_':'')+units.map(nm).join('_')+'_'+S.d0+'_au_'+S.d1).replace(/[^\w.-]+/g,'_').slice(0,120)+'.pptx';
  return pres.writeFile({fileName:fn})}
function srcGroups(){return [['Autres sources',c=>!c.g,'0'],['Visite à domicile',c=>!!c.g,'1']].filter(x=>S.g==='all'||S.g===x[2])}
function zsGroups(){const by=new Map();CUR.forEach(c=>{const z=c.z||'';if(!by.has(z))by.set(z,[]);by.get(z).push(c)});
  return [...by.entries()].sort((a,b)=>b[1].length-a[1].length||nm(a[0]).localeCompare(nm(b[0]),'fr'))}
function probSlides(pres,k,asof,per,filt){const G=zsGroups();
  if(G.length<=1)return probSlidesFor(pres,k,asof,per,filt,CUR,S.sel.map(unitLab).join(' & '));
  G.forEach(([z,cs])=>{if(problems(cs).length)k=probSlidesFor(pres,k,asof,per,filt,cs,'ZS '+(nm(z)||'non renseignée'))});return k}
function probSlidesFor(pres,k,asof,per,filt,CS,zone){
  const P=problems(CS);const top=list=>{const by={};list.forEach(c=>{const x=colKey(c);by[x]=(by[x]||0)+1});
    return Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([x,n])=>`${nm(x)} (${n})`).join(', ')};
  const PER=16,pages=Math.max(1,Math.ceil(P.length/PER));
  const B={type:'solid',pt:0.5,color:XB},M=[0.01,0.06,0.01,0.06];
  for(let pg=0;pg<pages;pg++){k++;const sl=pres.addSlide();pBar(pres,sl,0.11);
    sl.addText('Africa CDC',{x:0.45,y:0.24,w:2.4,h:0.3,fontSize:15,bold:true,color:XG,margin:0});
    sl.addText('BVD / MVE — ANALYSE DES ALERTES',{x:9.35,y:0.24,w:3.4,h:0.3,fontSize:10,bold:true,color:'50575A',margin:0,align:'right'});
    sl.addText(`${k}. ${zone} — Problèmes détectés${filt?' ('+filt.toLowerCase()+')':''}${pages>1?` (${pg+1}/${pages})`:''}`,{x:0.45,y:0.76,w:12.4,h:0.55,fontSize:24,bold:true,color:XN,margin:0,fit:'shrink'});
    sl.addShape(pres.shapes.RECTANGLE,{x:0.45,y:1.42,w:12.45,h:0.07,fill:{color:XY},line:{color:XY,width:0},shadow:SH});
    sl.addText(String(k).padStart(2,'0'),{x:12.25,y:7.06,w:0.5,h:0.2,fontSize:8,color:XS,margin:0,align:'right'});
    sl.addText(`Source : ${srvTxt()}, relevé du ${asof} ; rendu des résultats : système de validation du rendu (mve-rendus). Période : ${per}. ${fmt(CS.length)} alertes contrôlées.`,{x:0.45,y:6.75,w:11.6,h:0.25,fontSize:8,color:XS,margin:0});
    if(!P.length){sl.addText('Aucun problème détecté pour cette sélection.',{x:0.45,y:1.8,w:12.4,h:0.4,fontSize:14,italic:true,color:XN,margin:0});break}
    const H=t=>({text:t,options:{fill:{color:XH},color:'FFFFFF',bold:true,fontSize:8.5,fontFace:NARROW,align:'center',valign:'middle',border:B,margin:M}});
    const rows=[[H('Nb'),H('Problème'),H('Action recommandée'),H('Surtout')]];
    P.slice(pg*PER,(pg+1)*PER).forEach((p,i)=>{const f=i%2?XI:'FFFFFF';
      rows.push([{text:fmt(p.list.length),options:{fill:{color:'FDECEF'},color:XRD,bold:true,fontSize:10,align:'center',valign:'middle',border:B,margin:M}},
        {text:p.t,options:{fill:{color:f},color:XN,bold:true,fontSize:8.5,valign:'middle',border:B,margin:M}},
        {text:(t=>t.charAt(0).toUpperCase()+t.slice(1))(p.w.replace(/^Action\s*:\s*/,'')),options:{fill:{color:f},color:'41484A',fontSize:7.5,valign:'middle',border:B,margin:M}},
        {text:top(p.list),options:{fill:{color:f},color:'41484A',fontSize:7.5,valign:'middle',border:B,margin:M}}])});
    sl.addTable(rows,{x:0.45,y:1.7,colW:[0.6,4.05,5.3,2.45],rowH:[0.26,...Array(rows.length-1).fill(0.27)],autoPage:false})}
  return k}
(function(){const b=document.createElement('button');b.id='pptbtn';b.className='btn sm pptb';b.textContent='Exporter PowerPoint';b.title='Télécharger la présentation PowerPoint (modèle Flux d’Info) selon le filtre affiché';b.onclick=makePPT;
  const tt=document.querySelector('.tabtools');if(tt)tt.insertBefore(b,$('#vbtn'));else{const hb=document.querySelector('.hb');hb.insertBefore(b,hb.querySelector('.who'))}})();

(function(){const st=document.createElement('style');st.textContent=`.md:has(.pptdlg){width:min(560px,100%)}
.pptdlg .pq{margin:2px 0 12px;font-size:14px;color:var(--grey900)}
.pptdlg .popt{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border:1px solid var(--grey300);margin-bottom:10px;cursor:pointer;border-radius:4px}
.pptdlg .popt:hover{background:var(--grey100)}
.pptdlg .popt:has(input:checked){border-color:var(--blue700);background:#EEF4FB;box-shadow:inset 3px 0 0 var(--blue700)}
.pptdlg .popt input{margin-top:3px;accent-color:var(--blue700);width:16px;height:16px}
.pptdlg .popt b{display:block;font-size:14px;font-weight:600;color:var(--grey900)}
.pptdlg .popt i{display:block;font-style:normal;font-size:12.5px;color:var(--grey700);margin-top:3px;line-height:1.4}
.pptdlg .pacts{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}`;document.head.appendChild(st)})();

/* cas concernés et leurs problèmes (même calcul que l'onglet Problèmes détectés) */
function casesWithProblems(cs){const by=new Map();
  problems(cs||CUR).forEach(p=>p.list.forEach(c=>{if(!by.has(c))by.set(c,[]);const a=by.get(c);if(!a.includes(p.t))a.push(p.t)}));
  return [...by.entries()].sort((a,b)=>b[1].length-a[1].length||String(b[0].dt).localeCompare(String(a[0].dt)))}
function caseSlides(pres,k,asof,per,filt){
  zsGroups().forEach(([z,cs])=>{k=caseSlidesFor(pres,k,asof,per,filt,cs,'ZS '+(nm(z)||'non renseignée'))});return k}
function caseSlidesFor(pres,k,asof,per,filt,CS,zone){
  const L0=casesWithProblems(CS);if(!L0.length)return k;
  /* regroupement par aire de santé (aires avec le plus de cas d'abord) */
  const byA=new Map();L0.forEach(r=>{const a=r[0].a||'';if(!byA.has(a))byA.set(a,[]);byA.get(a).push(r)});
  const A=[...byA.entries()].sort((a,b)=>b[1].length-a[1].length||nm(a[0]).localeCompare(nm(b[0]),'fr'));
  const B={type:'solid',pt:0.5,color:XB},M=[0.02,0.06,0.02,0.06];
  const H=t=>({text:t,options:{fill:{color:XH},color:'FFFFFF',bold:true,fontSize:8.5,fontFace:NARROW,align:'center',valign:'middle',border:B,margin:M}});
  const colW=[0.4,1.0,2.9,1.6,0.7,5.8];
  const hOf=([c,pb])=>{const l1=Math.ceil(pb.join(' • ').length/120),l2=Math.ceil(((c.nm||'').length+1)/50)+1;return 0.04+0.125*Math.max(2,l1,l2)};
  const HA=0.24,MAXH=4.85;
  /* lignes : en-tête d'aire puis ses cas ; l'en-tête est répété (suite) en haut d'une nouvelle page */
  const pages=[];let cur=[],hh=0,n=0;
  A.forEach(([a,rows])=>{let first=true;
    rows.forEach(r=>{const h=hOf(r);
      if(cur.length&&hh+h+(first?HA:0)>MAXH){pages.push(cur);cur=[];hh=0;if(!first){cur.push({a,n:rows.length,suite:true});hh+=HA}}
      if(first){cur.push({a,n:rows.length});hh+=HA;first=false}
      cur.push({r,i:++n});hh+=h})});
  if(cur.length)pages.push(cur);
  pages.forEach((pg,pi)=>{k++;const sl=pres.addSlide();pBar(pres,sl,0.11);
    sl.addText('Africa CDC',{x:0.45,y:0.24,w:2.4,h:0.3,fontSize:15,bold:true,color:XG,margin:0});
    sl.addText('BVD / MVE — ANALYSE DES ALERTES',{x:9.35,y:0.24,w:3.4,h:0.3,fontSize:10,bold:true,color:'50575A',margin:0,align:'right'});
    sl.addText(`${k}. ${zone} — Cas et leurs problèmes${filt?' ('+filt.toLowerCase()+')':''}${pages.length>1?` (${pi+1}/${pages.length})`:''}`,{x:0.45,y:0.76,w:12.4,h:0.55,fontSize:24,bold:true,color:XN,margin:0,fit:'shrink'});
    sl.addShape(pres.shapes.RECTANGLE,{x:0.45,y:1.42,w:12.45,h:0.07,fill:{color:XY},line:{color:XY,width:0},shadow:SH});
    sl.addText(String(k).padStart(2,'0'),{x:12.25,y:7.06,w:0.5,h:0.2,fontSize:8,color:XS,margin:0,align:'right'});
    sl.addText(`${zone} : ${fmt(L0.length)} cas avec au moins un problème, regroupés par aire de santé. Source : ${srvTxt()}, relevé du ${asof}. Période : ${per}. Document nominatif : diffusion restreinte.`,{x:0.45,y:6.75,w:11.6,h:0.25,fontSize:8,color:XS,margin:0});
    const rows=[[H('N°'),H('Notification'),H('Patient / EPID'),H('Village'),H('État'),H('Problèmes')]];let j=0;
    pg.forEach(e=>{
      if(e.a!==undefined){rows.push([{text:[{text:'Aire de santé '+(nm(e.a)||'non renseignée'),options:{bold:true,color:XN}},{text:e.suite?'  (suite)':`  —  ${e.n} cas`,options:{color:'41484A'}}],options:{colspan:6,fill:{color:'E7F1EA'},fontSize:8.5,valign:'middle',border:B,margin:[0.02,0.08,0.02,0.08]}}]);j=0;return}
      const [c,pb]=e.r,f=j++%2?XI:'FFFFFF',o=x=>Object.assign({fill:{color:f},color:'41484A',fontSize:7.5,valign:'middle',border:B,margin:M},x||{});
      rows.push([{text:String(e.i),options:o({align:'center',color:XS})},
        {text:fdt(c.dt),options:o()},
        {text:[{text:c.nm||'—',options:{bold:true,color:XN,breakLine:true}},{text:c.ep||c.id||'',options:{fontSize:6.5,color:XS}}],options:o()},
        {text:c.vil||'—',options:o()},
        {text:NAT[c.na]||'—',options:o({align:'center'})},
        {text:pb.join('  •  '),options:o({color:XRD})}])});
    sl.addTable(rows,{x:0.45,y:1.7,colW,autoPage:false})});
  return k}
(function(){const st=document.createElement('style');st.textContent=`.pptdlg .pchk{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;margin:4px 0 0;border-top:1px dashed var(--grey300);cursor:pointer}
.pptdlg .pchk input{margin-top:3px;accent-color:var(--blue700);width:16px;height:16px}
.pptdlg .pchk b{display:block;font-size:14px;font-weight:600;color:var(--grey900)}
.pptdlg .pchk i{display:block;font-style:normal;font-size:12.5px;color:var(--grey700);margin-top:3px;line-height:1.4}
.pptdlg .pchk em{display:block;font-style:normal;font-size:12px;color:#8A5A00;background:#FFF6DA;padding:4px 8px;margin-top:6px;border-left:3px solid #E0A800}
.pptdlg .pchk:has(input:disabled){opacity:.55;cursor:default}`;document.head.appendChild(st)})();
