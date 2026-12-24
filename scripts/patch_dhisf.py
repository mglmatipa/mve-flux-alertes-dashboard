p='build/template.html'
s=open(p,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:80],s.count(a)); s=s.replace(a,b)
# panneau gauche : période → bloc marqué ; boutons imprimer / CSV
R('<div class="blk">\n      <h3>Période de notification</h3>','<div class="blk perblk">\n      <h3>Période de notification</h3>')
R('<div class="blk" style="flex:1;display:flex;flex-direction:column;min-height:0">\n      <h3>Unité d\'organisation</h3>','<div class="blk oublk" style="flex:1;display:flex;flex-direction:column;min-height:0">\n      <h3>Unité d\'organisation</h3>')
R('<div class="fld" style="padding-top:10px"><button class="btn sm" id="reset">Réinitialiser les filtres</button></div>',
  '<div class="fld sidebtns" style="padding-top:10px"><button class="btn sm" id="reset">Réinitialiser les filtres</button><button class="btn sm" id="sprint">Imprimer</button><button class="btn sm" id="scsv">Télécharger CSV</button></div>\n      <div class="fld dfinfo" id="dfinfo"></div>')
R("/* org unit tree */","""/* tableau de bord DHIS2 : filtres Période / Unité d'organisation de DHIS2 */
.sidebtns{display:flex;gap:6px;flex-wrap:wrap}
.dfinfo{display:none;font-size:12px;color:var(--grey700);line-height:1.5;padding-top:8px}
body.inw .oublk,body.inw .perblk,body.inw #reset{display:none!important}
body.inw .dfinfo{display:block}
body.inw .side{width:270px;flex-basis:270px}
body.inw .side>div.blk.fblk{flex:0 0 auto!important}
@media print{.side,.tabs,.tabtools,.sidetg{display:none!important}}
/* org unit tree */""",1)
R('<div class="blk">\n      <h3>Filtres</h3>','<div class="blk fblk">\n      <h3>Filtres</h3>')
# filtrage : périodes DHIS2 éventuellement multiples
R("CASES.filter(c=>c.d>=S.d0&&c.d<=S.d1&&","CASES.filter(c=>(S.pr?S.pr.some(r=>c.d>=r[0]&&c.d<=r[1]):(c.d>=S.d0&&c.d<=S.d1))&&")
# addDays sans décalage UTC
R("const addDays=(s,n)=>{const d=new Date(s+'T00:00');d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};",
  "const addDays=(s,n)=>{const d=new Date(s+'T00:00');d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};")
# libellé de période dans le fil d'Ariane
R('<span class="lv">Notifiées du ${fd(S.d0)} au ${fd(S.d1)}</span>','<span class="lv">${S.pr&&window.PRL?esc(window.PRL)+\' · \':\'\'}Notifiées du ${fd(S.d0)} au ${fd(S.d1)}</span>',2)
# boutons Imprimer / Télécharger CSV (onglet affiché)
R("/* ---------- render ---------- */","""$('#sprint').onclick=()=>window.print();
$('#scsv').onclick=()=>{const sec=$('#v-'+S.tab);if(S.tab==='flux'&&$('#xcsv')){$('#xcsv').click();return}
  const t=sec&&sec.querySelector('table');if(!t){alert('Aucun tableau à exporter dans cet onglet.');return}
  const rows=[...t.querySelectorAll('tr')].map(tr=>[...tr.children].map(td=>{const cb=td.querySelector('input[type=checkbox]');return cb&&!td.textContent.trim()?(cb.checked?'Oui':'Non'):td.textContent.replace(/\\s+/g,' ').trim()}));
  dl((S.tab==='rend'?'resultats_rendus':'problemes')+'_'+S.sel.map(nm).join('_').slice(0,60)+'.csv',rows)};
/* ---------- render ---------- */""")
open(p,'w',encoding='utf-8').write(s)
print('ok dhisf')
# ---- tableau de bord : plus de panneau gauche ; Source / État à la place d'Exporter (CSV) / Imprimer ----
s=open(p,encoding='utf-8').read()
R('id="xcsv">Exporter (CSV)</button><button class="btn sm" onclick="window.print()">Imprimer</button>',
  'id="xcsv">Exporter (CSV)</button><button class="btn sm" id="xprt" onclick="window.print()">Imprimer</button><span id="fhost"></span>')
