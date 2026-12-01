/* LocalStorage helpers – every key is prefixed with pp_ */
const Store={
  get(k,d){try{const v=localStorage.getItem('pp_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('pp_'+k,JSON.stringify(v))}catch(e){alert('Storage unavailable: progress will not be saved.')}},
  reset(){Object.keys(localStorage).filter(k=>k.startsWith('pp_')&&k!=='pp_theme').forEach(k=>localStorage.removeItem(k))}
};
document.documentElement.dataset.theme=Store.get('theme','');
const today=()=>new Date().toISOString().slice(0,10);
/* Records one study session for the day (used by streaks and progress) */
function logActivity(q,c){const d=Store.get('days',{});const t=d[today()]||{s:0,q:0,c:0};t.s++;t.q+=q;t.c+=c;d[today()]=t;Store.set('days',d)}
function streak(){const d=Store.get('days',{});let n=0;const x=new Date();if(!d[today()])x.setDate(x.getDate()-1);while(d[x.toISOString().slice(0,10)]){n++;x.setDate(x.getDate()-1)}return n}
