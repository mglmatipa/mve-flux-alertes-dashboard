/* ---------- export Excel (.xlsx) mis en forme : remplace tous les exports CSV ---------- */
const XLC={g:'00843D',h:'009B46',t:'E8F6ED',z:'F6F7F6',r:'A92343',rr:'E7334C',y:'F6C500',b:'2F6FB3',gr:'A5ACA9',n:'3C4042',s:'787878',bd:'D9DDDA'};
const xEsc=v=>String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const xCol=i=>{let s='';i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};
/* styles : index des cellXfs */
const XST={def:0,title:1,sub:2,head:3,txt:4,txtZ:5,num:6,numZ:7,grp:8,tot:9,bad:10,zero:11,top:12,crit:13,warn:14,info:15,pct:16,totBad:17,big:18,headTot:19,txtSub:20,headV:21,note:22,topNum:23};
function xStyles(){
  const fonts=[
    '<font><sz val="10"/><color rgb="FF'+XLC.n+'"/><name val="Calibri"/></font>',            //0
    '<font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>',            //1
    '<font><b/><sz val="15"/><color rgb="FF'+XLC.g+'"/><name val="Calibri"/></font>',        //2
    '<font><i/><sz val="9"/><color rgb="FF'+XLC.s+'"/><name val="Calibri"/></font>',          //3
    '<font><b/><sz val="10"/><color rgb="FF232323"/><name val="Calibri"/></font>',            //4
    '<font><b/><sz val="10"/><color rgb="FF'+XLC.r+'"/><name val="Calibri"/></font>',        //5
    '<font><b/><sz val="10"/><color rgb="FF'+XLC.g+'"/><name val="Calibri"/></font>',        //6
    '<font><sz val="10"/><color rgb="FF'+XLC.gr+'"/><name val="Calibri"/></font>',           //7
    '<font><b/><sz val="9"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>',             //8
    '<font><sz val="9"/><color rgb="FF'+XLC.s+'"/><name val="Calibri"/></font>',              //9
    '<font><b/><sz val="9"/><color rgb="FF232323"/><name val="Calibri"/></font>'];             //10
  const fill=c=>'<fill><patternFill patternType="solid"><fgColor rgb="FF'+c+'"/><bgColor indexed="64"/></patternFill></fill>';
  const fills=['<fill><patternFill patternType="none"/></fill>','<fill><patternFill patternType="gray125"/></fill>',
    fill(XLC.h),fill(XLC.t),fill(XLC.z),fill(XLC.rr),fill(XLC.y),fill(XLC.b),fill(XLC.g)]; // 2 entête,3 vert clair,4 zèbre,5 rouge,6 jaune,7 bleu,8 vert foncé
  const B='<border><left style="thin"><color rgb="FF'+XLC.bd+'"/></left><right style="thin"><color rgb="FF'+XLC.bd+'"/></right><top style="thin"><color rgb="FF'+XLC.bd+'"/></top><bottom style="thin"><color rgb="FF'+XLC.bd+'"/></bottom><diagonal/></border>';
  const x=(f,fi,b,al,nf)=>`<xf numFmtId="${nf||0}" fontId="${f}" fillId="${fi}" borderId="${b}" xfId="0"${f?' applyFont="1"':''}${fi?' applyFill="1"':''}${b?' applyBorder="1"':''}${nf?' applyNumberFormat="1"':''}${al?' applyAlignment="1"><alignment '+al+'/></xf>':'/>'}`;
  const C='horizontal="center" vertical="center"',L='vertical="center" wrapText="1"';
  const xfs=[x(0,0,0),x(2,0,0,'vertical="center"'),x(3,0,0,'vertical="center"'),x(1,2,1,C+' wrapText="1"'),
    x(0,0,1,L),x(0,4,1,L),x(0,0,1,C,3),x(0,4,1,C,3),x(10,3,1,C+' wrapText="1"'),x(4,3,1,C,3),
    x(5,0,1,C,3),x(7,0,1,C,3),x(6,3,1,L),x(8,5,1,C),x(10,6,1,C),x(8,7,1,C),
    x(3,0,1,C,9),x(5,3,1,C,3),x(4,0,1,C,3),x(1,8,1,C+' wrapText="1"'),x(9,0,1,'vertical="center" indent="2" wrapText="1"'),
    x(1,2,1,'horizontal="center" vertical="bottom" textRotation="90" wrapText="1"'),x(9,0,0,'vertical="top" wrapText="1"'),x(6,3,1,C,3)];
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="0"/>`.replace('<numFmts count="0"/>','')+
    `<fonts count="${fonts.length}">${fonts.join('')}</fonts><fills count="${fills.length}">${fills.join('')}</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${B}</borders>`+
    `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`}
/* feuille : {name, widths:[], rows:[{h, cells:[[valeur, style] | null]}], merges:['A1:C1'], freeze:{r,c}, filter:'A4:F20', landscape} */
function xSheet(sh){
  let rows='';sh.rows.forEach((r,i)=>{if(!r)return;let cs='';(r.cells||[]).forEach((c,j)=>{if(!c)return;const [v,s]=c,ref=xCol(j)+(i+1);
      if(v===null||v===undefined||v==='')cs+=`<c r="${ref}" s="${s||0}"/>`;
      else if(typeof v==='number'&&isFinite(v))cs+=`<c r="${ref}" s="${s||0}"><v>${v}</v></c>`;
      else cs+=`<c r="${ref}" s="${s||0}" t="inlineStr"><is><t xml:space="preserve">${xEsc(v)}</t></is></c>`});
    rows+=`<row r="${i+1}"${r.h?` ht="${r.h}" customHeight="1"`:''}>${cs}</row>`});
  const fz=sh.freeze?`<pane${sh.freeze.c?` xSplit="${sh.freeze.c}"`:''} ySplit="${sh.freeze.r}" topLeftCell="${xCol(sh.freeze.c||0)}${sh.freeze.r+1}" activePane="${sh.freeze.c?'bottomRight':'bottomLeft'}" state="frozen"/>`:'';
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">`+
    `<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0"${sh.tab?' tabSelected="1"':''}>${fz}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>`+
    `<cols>${sh.widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows}</sheetData>`+
    (sh.filter?`<autoFilter ref="${sh.filter}"/>`:'')+(sh.merges&&sh.merges.length?`<mergeCells count="${sh.merges.length}">${sh.merges.map(m=>`<mergeCell ref="${m}"/>`).join('')}</mergeCells>`:'')+
    `<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="${sh.landscape===false?'portrait':'landscape'}" fitToWidth="1" fitToHeight="0"/></worksheet>`}