R("  $('#v-flux').innerHTML=h;","  if(FBAR)FBAR.remove();$('#v-flux').innerHTML=h;if(FBAR){$('#xcsv').remove();$('#xprt').remove();$('#fhost').appendChild(FBAR)}")
R("  $('#xcsv').onclick=","  if($('#xcsv'))$('#xcsv').onclick=")
R("if(VPARTS[i][0]==='hb'||VPARTS[i][0]==='tabs')VPARTS.splice(i,1);delete VH.hb;delete VH.tabs}",
  """if(VPARTS[i][0]==='hb'||VPARTS[i][0]==='tabs'||VPARTS[i][0]==='side')VPARTS.splice(i,1);delete VH.hb;delete VH.tabs;delete VH.side;
  FBAR=document.createElement('div');FBAR.className='fbar';
  [['#fg','Source'],['#fn','État']].forEach(([id,lb])=>{const w=document.createElement('div');w.className='fbi';const l=document.createElement('label');l.textContent=lb;w.appendChild(l);w.appendChild($(id));FBAR.appendChild(w)})}""")
R("/* ---------- render ---------- */","""/* widget : filtres Source / État déplacés dans l'en-tête du tableau de flux */
let FBAR=null;
/* ---------- render ---------- */""")
R("/* org unit tree */","""body.inw .side,body.inw .sidetg,body.inw .sidecl{display:none!important}
.fbar{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.fbar .fbi{display:flex;align-items:center;gap:6px}
.fbar label{font-size:12px;color:var(--grey700)}
.fbar .seg button{flex:none;padding:5px 12px;white-space:nowrap}
@media print{.fbar{display:none}}
/* org unit tree */""",1)
open(p,'w',encoding='utf-8').write(s)
print('ok fbar')
# ---- bloc VÉRIFICATION : Vérifiées = validées + invalidées + en cours ; Sans conclusion → Non vérifiées ----
s=open(p,encoding='utf-8').read()
R("{id:'ver',lb:'Alertes vérifiées (validées + invalidées)',k:1,f:c=>c.ver,pct:'not'},","{id:'ver',lb:'Alertes vérifiées',k:1,f:c=>c.ver||c.co==='Enc',pct:'not'},")
R("  {id:'inv',lb:'Invalidées',sub:1,f:c=>c.co==='INV'},\n  {id:'enc',lb:'En cours de vérification',sub:1,f:c=>c.co==='Enc'},\n","")
R("{id:'sans',lb:'Sans conclusion',","{id:'sans',lb:'Non vérifiées',")
R("`${fmt(v('sans'))} sans conclusion`","`${fmt(v('sans'))} non vérifiées`")
R("'Alertes sans conclusion depuis plus de 48 h'","'Alertes non vérifiées depuis plus de 48 h'")
R("'Alertes sans conclusion (24–48 h)'","'Alertes non vérifiées (24–48 h)'")
open(p,'w',encoding='utf-8').write(s)
print('ok verif')
# ---- suppression de la note sous le tableau de flux et du pied de page ----
s=open(p,encoding='utf-8').read()
R("/* org unit tree */","#v-flux .note,#foot{display:none!important}\n/* org unit tree */",1)
import re
s=re.sub(r"\['note','[^\]]*\],?","",s);s=re.sub(r"\['foot','[^\]]*\],?","",s);s=s.replace(",]","]")
open(p,'w',encoding='utf-8').write(s)
print('ok note')
# ---- toutes provinces : province variable, ancêtre province par cas ----
s=open(p,encoding='utf-8').read()
R("const ROOT='ymGeqzoPhN3',PROV='Q4cbnIAo10f';","const ROOT='ymGeqzoPhN3',ITURI='Q4cbnIAo10f';let PROV=ITURI;")
R("function anc(c){return {2:DATA.prov,3:c.z,4:c.a,5:c.v}}","function anc(c){return {1:DATA.root,2:c.pv||DATA.prov,3:c.z,4:c.a,5:c.v}}")
R("function inOU(c,id){if(id===DATA.root||id===DATA.prov)return true;","function inOU(c,id){if(id===DATA.root)return true;if(id===DATA.prov&&!c.pv)return true;")
R("  if(kl===5)ids=ids.filter(k=>by[k]);","  if(kl===5||kl===2)ids=ids.filter(k=>by[k]);")
open(p,'w',encoding='utf-8').write(s)
print('ok provinces')
# ---- navigation dans le tableau : clic sur une colonne = niveau inférieur ; fil d'Ariane = niveau supérieur ----
s=open(p,encoding='utf-8').read()
R("${cols.map(([id])=>`<th class=\"${vert?'vert':''}\" title=\"${esc(nm(id))}\">${esc(nm(id))}</th>`).join('')}",
  "${cols.map(([id])=>{const dr=!String(id).startsWith('V|')&&lvOf(id)<5;return `<th class=\"${vert?'vert':''}${dr?' drill':''}\" ${dr?`data-id=\"${esc(id)}\"`:''} title=\"${esc(nm(id))}${dr?' — cliquer pour voir le niveau inférieur':''}\">${esc(nm(id))}</th>`}).join('')}")
