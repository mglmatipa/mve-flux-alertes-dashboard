p='build/template.html'
s=open(p,encoding='utf-8').read()
def R(a,b):
    global s
    assert s.count(a)==1,(a[:80],s.count(a)); s=s.replace(a,b)
# ---------- CSS ----------
R(".hb .who input::placeholder{color:rgba(255,255,255,.7)}",""".hb .who input::placeholder{color:rgba(255,255,255,.7)}
.live{display:flex;align-items:center;gap:6px;font-size:12px;white-space:nowrap}
.live .dot{width:9px;height:9px;background:#9aa5b1;display:inline-block}
.live.on .dot{background:#4caf50;animation:blink 2s infinite}
.live.busy .dot{background:#ffc324}
.live.err .dot{background:#ff5252;animation:none}
@keyframes blink{50%{opacity:.35}}
.live select,.live button{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.35);color:#fff;padding:3px 6px;font-size:12px;cursor:pointer}
.live select option{color:#000}
.live button:hover{background:rgba(255,255,255,.25)}
#prog{position:fixed;left:0;top:0;height:3px;width:0;background:#ffc324;z-index:70;transition:width .3s}
.load{position:fixed;inset:0;background:rgba(243,245,247,.96);z-index:80;display:none;align-items:center;justify-content:center}
.load.on{display:flex}
.load .bx{background:#fff;border:1px solid var(--grey300);padding:24px 28px;width:460px;box-shadow:0 4px 14px rgba(0,0,0,.12)}
.load .bx b{font-size:16px;font-weight:500}
.load .bar{height:6px;background:var(--grey200);margin:14px 0 8px}
.load .bar i{display:block;height:100%;width:0;background:var(--blue600);transition:width .3s}
.load .tx{font-size:13px;color:var(--grey700)}
.live-only{display:none}
body.is-live .live-only{display:block}
.hb>div:nth-child(2){min-width:0;flex:1 1 auto}
.hb .title,.hb .sub{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hb .sp{flex:0 0 8px!important}
.hb .who{white-space:nowrap}""")
# ---------- HTML ----------
R('<div class="who">Validé par','<div class="live" id="live"><span class="dot"></span><span id="livetx">Instantané</span><select id="lvint" class="live-ctl" title="Actualisation automatique"><option value="1">toutes les 1 min</option><option value="2">toutes les 2 min</option><option value="5">toutes les 5 min</option><option value="15">toutes les 15 min</option><option value="0">pause</option></select><button id="lvref" class="live-ctl" title="Récupérer maintenant les dernières saisies DHIS2">Actualiser</button></div>\n  <div class="who">Validé par')
R('<div class="app">','<div id="prog"></div>\n<div class="load" id="load"><div class="bx"><b>Chargement des données DHIS2…</b><div class="bar"><i id="loadbar"></i></div><div class="tx" id="loadtx">Connexion au serveur…</div></div></div>\n<div class="app">')
R('<div class="fld"><div class="chips" id="presets"></div></div>','''<div class="fld"><div class="chips" id="presets"></div></div>
      <div class="fld live-only" style="padding-top:8px"><label>Alertes chargées depuis DHIS2 à partir du</label><div style="display:flex;gap:6px"><input type="date" id="ld0" style="flex:1;border:1px solid var(--grey400);padding:5px 8px"><button class="btn sm" id="ldgo">Recharger</button></div></div>''')