function xlsxSave(fname,sheets){
  if(typeof JSZip==='undefined'){alert('Module Excel indisponible.');return Promise.resolve()}
  const z=new JSZip();const names=sheets.map((s,i)=>(s.name||'Feuille'+(i+1)).replace(/[\\\/\?\*\[\]:]/g,' ').slice(0,31));
  z.file('[Content_Types].xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`);
  z.file('_rels/.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  const dn=sheets.map((s,i)=>s.filter?`<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${names[i].replace(/'/g,"''")}'!${s.filter.replace(/([A-Z]+)(\d+)/g,'$$$1$$$2')}</definedName>`:'').join('');
  z.file('xl/workbook.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets>${names.map((n,i)=>`<sheet name="${xEsc(n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets>${dn?`<definedNames>${dn}</definedNames>`:''}</workbook>`);
  z.file('xl/_rels/workbook.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
  z.file('xl/styles.xml',xStyles());
  sheets.forEach((s,i)=>{if(i===0)s.tab=1;z.file(`xl/worksheets/sheet${i+1}.xml`,xSheet(s))});
  return z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}).then(b=>{
    const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fname.replace(/\.csv$/i,'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w.-]+/g,'_').replace(/_+/g,'_').slice(0,120)+'.xlsx';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)})}
/* contexte commun : filtres affichés */
function xCtx(){const per=(window.PRL&&!/défaut/i.test(window.PRL)?window.PRL+' — ':'')+'alertes notifiées du '+fd(S.d0)+' au '+fd(S.d1);
  const src=S.g==='all'?'toutes sources':S.g==='1'?'visite à domicile':'autres sources',et=S.n==='all'?'tous états':S.n==='V'?'vivants':'décès';
  const h=(typeof LIVE!=='undefined'&&LIVE&&LIVE.base)?LIVE.base.replace(/^https?:\/\//,'').replace(/[:\/].*$/,''):'';
  return {unit:S.sel.map(id=>typeof unitLab==='function'?unitLab(id):nm(id)).join(' & '),per,filt:src+', '+et,source:'Source : DHIS2'+(h?' ('+h+')':'')+', relevé du '+fdt(ASOF)+'.'}}
const xWidth=(rows,j,min,max)=>Math.max(min,Math.min(max,Math.max(...rows.map(r=>r[j]==null?0:String(r[j]).length))*1.1+2));
/* tableau simple (listes d'alertes…) : en-tête vert, lignes zébrées, filtres automatiques, volets figés */
function xTableSheet(name,title,sub,head,data,note){
  const n=head.length,last=xCol(n-1),cx=xCtx();
  const rows=[{h:24,cells:[[title,XST.title]]},{cells:[[sub||(cx.unit+' — '+cx.per+' — '+cx.filt),XST.sub]]},null,{h:30,cells:head.map(h=>[h,XST.head])}];
  data.forEach((r,i)=>rows.push({cells:r.map(v=>[v,typeof v==='number'?(i%2?XST.numZ:XST.num):(i%2?XST.txtZ:XST.txt)])}));
  rows.push(null);rows.push({cells:[[(note?note+' ':'')+cx.source,XST.note]]});
  return {name,widths:head.map((h,j)=>xWidth([[h],...data],j,8,45)),rows,merges:[`A1:${last}1`,`A2:${last}2`,`A${rows.length}:${last}${rows.length}`],freeze:{r:4},filter:`A4:${last}${4+data.length}`}}
/* remplace l'ancienne fonction dl(nom, lignes) : même appel, fichier Excel mis en forme */
dl=function(name,rows){const md=document.querySelector('.mh h2');const t=md&&md.offsetParent?md.textContent:String(name).replace(/\.csv$/i,'').replace(/_/g,' ');
  const sub=md&&md.offsetParent?(document.querySelector('.mh .muted')||{}).textContent||'':'';
  const fn=md&&md.offsetParent?'Liste_'+t+'_'+S.d0+'_au_'+S.d1:name;
  return xlsxSave(fn,[xTableSheet('Liste',t,(sub?sub.replace(/ · cliquez.*$/,'')+' — ':'')+xCtx().unit+' — '+xCtx().per,rows[0],rows.slice(1),'Données nominatives : à partager uniquement avec les personnes autorisées.')])};
/* tableau de flux : groupes fusionnés, sous-lignes en retrait, totaux et pourcentages */
function xFluxSheet(){
  const cols=COLS,cx=xCtx(),n=cols.length,vert=n>8,lastC=2+n+1;const last=xCol(lastC);
  const rows=[{h:24,cells:[['Flux des alertes MVE — '+cx.unit,XST.title]]},{cells:[[cx.per+' — '+cx.filt,XST.sub]]},null,
    {h:vert?95:32,cells:[['Étape',XST.head],['Indicateur',XST.head],...cols.map(([id])=>[nm(id),vert?XST.headV:XST.head]),['Total',XST.headTot],['% du total',XST.headTot]]}];
  const merges=[`A1:${last}1`,`A2:${last}2`];
  IND.forEach(g=>{const r0=rows.length+1;g.rows.forEach((r,i)=>{const tot=val(r,CUR);let pc=null;if(r.pct&&tot){const d=val(ROWS[r.pct],CUR);if(d)pc=tot/d}
      const top=r.id==='not';
      rows.push({cells:[[i===0?g.grp:null,XST.grp],[r.lb,r.sub?XST.txtSub:top?XST.top:XST.txt],
        ...cols.map(([id,cs])=>{const v=val(r,cs);return [v,!v?XST.zero:r.bad?XST.bad:top?XST.big:XST.num]}),
        [tot,r.bad&&tot?XST.totBad:XST.tot],[pc,XST.pct]]})});
    if(g.rows.length>1)merges.push(`A${r0}:A${rows.length}`)});
  rows.push(null);rows.push({h:30,cells:[['Pourcentages : rapportés au dénominateur de l’étape (alertes notifiées, vérifiées ou validées selon la ligne). '+cx.source,XST.note]]});merges.push(`A${rows.length}:${last}${rows.length}`);
  return {name:'Flux',widths:[16,34,...cols.map(()=>vert?6.5:Math.max(10,Math.min(18,Math.max(...cols.map(c=>nm(c[0]).length))*1.05))),10,11],rows,merges,freeze:{r:4,c:2}}}
function xProbSheet(){
  const P=problems(CUR),cx=xCtx();const SV={crit:['CRITIQUE',XST.crit],warn:['ATTENTION',XST.warn],info:['INFO',XST.info]};
  const top=list=>{const by={};list.forEach(c=>{const x=colKey(c);by[x]=(by[x]||0)+1});return Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([x,k])=>`${nm(x)} (${k})`).join(', ')};
  const rows=[{h:24,cells:[['Problèmes détectés — '+cx.unit,XST.title]]},{cells:[[cx.per+' — '+cx.filt+' — '+fmt(CUR.length)+' alertes contrôlées',XST.sub]]},null,
    {h:28,cells:['Niveau','Nb','Problème','Description','Action recommandée','Surtout'].map(h=>[h,XST.head])}];
  P.forEach((p,i)=>{const z=i%2;rows.push({h:42,cells:[[SV[p.sev][0],SV[p.sev][1]],[p.list.length,p.sev==='crit'?XST.bad:XST.big],[p.t,z?XST.txtZ:XST.txt],[p.d,z?XST.txtZ:XST.txt],[(w=>w.charAt(0).toUpperCase()+w.slice(1))(p.w.replace(/^Action\s*:\s*/,'')),z?XST.txtZ:XST.txt],[top(p.list),z?XST.txtZ:XST.txt]]})});
  if(!P.length)rows.push({cells:[['Aucun problème détecté pour cette sélection.',XST.txt]]});
  rows.push(null);rows.push({cells:[['Résultats rendus : système de validation du rendu des résultats (mve-rendus). '+cx.source,XST.note]]});
  return {name:'Problèmes',widths:[12,8,38,52,48,34],rows,merges:['A1:F1','A2:F2',`A${rows.length}:F${rows.length}`],freeze:{r:4},filter:P.length?`A4:F${4+P.length}`:null}}
function makeXlsx(){if(!CUR||!CUR.length){alert('Aucune alerte pour ce filtre : rien à exporter.');return}
  const b=$('#xlsbtn'),o=b.textContent;b.textContent='Génération…';b.disabled=true;
  Promise.resolve().then(()=>xlsxSave('Flux_alertes_MVE_'+S.sel.map(nm).join('_')+'_'+S.d0+'_au_'+S.d1,[xFluxSheet(),xProbSheet()]))
    .catch(e=>{console.error(e);alert('Erreur pendant la génération Excel : '+e.message)}).finally(()=>{b.textContent=o;b.disabled=false})}
(function(){const b=document.createElement('button');b.id='xlsbtn';b.className='btn sm xlsb';b.textContent='Exporter Excel';b.title='Télécharger le tableau de flux et les problèmes détectés (Excel) selon le filtre affiché';b.onclick=makeXlsx;
  const p=$('#pptbtn');if(p)p.parentNode.insertBefore(b,p);else{const tt=document.querySelector('.tabtools');if(tt)tt.prepend(b)}})();
