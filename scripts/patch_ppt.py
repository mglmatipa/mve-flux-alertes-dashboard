D='build/'
s=open('src/base.html',encoding='utf-8').read()
def R(a,b):
    global s
    assert s.count(a)==1,a[:70]; s=s.replace(a,b)
R('<button data-t="cases">Liste des cas</button>','')
R('<section id="v-cases" hidden></section>','')
R("document.getElementById('tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;","document.getElementById('tabs').onclick=e=>{const b=e.target.closest('button');if(!b||!b.dataset.t)return;")
R("document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('on',x===b));['flux','prob','rend','cases']","document.querySelectorAll('#tabs button[data-t]').forEach(x=>x.classList.toggle('on',x===b));['flux','prob','rend']")
R("if(S.tab==='rend')renderRend();if(S.tab==='cases')renderCases();","if(S.tab==='rend')renderRend();")
R("let VH={};try{VH=JSON.parse(localStorage.getItem('mve_view')||'{}')}catch(e){VH={}}",
  "const INW=(()=>{try{return window.self!==window.top}catch(e){return true}})()||/dashboardItemId/.test(location.search);if(INW)document.body.classList.add('inw');\nconst VKEY=INW?'mve_view_widget3':'mve_view';let VH={};try{const sv=localStorage.getItem(VKEY);VH=sv?JSON.parse(sv):(INW?{ins:true,note:true,foot:true}:{})}catch(e){VH={}}")
R("  try{localStorage.setItem('mve_view',JSON.stringify(VH))}catch(e){}}","  try{localStorage.setItem(VKEY,JSON.stringify(VH))}catch(e){}}")
R("/* org unit tree */","""/* mode widget (tableau de bord DHIS2) et petits écrans */
body.inw .main{padding:10px 12px 20px}
body.inw.h-hb .main{padding-top:10px}\nbody.inw .hb{display:none!important}\n.tabtools{margin-left:auto;display:flex;align-items:center;gap:8px;padding:0 6px}\nbody.inw .vbtn{position:static;box-shadow:none;padding:4px 10px}\n.tabtools .live{color:var(--grey800)}\n.tabtools .live select,.tabtools .live button{background:#fff;border:1px solid var(--grey400);color:var(--grey900)}\n.tabtools .live button:hover{background:var(--grey100)}\n.live .me{color:var(--grey700);margin-right:6px}\n.hb .live .me{color:#fff;opacity:.85}\nbody.inw .tabs{flex-wrap:wrap}\n.tabs .tabtools button{padding:4px 10px!important;border:1px solid var(--grey400)!important;border-bottom:1px solid var(--grey400)!important;font-weight:400;color:var(--grey900)}\n.tabs .tabtools .vbtn{border-color:var(--blue700)!important;color:var(--blue800);font-weight:500}\n.tabtools select{padding:3px 4px}
body.inw .kpi .v{font-size:22px}\nbody.inw .kpis{grid-template-columns:repeat(auto-fit,minmax(108px,1fr));gap:6px}\nbody.inw .kpi .k{font-size:10px}\nbody.inw .kpi .s{font-size:11px}\n.side{overflow-y:auto}\n.side>.blk{flex-shrink:0}\n.side>div.blk:first-of-type{flex:1 0 380px!important}
@media (max-width:1000px){.hb .who,.hb .sub{display:none}.hb .title{font-size:13px}.side{width:250px;flex-basis:250px}}
@media (max-width:700px){.live #livetx{display:none}}
/* org unit tree */""")
R("applyView();document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});",
  "if(INW){const tt=document.createElement('div');tt.className='tabtools';tt.appendChild($('#live'));tt.appendChild($('#vbtn'));$('#tabs').appendChild(tt);for(let i=VPARTS.length-1;i>=0;i--)if(VPARTS[i][0]==='hb'||VPARTS[i][0]==='tabs')VPARTS.splice(i,1);delete VH.hb;delete VH.tabs}\napplyView();document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});")
open(D+'template_v3.html','w',encoding='utf-8').write(s)
