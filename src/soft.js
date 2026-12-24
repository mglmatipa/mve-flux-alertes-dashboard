/* ---------- actualisation « douce » : rien ne bouge à l'écran, seuls les chiffres changent ---------- */
var SOFT=false;
/* met à jour un élément à partir d'un nouveau HTML en gardant les nœuds existants (défilement, focus et mise en page conservés) */
function morph(el,html){
  const tpl=document.createElement('template');tpl.innerHTML=html;
  morphKids(el,tpl.content);
}
function morphKids(oldP,newP){
  const o=Array.from(oldP.childNodes),n=Array.from(newP.childNodes);
  for(let i=0;i<n.length;i++){
    const a=o[i],b=n[i];
    if(!a){oldP.appendChild(b);continue}
    if(a.nodeType!==b.nodeType||(a.nodeType===1&&(a.tagName!==b.tagName||a.id!==b.id))){oldP.replaceChild(b,a);continue}
    if(a.nodeType===3||a.nodeType===8){if(a.nodeValue!==b.nodeValue){a.nodeValue=b.nodeValue;if(SOFT)flash(a.parentNode)}continue}
    morphAttrs(a,b);morphKids(a,b);
  }
  for(let i=o.length-1;i>=n.length;i--)if(o[i].parentNode===oldP)oldP.removeChild(o[i]);
}
function morphAttrs(a,b){
  for(const at of Array.from(a.attributes)){if(!b.hasAttribute(at.name)&&at.name!=='class')a.removeAttribute(at.name)}
  for(const at of Array.from(b.attributes)){if(a.getAttribute(at.name)!==at.value){
    if(at.name==='class'){const keep=a.classList.contains('chg');a.setAttribute('class',at.value);if(keep)a.classList.add('chg')}else a.setAttribute(at.name,at.value)}}
  if(!b.hasAttribute('class')&&a.hasAttribute('class')&&!a.classList.contains('chg'))a.removeAttribute('class');
}
/* surbrillance du chiffre modifié */
function flash(el){if(!el||el.nodeType!==1)return;const t=el.closest('td.num,.kpi .v,#pcnt,.prob .n')||el;
  t.classList.remove('chg');void t.offsetWidth;t.classList.add('chg');clearTimeout(t._chg);t._chg=setTimeout(()=>t.classList.remove('chg'),4000)}
/* élément.mhtml = html  →  mise à jour sans reconstruction */
Object.defineProperty(HTMLElement.prototype,'mhtml',{configurable:true,set(h){morph(this,h)},get(){return this.innerHTML}});
/* pendant une actualisation, les colonnes gardent leur ordre (pas de réordonnancement par effectif) */
function keepOrder(cols){
  if(!SOFT||!COLS||!COLS.length)return cols;
  const pos={};COLS.forEach(([id],i)=>pos[id]=i);
  return cols.map((c,i)=>[c,i]).sort((a,b)=>{const pa=a[0][0] in pos?pos[a[0][0]]:1e6+a[1],pb=b[0][0] in pos?pos[b[0][0]]:1e6+b[1];return pa-pb}).map(x=>x[0]);
}