# ---------- data decoding -> loadData ----------
R("const DATA=/*__DATA__*/;","const SNAP=/*__DATA__*/;")
a=s.index("const OU=DATA.ou;");b=s.index("const LVL={1:")
s=s[:a]+"""const ROOT='ymGeqzoPhN3',PROV='Q4cbnIAo10f';
let DATA={root:ROOT,prov:PROV,d0:'',d1:''},OU={},LABS={},SRC={},ASOF='',ASOFD='',CASES=[],CH={},DUP={},DBL={},countAll={},BYK={};
function loadData(D){
  DATA=D;OU=Object.assign({},D.ou);LABS=D.labs;SRC=D.src;ASOF=D.asof;ASOFD=ASOF.slice(0,10);const K=D.keys;
  CASES=D.cases.map(r=>{const c={};K.forEach((k,i)=>c[k]=r[i]);return c});
  CASES.forEach(c=>{
    c.d=c.dt.slice(0,10);c.ver=c.co==='VAL'||c.co==='INV';c.val=c.co==='VAL';c.prl=c.pr.length>0;
    c.res=c.lb.filter(l=>['POS','NEG','INV'].includes(l[5]));c.ana=c.res.length>0;c.posi=c.lb.some(l=>l[5]==='POS');
    c.vkey=c.a+'|'+(c.vil||'');
    const id='V|'+c.vkey;if(!OU[id])OU[id]=[c.vil||'(Village non renseigné)',5,c.a];c.v=id});
  CH={};Object.entries(OU).forEach(([id,o])=>{if(o[2]){(CH[o[2]]=CH[o[2]]||[]).push(id)}});
  DUP={};CASES.forEach(c=>{const seen=new Set();c.res.forEach(l=>{if(l[3])seen.add(l[3].toUpperCase())});seen.forEach(k=>{(DUP[k]=DUP[k]||new Set()).add(c.k)})});
  Object.keys(DUP).forEach(k=>DUP[k]=DUP[k].size);
  BYK={};CASES.forEach(c=>BYK[c.k]=c);DBL=buildDBL();
  countAll={};CASES.forEach(c=>{[c.z,c.a,c.v].forEach(x=>countAll[x]=(countAll[x]||0)+1)});
  BYK={};CASES.forEach(c=>BYK[c.k]=c);
  S.sel=S.sel.filter(id=>id===PROV||OU[id]);if(!S.sel.length)S.sel=[PROV];
}
"""+s[b:]
R("""const DUP={};CASES.forEach(c=>{const seen=new Set();c.res.forEach(l=>{if(l[3]){const k=l[3].toUpperCase();if(!seen.has(k)){seen.add(k);}}});seen.forEach(k=>{(DUP[k]=DUP[k]||new Set()).add(c.k)})});
Object.keys(DUP).forEach(k=>DUP[k]=DUP[k].size);
""","")
R("const countAll={};CASES.forEach(c=>{[c.z,c.a,c.v].forEach(x=>countAll[x]=(countAll[x]||0)+1)});\n","")
R("const BYK={};CASES.forEach(c=>BYK[c.k]=c);\n","")
R("let DBL=buildDBL();\n","")
R("const S={sel:[DATA.prov],lvl:'',d0:DATA.d0,d1:DATA.d1,","const S={sel:[PROV],lvl:'',d0:'',d1:'',")
R("open:{[DATA.root]:1,[DATA.prov]:1}};","open:{[ROOT]:1,[PROV]:1}};")
R("const d0=$('#d0'),d1=$('#d1');d0.min=d1.min=DATA.d0;d0.max=d1.max=DATA.d1;d0.value=S.d0;d1.value=S.d1;","const d0=$('#d0'),d1=$('#d1');")
# ---------- rendus store with shared sync ----------
R("const saveRend=()=>{try{localStorage.setItem(SKEY,JSON.stringify(REND))}catch(e){}};","""const PENDING=new Set();
const saveRend=()=>{try{localStorage.setItem(SKEY,JSON.stringify(REND))}catch(e){};if(typeof dsSchedule==='function')dsSchedule()};
function setRend(ev,on){REND[ev]=on?{at:nowStr(),by:whoI.value||''}:{off:1,at:nowStr(),by:whoI.value||''};PENDING.add(ev)}
const getR=ev=>{const r=REND[ev];return r&&!r.off?r:null};""")
R("const isRend=ev=>!!REND[ev];","const isRend=ev=>!!getR(ev);")
R("sl.forEach(([c,l])=>{const r=REND[l[0]];","sl.forEach(([c,l])=>{const r=getR(l[0]);")
R("sl.forEach(([c,l])=>{if(!isRend(l[0]))REND[l[0]]={at:nowStr(),by:whoI.value||''}});saveRend();","sl.forEach(([c,l])=>{if(!isRend(l[0]))setRend(l[0],1)});saveRend();")
R("const ev=cb.dataset.ev;if(cb.checked)REND[ev]={at:nowStr(),by:whoI.value||''};else delete REND[ev];saveRend();renderKpis();","const ev=cb.dataset.ev;setRend(ev,cb.checked);saveRend();renderKpis();")
R("Object.entries(o).forEach(([k,v])=>{if(!REND[k]){REND[k]=v;n++}});","Object.entries(o).forEach(([k,v])=>{if(!REND[k]||(v.at||'')>(REND[k].at||'')){REND[k]=v;PENDING.add(k);n++}});")
R("const rr=c.res.map(l=>{const r=REND[l[0]];","const rr=c.res.map(l=>{const r=getR(l[0]);")
R("const ev=cb.dataset.ev;if(cb.checked)REND[ev]={at:nowStr(),by:whoI.value||''};else delete REND[ev];saveRend();render();openCase(k,fromList)","const ev=cb.dataset.ev;setRend(ev,cb.checked);saveRend();render();openCase(k,fromList)")
R("const nowStr=()=>{const d=new Date();const p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`};",
  "const nowStr=()=>{const d=new Date();const p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`};")
# ---------- init ----------
a=s.index("/* ---------- init ---------- */");b=s.index("</script>",a)
s=s[:a]+open('src/live.js',encoding='utf-8').read()+"\n"+s[b:]
open(p,'w',encoding='utf-8').write(s)
print('ok')