R("  if(FBAR)FBAR.remove();$('#v-flux').innerHTML=h;","  if(FBAR)FBAR.remove();$('#v-flux').innerHTML=h;$('#v-flux thead').onclick=e=>{const th=e.target.closest('th[data-id]');if(th)goUnit(th.dataset.id)};")
R("$('#crumb').querySelectorAll('a').forEach(a=>a.onclick=()=>{S.sel=a.dataset.id===DATA.root?[DATA.prov]:[a.dataset.id];renderTree();render()})}",
  "$('#crumb').querySelectorAll('a').forEach(a=>a.onclick=()=>goUnit(a.dataset.id))}\nfunction goUnit(id){if(typeof BUSY!=='undefined'&&BUSY)return;\n  if(typeof needScope==='function'&&needScope(id)){FORCE_OU=[{id}];loadScope().catch(e=>{BUSY=false;liveTx('err','Erreur : '+e.message);loadUI(0)});return}\n  S.sel=[id];S.lvl='';const ls=$('#lvlsel');if(ls)ls.value='';ancIds(id).forEach(p=>S.open[p]=1);renderTree();render()}")
n=s.count("Cliquez sur un chiffre pour voir les cas.")
s=s.replace("<span class=\"muted\">Cliquez sur un chiffre pour voir les cas.</span>","<span class=\"muted\">Cliquez sur un nom de colonne pour descendre d’un niveau, sur un chiffre pour voir les cas.</span>")
R("/* org unit tree */",".ft th.drill{cursor:pointer;color:var(--blue800)}\n.ft th.drill:hover{background:var(--blue050,#e8f0fb);text-decoration:underline}\n#crumb a{cursor:pointer}\n/* org unit tree */",1)
open(p,'w',encoding='utf-8').write(s)
print('ok drill')
# ---- export PowerPoint ----
s=open(p,encoding='utf-8').read()
lib=open('vendor/pptxgen.bundle.js',encoding='utf-8').read()
assert '</script' not in lib.lower()
_v='"<a:tcPr").concat(o).concat(n,">")'
assert lib.count(_v)==1
lib=lib.replace(_v,'"<a:tcPr").concat(o).concat(n).concat(e.vert?\' vert="\'+e.vert+\'"\':"",">")')
R("</head>","<script>"+lib+"</script>\n</head>")
i=s.rfind("</script>");s=s[:i]+"\n"+open('src/ppt2.js',encoding='utf-8').read()+"\n"+s[i:]
R("/* org unit tree */",".hb .pptb{background:#fff;color:#0B7A43;border:0;font-weight:600;margin-right:8px}\n.tabs .tabtools .pptb{border-color:#0B7A43!important;color:#0B7A43;font-weight:600}\n.tabs .tabtools .pptb:hover{background:#E3F1E8}\n@media print{.pptb{display:none!important}}\n/* org unit tree */",1)
open(p,'w',encoding='utf-8').write(s)
print('ok ppt')
# ---- suppression de l'onglet « Résultats rendus (validation) » ----
s=open(p,encoding='utf-8').read()
R('<button data-t="rend">Résultats rendus (validation)</button>','')
open(p,'w',encoding='utf-8').write(s)
print('ok rend')

# ---- problèmes : résultats non rendus selon le système de validation du rendu (mve-rendus) ----
import re
s=open(p,encoding='utf-8').read()
n=s.count("isRend(l[0])");s=s.replace("isRend(l[0])","rendL(c,l)");print('rendL',n)
R("const isRend=ev=>!!getR(ev);","const isRend=ev=>!!getR(ev);\nvar RVAL={},RVAL_OK=null;\nconst rvOf=c=>c&&c.id?RVAL[String(c.id).trim().toUpperCase()]:null;\nconst rendL=(c,l)=>{if(isRend(l[0]))return true;const v=rvOf(c);return !!(v&&String(v.at||'9').slice(0,10)>=l[1])};\nconst rendC=c=>c.res.length>0&&c.res.every(l=>rendL(c,l));\nconst lastRes=c=>c.res.map(l=>l[1]).sort().pop()||'';")
m=re.search(r"  add\('nonrend',[^\n]*\n",s);assert m
s=s[:m.start()]+"""  {const nr=cs.filter(c=>c.res.length&&!rendC(c)),src='Source : système de validation du rendu des résultats (DHIS2, mve-rendus).';
  add('nrpos','crit','Résultats POSITIFS non rendus','Cas confirmés dont le résultat n’est pas encore validé comme rendu. '+src,'Action : rendre le résultat en priorité (famille, équipe de riposte, CTE) puis le valider dans le système de rendu.',nr.filter(c=>c.posi));
  add('nr48','crit','Résultats non rendus depuis plus de 48 h','Résultats analysés depuis plus de 48 heures et toujours non validés comme rendus. '+src,'Action : rendre le résultat puis le valider dans le système de rendu.',nr.filter(c=>!c.posi&&hoursSince(lastRes(c))>48));
  add('nr24','warn','Résultats non rendus (24–48 h)','Résultats analysés entre 24 et 48 heures, non encore validés comme rendus. '+src,'Action : rendre le résultat avant 48 h puis le valider.',nr.filter(c=>!c.posi&&hoursSince(lastRes(c))>24&&hoursSince(lastRes(c))<=48));
  add('nr0','info','Résultats du jour à rendre (moins de 24 h)','Résultats analysés depuis moins de 24 heures, pas encore validés comme rendus. '+src,'Action : planifier le rendu.',nr.filter(c=>!c.posi&&hoursSince(lastRes(c))<=24));}
"""+s[m.end():]
open(p,'w',encoding='utf-8').write(s)
print('ok nonrendus')
# ---- export Excel mis en forme à la place de tous les exports CSV ----
s=open(p,encoding='utf-8').read()
n=s.count('Exporter (CSV)');s=s.replace('Exporter (CSV)','Exporter Excel');print('libellés CSV',n)
R('>Télécharger CSV</button>','>Télécharger Excel</button>')
R(".hb .pptb{",".tabs .tabtools .xlsb{border-color:#1D6F42!important;color:#1D6F42;font-weight:600;margin-right:6px}\n.hb .pptb{")
i=s.rfind("</script>");s=s[:i]+"\n"+open('src/xlsx.js',encoding='utf-8').read()+"\n"+s[i:]
open(p,'w',encoding='utf-8').write(s)
print('ok excel')

# ---- actualisation douce : rien ne bouge, seuls les chiffres changent ----
s=open(p,encoding='utf-8').read()
R("function loadData(D){",open('src/soft.js',encoding='utf-8').read()+"\nfunction loadData(D){")
R("$('#v-flux').innerHTML=h;","$('#v-flux').mhtml=h;")
R("$('#v-prob').innerHTML=h;","$('#v-prob').mhtml=h;")
R("$('#kpis').innerHTML=","$('#kpis').mhtml=")
R("$('#crumb').innerHTML=","$('#crumb').mhtml=",2)
R("CUR=filtered();COLS=columns(CUR);","CUR=filtered();COLS=keepOrder(columns(CUR));")
R("/* org unit tree */","@keyframes chgf{0%{background:#FFE066;box-shadow:inset 0 0 0 2px #F6C500}70%{background:#FFF3B0}100%{background:transparent;box-shadow:none}}\n.chg{animation:chgf 4s ease-out}\n/* org unit tree */")
open(p,'w',encoding='utf-8').write(s)
print('ok soft')

# ---- avertissement « données incomplètes » (droits DHIS2) ----
s=open(p,encoding='utf-8').read()
R("/* org unit tree */","#accwarn{margin:0 0 10px;padding:9px 12px;border-left:4px solid #F6C500;background:#FFF8DC;color:#3C4042;font-size:13px}\n/* org unit tree */")
open(p,'w',encoding='utf-8').write(s)
print('ok accwarn')
