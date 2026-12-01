/* PrepPilot main script: layout, helpers and all page renderers */

const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const pct=(a,b)=>b?Math.round(a/b*100):0;
const shuffle=a=>{a=[...a];

for(let i=a.length-1;i>0;i--)
  {const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]]}return a};
const fmtD=iso=>new Date(iso).toLocaleDateString();
const NAV=[['dashboard','Dashboard'],
['companies','Companies'],
['aptitude','Aptitude'],
['technical','Technical'],
['coding','Coding'],
['mock-interview','Mock Interview'],
['analytics','Results'],
['bookmarks','Saved'],
['progress','Progress'],
['readiness','Readiness'],
['ats','ATS Resume Tracker'],
['advisor','AI Career Advisor']];

const P={};
function layout(){
  const p=document.body.dataset.page;
  $('#app').innerHTML=`<aside class="side" id="side">
  <a class="logo" href="index.html">✈ PrepPilot</a>
  <nav>${NAV.map(([h,t])=>`
    <a href="${h}.html" class="${h===p?'on':''}">${t}</a>`).join('')}</nav>
    <div class="sidefoot">
    <button class="btn ghost" onclick="toggleTheme()">🌓 Dark / Light</button>
    <button class="btn danger" onclick="resetAll()">Reset progress</button></div>
    </aside>
  <main class="main"><button class="burger" onclick="$('#side').classList.toggle('open')">☰ Menu</button>
  <div id="view"></div></main>`;
}
const view=h=>{$('#view').innerHTML=h};
function toggleTheme(){const t=document.documentElement.dataset.theme==='dark'?'':'dark';
  document.documentElement.dataset.theme=t;Store.set('theme',t)}
function resetAll()
{if(confirm('This permanently deletes all your tests, bookmarks, and progress. Continue?'))
{Store.reset();location.href='dashboard.html'}}


/* ---- bookmarks: keys are "A<id>" (aptitude) or "T<id>" (technical) ---- */
const isBm=k=>Store.get('bm',[]).includes(k);
function bm(k,btn){const b=Store.get('bm',[]),i=b.indexOf(k);i<0?b.push(k):b.splice(i,1);
  Store.set('bm',b);if(btn.dataset.rm)return location.reload();btn.textContent=i<0?'★ Saved':'☆ Save'}
const bmBtn=(k,rm)=>`<button class="btn ghost sm" ${rm?'data-rm="1"':''} 
onclick="bm('${k}',this)">${rm?'Remove':isBm(k)?'★ Saved':'☆ Save'}</button>`;


/* ---- statistics computed only from stored tests ---- */
function stats(){
  const tests=Store.get('tests',[]),sub={};let att=0,cor=0;
  tests.forEach(t=>t.items.forEach(i=>{const s=sub[i.sub]=sub[i.sub]||{a:0,c:0};
    if(i.st!=='u'){s.a++;att++}if(i.st==='c'){s.c++;cor++}}));
  return{tests,sub,att,cor,acc:pct(cor,att)};
}
function subAcc(S,s){return S.sub[s]&&S.sub[s].a?pct(S.sub[s].c,S.sub[s].a):null}
function readiness(){
  const S=stats(),V='Verbal Ability';let a=0,c=0;
  for(const s in S.sub)if(s!==V){a+=S.sub[s].a;c+=S.sub[s].c}
  const mk=Store.get('mocks',[]);
  const parts=[['Aptitude',pct(c,a),30],['Technical knowledge',
  pct(Store.get('known',[]).length,TECH.length),20],
  ['Coding practice',pct(Store.get('solved',[]).length,CODE.length),15],
  ['Verbal ability',subAcc(S,V)||0,15],
  ['Mock interview',Math.round(avg(mk.map(m=>m.score))),20]];
  return{parts,score:Math.round(parts.reduce((s,p)=>s+p[1]*p[2],0)/100)};
}
function weakSubjects(S)
{return[...new Set(APT.map(q=>q.sub))].map(s=>[s,subAcc(S,s)]).filter(x=>x[1]===null||x[1]<60).slice(0,4)}
const meter=v=>`<div class="meter"><i style="width:${v}%"></i></div>`;
const chart=(id,cfg)=>{if(typeof Chart==='undefined')
  {$('#'+id).outerHTML='<p class="muted">Chart.js could not load (check internet).</p>';return}new Chart($('#'+id),cfg)};


/* ================= DASHBOARD ================= */
P.dashboard=()=>{layout();const S=stats(),R=readiness(),name=Store.get('name','');
  const rows=S.tests.slice(-5).reverse().map((t,i)=>
    {const k=S.tests.length-1-i,c=t.items.filter(x=>x.st==='c').length,a=t.items.filter(x=>x.st!=='u').length;
      return`
      <tr>
      <td>${fmtD(t.date)}</td>
      <td>${c}/${t.total}</td>
      <td>${pct(c,a)}%</td>
      <td><a href="analytics.html?t=${k}">View</a></td></tr>`}).join('');
  const weak=weakSubjects(S);
  view(`<h1>${name?'Welcome back, '+esc(name)+'! 👋':'Welcome to PrepPilot 👋'}</h1>
  ${name?'':`
  <div class="card">
  <label>Your name</label>
  <div class="row"><input id="nm" maxlength="30" placeholder="Enter your name" style="max-width:260px">
  <button class="btn" onclick="saveName()">Save</button>
  </div><p id="err" class="err"></p></div>`}
  <div class="grid4"><div class="card stat"><b>${S.tests.length}</b>
  <span>Tests attempted</span></div>
  <div class="card stat"><b>${S.acc}%</b><span>Average accuracy</span></div>
  <div class="card stat"><b>${S.att}</b><span>Questions solved</span></div>
  <div class="card stat"><b>${streak()} 🔥</b><span>Day streak</span></div></div>
  <div class="grid2"><div class="card"><h3>Placement Readiness</h3>
  <div class="big">${R.score}/100</div>
  ${meter(R.score)}<p class="muted sm">Estimated practice indicator. <a href="readiness.html">Details</a></p></div>
  <div class="card"><h3>Recommended practice</h3>
  ${weak.length?weak.map(w=>`<p>• <b>${w[0]}</b>
   – ${w[1]===null?'not attempted yet':w[1]+'% accuracy'}</p>`).join(''):'<p>Great job – no weak subjects found.</p>'}
  <a class="btn sm" href="aptitude.html">Practice now</a></div></div>
  <div class="card"><h3>Subject-wise performance</h3>
  ${Object.keys(S.sub).length?Object.entries(S.sub).map(([s,v])=>`<p class="sm">${s}: ${pct(v.c,v.a)}% (${v.c}/${v.a})</p>
  ${meter(pct(v.c,v.a))}`).join(''):'<p class="muted">Take an aptitude test to see this.</p>'}</div>
  <div class="card"><h3>Recent tests</h3>${rows?`
  <table>
  <tr>
  <th>Date</th>
  <th>Score</th>
  <th>Accuracy</th>
  <th></th></tr>
  ${rows}</table>`:'<p class="muted">No tests yet.</p>'}</div>`)};
function saveName(){const v=$('#nm').value.trim();
  if(v.length<2)return $('#err').textContent='Please enter at least 2 characters.';Store.set('name',v);location.reload()}


/* ================= APTITUDE ================= */
let TS=null,timer=null;
P.aptitude=()=>{layout();const subs=[...new Set(APT.map(q=>q.sub))];
  view(`<h1>Aptitude Practice</h1>
  <p class="muted">Curated practice questions in random order. ${APT.length} available.</p><div class="card">
  <div class="grid2"><label>Subject<select id="s"><option value="">All subjects</option>
  ${subs.map(s=>`<option>${s}</option>`).join('')}</select>
  </label><label>Number of questions<input id="n" type="number" min="1" value="10"></label>
  <label>Time (minutes)<input id="m" type="number" min="1" max="120" value="10"></label>
  <label>
  <br>
  <input id="neg" type="checkbox" style="width:auto"> Negative marking (−0.25 per wrong)</label></div>
  <p id="err" class="err"></p><button class="btn" onclick="aptStart()">Start Test</button></div>`)};
function aptStart(){const s=$('#s').value,pool=APT.filter(q=>!s||q.sub===s),n=+$('#n').value,m=+$('#m').value;
  if(!Number.isInteger(n)||n<1||n>pool.length)
    return $('#err').textContent=`Enter between 1 and ${pool.length} questions for this selection.`;
  if(!(m>=1&&m<=120))return $('#err').textContent='Time must be 1–120 minutes.';

  TS={qs:shuffle(pool).slice(0,n),ans:{},rev:{},i:0,neg:$('#neg').checked,t0:Date.now(),end:Date.now()+m*60000};
  clearInterval(timer);timer=setInterval(aptTick,500);aptRender()}
function aptTick(){const l=TS.end-Date.now();if(l<=0)return aptSubmit(true);
  const e=$('#tm');
  
  if(e)e.textContent='⏱ '+String(Math.floor(l/60000)).padStart(2,'0')+':'+String(Math.floor(l/1000)%60).padStart(2,'0')}
function aptRender(){const q=TS.qs[TS.i],n=TS.qs.length;
  view(`<div class="bar"><b>Question ${TS.i+1}/${n}</b><span class="pill">${q.sub} · ${q.diff}</span>
    <span class="pill timer" id="tm"></span>
    </div>
    <div class="split"><div class="card"><h3>${esc(q.q)}</h3>
    ${q.o.map((o,k)=>`
    <button class="opt ${TS.ans[TS.i]===k?'sel':''}" onclick="aptPick(${k})">${'ABCD'[k]}. ${esc(o)}</button>`)
    .join('')}<div class="row"><button class="btn ghost" ${TS.i?'':'disabled'} onclick="aptGo(${TS.i-1})">Previous</button>
    <button class="btn ghost" onclick="aptMark()">${TS.rev[TS.i]?'Unmark review':'Mark for review'}</button>
    <button class="btn ghost" onclick="aptClear()">Clear</button>
    <button class="btn" ${TS.i<n-1?'':'disabled'} onclick="aptGo(${TS.i+1})">Next</button>
    </div></div>
  <div class="card"><h4>Navigator</h4>
  <div class="pal">${TS.qs.map((_,k)=>`<button class="${k===TS.i?'cur':''} 
  ${TS.ans[k]!==undefined?'ans':''} ${TS.rev[k]?'rev':''}" onclick="aptGo(${k})">${k+1}</button>`).join('')}</div>
  <p class="muted sm">Green = answered · Amber = marked · Plain = unanswered. Answered: ${Object.keys(TS.ans).length}/${n}</p>
  <button class="btn danger" onclick="if(confirm('Submit the test now?'))aptSubmit()">Submit Test</button>
  </div></div>`);aptTick()}
const aptGo=k=>{TS.i=k;aptRender()},
aptPick=k=>{TS.ans[TS.i]=k;aptRender()},
aptClear=()=>{delete TS.ans[TS.i];aptRender()},
aptMark=()=>{TS.rev[TS.i]=!TS.rev[TS.i];aptRender()};
function aptSubmit(auto){clearInterval(timer);let c=0,w=0;
  const items=TS.qs.map((q,k)=>{const a=TS.ans[k],st=a===undefined?'u':a===q.a?'c':'w';
    if(st==='c')c++;if(st==='w')w++;return{id:q.id,sub:q.sub,diff:q.diff,st,sel:a===undefined?-1:a}});
  const t={date:new Date().toISOString(),
    secs:Math.round((Math.min(Date.now(),
    TS.end)-TS.t0)/1000),neg:TS.neg,marks:c-(TS.neg?w*0.25:0),total:items.length,items};
  const all=Store.get('tests',[]);all.push(t);Store.set('tests',all);logActivity(c+w,c);
  if(auto)alert("Time's up! Your test was submitted automatically.");location.href='analytics.html?t='+(all.length-1)}


/* ================= RESULTS / ANALYTICS ================= */
const grp=(items,key)=>
  {const g={};items.forEach(i=>{const x=g[i[key]]=g[i[key]]||{t:0,a:0,c:0};x.t++;if(i.st!=='u')x.a++;if(i.st==='c')x.c++})
    ;return g};
P.analytics=()=>{layout();const all=Store.get('tests',[]);
  if(!all.length)return view
  ('<h1>Results</h1><div class="card">No tests yet. <a href="aptitude.html">Take an aptitude test</a> to see analytics.</div>');
  const p=new URLSearchParams(location.search).get('t');let i=p===null?all.length-1:+p;if(!all[i])i=all.length-1;
  const t=all[i],it=t.items,c=it.filter(x=>x.st==='c').length,
  w=it.filter(x=>x.st==='w').length,u=it.length-c-w,att=c+w,sg=grp(it,'sub'),dg=grp(it,'diff');
  const weak=Object.entries(sg).filter(([,v])=>pct(v.c,v.t)<60).map(x=>x[0]),
  strong=Object.entries(sg).filter(([,v])=>pct(v.c,v.t)>=75).map(x=>x[0]);
  const recs=[];weak.forEach(s=>recs.push(`Revise <b>${s}</b> concepts and retake a focused test.`));
  if(u>0)recs.push(`You left ${u} unattempted – practise speed with shorter timed sets.`);
  if(att&&pct(c,att)<50)recs.push('Review explanations below before your next attempt.');
  if(!recs.length)recs.push('Strong result – try more questions or a harder mix.');
  view(`<h1>Test Result</h1>
    <p class="muted">Attempt on 
    ${new Date(t.date).toLocaleString()} · ${all.map((_,k)=>`<a href="analytics.html?t=${k}">#${k+1}</a>`).join(' ')}</p>
  <div class="grid4"><div class="card stat"><b>${c}/${t.total}</b><span>Correct</span></div><div class="card stat">
  <b>${w}</b><span>Incorrect</span></div><div class="card stat"><b>${u}</b>
  <span>Unattempted</span></div><div class="card stat"><b>${pct(c,att)}%</b>
  <span>Accuracy = Correct ÷ Attempted</span></div><div class="card stat">
  <b>${t.marks}</b><span>Marks ${t.neg?'(−0.25 negative)':'(no negative)'}</span>
  </div><div class="card stat"><b>${Math.floor(t.secs/60)}m ${t.secs%60}s</b><span>Time taken</span></div>
  <div class="card stat"><b>${(t.secs/t.total).toFixed(1)}s</b><span>Avg per question</span></div></div>
  <div class="grid2"><div class="card"><canvas id="c1"></canvas></div><div class="card"><canvas id="c2"></canvas></div></div>
  <div class="grid2">
  <div class="card"><h3>Difficulty-wise</h3>
  <table>${Object.entries(dg).map(([d,v])=>`<tr><td>${d}</td>
  <td>${v.c}/${v.t} correct</td><td>${pct(v.c,v.t)}%</td>
  </tr>`).join('')}</table></div><div class="card"><h3>Summary</h3>
  <p class="good">Strong: ${strong.join(', ')||'—'}</p>
  <p class="bad">Weak: ${weak.join(', ')||'—'}</p><ul>${recs.map(r=>`<li>${r}</li>`).join('')}</ul></div></div>
  <h2>Review</h2>${it.map((x,k)=>{const q=APT.find(z=>z.id===x.id);return`<div class="card"><span class="pill">${q.sub}</span>
  <span class="pill">${q.diff}</span> 
  <b class="${x.st==='c'?'good':x.st==='w'?'bad':'muted'}">${x.st==='c'?'Correct':x.st==='w'?'Incorrect':'Unattempted'}</b>
  <h4>${k+1}. ${esc(q.q)}</h4><p class="sm">Your answer: ${x.sel<0?'—':esc(q.o[x.sel])} · Correct: ${esc(q.o[q.a])}</p>
  <p class="sm"><i>${esc(q.e)}</i></p>${bmBtn('A'+q.id)}</div>`}).join('')}`);
  chart('c1',{type:'doughnut',data:{labels:['Correct','Incorrect','Unattempted'],
    datasets:[{data:[c,w,u],backgroundColor:['#16a34a','#dc2626','#94a3b8']}]}});
  chart('c2',{type:'bar',data:{labels:Object.keys(sg),datasets:[{label:'Subject score %',
    data:Object.values(sg).map(v=>pct(v.c,v.t)),backgroundColor:'#5b3fd1'}]},options:{scales:{y:{min:0,max:100}}}})};


/* ================= TECHNICAL ================= */
const techCard=q=>`<details><summary>${esc(q.q)} <span class="pill">${q.sub}</span><span class="pill">${q.diff}</span>
</summary><p>${esc(q.a)}</p><p class="muted sm">Related topic: ${q.topic}</p>
<div class="row">${bmBtn('T'+q.id)}
<button class="btn ghost sm" onclick="known(${q.id},this)">
${Store.get('known',[]).includes(q.id)?'✔ Understood':'Mark understood'}</button></div></details>`;
function known(id,b){const k=Store.get('known',[]),i=k.indexOf(id);i<0?k.push(id):k.splice(i,1);
  Store.set('known',k);b.textContent=i<0?'✔ Understood':'Mark understood'}
function filt(list){const q=($('#q').value||'').toLowerCase(),s=$('#s')?$('#s').value:'',d=$('#d').value;
  return list.filter(x=>(!s||x.sub===s)&&(!d||x.diff===d)&&(x.q+x.a+x.topic).toLowerCase().includes(q))}
const filterBar=(subs,fn)=>`<div class="card grid3">
<input id="q" placeholder="Search questions…" oninput="${fn}()">${subs?`<select id="s" onchange="${fn}()">
<option value="">All subjects</option>${subs.map(s=>`<option>${s}</option>`).join('')}</select>`:'<span></span>'}
<select id="d" onchange="${fn}()"><option value="">All difficulty</option>
<option>Easy</option><option>Medium</option><option>Hard</option></select></div>`;
P.technical=()=>{layout();
  view(`<h1>Technical Interview Prep</h1><p class="muted">Curated / commonly reported questions.</p>
  ${filterBar([...new Set(TECH.map(q=>q.sub))],'techList')}<p id="cnt" class="muted"></p><div id="list"></div>`);techList()};
function techList()
{
  const l=filt(TECH);$('#cnt').textContent=l.length+' question(s)';
  $('#list').innerHTML=l.map(techCard).join('')||'<p>No matches.</p>'}


/* ================= COMPANIES ================= */


P.companies=()=>{layout();
  view(`<h1>Company-Wise Preparation</h1>
    <p class="muted">Questions are curated or commonly reported practice items – not official company questions.</p>
    <div class="grid5">${COMPANIES.map((c,i)=>`<div class="card co" onclick="showCo(${i})">${c.n}</div>`).join('')}</div>
    <div id="panel"></div>`)};
let CO=0;
function showCo(i){CO=i;const c=COMPANIES[i];$('#panel').innerHTML=`<div class="card">
  <h2>${c.n}</h2><p>${c.intro}</p>
  <p class="sm">
  Categories: Aptitude (${APT.length}) · Technical ($
  {TECH.filter(q=>c.focus.includes(q.sub)).length} focused) · Coding (${CODE.length}) · HR (${HR.length})</p>
  <p class="sm">Suggested technical focus: <b>${c.focus.join(', ')}</b></p>${filterBar(null,'coList')}
  <div id="colist"></div><h3>HR questions</h3><ul>${HR.map(h=>`<li>${esc(h.q)}</li>`).join('')}</ul>
  <a class="btn sm" href="aptitude.html">Aptitude practice</a> 
  <a class="btn sm" href="coding.html">Coding practice</a> <a class="btn sm" href="mock-interview.html">Mock interview</a>
  </div>`;
  coList();$('#panel').scrollIntoView({behavior:'smooth'})}
function coList()
{const f=COMPANIES[CO].focus,
  l=filt(TECH.filter(q=>f.includes(q.sub)));
  $('#colist').innerHTML=`<p class="muted">${l.length} technical question(s)</p>`+l.map(techCard).join('')}


/* ================= CODING ================= */
P.coding=()=>{layout();
  view(`<h1>Coding Practice</h1>
    <div class="note">⚠ Code execution is <b>simulated</b>. This frontend-only app only checks JavaScript syntax; 
    it does not run your code or test it against cases.</div>
  <div class="row" id="tabs">
  ${CODE.map((c,i)=>`<button class="btn ghost sm" onclick="codeShow(${i})">${i+1}. ${c.title}</button>`).join('')}</div>
  <div id="prob"></div>`);codeShow(0)};
let CP=0;
function codeShow(i){CP=i;
  const c=CODE[i],
  d=Store.get('draft'+c.id,'function solve(input){\n  // write your solution here\n}'),ok=Store.get('solved',[]).includes(c.id);
  $('#prob').innerHTML=`<div class="card"><h2>${c.title} <span class="pill">${c.diff}</span></h2>
  <p>${c.statement}</p><p><b>Input:</b> ${c.input}<br><b>Output:</b> ${c.output}<br><b>Sample:</b> 
  ${esc(c.sample)}<br><b>Constraints:</b> ${c.constraints}</p>
  <textarea id="ed" rows="10" spellcheck="false" style=
  "font-family:monospace" oninput="Store.set('draft${c.id}',this.value)">${esc(d)}</textarea>
  <p id="msg"></p><div class="row"><button class="btn" onclick="codeCheck()">Check syntax (simulated run)</button>
  <button class="btn ghost" onclick="$('#hint').hidden=false">Show hint</button>
  <button class="btn ghost" onclick="$('#sol').hidden=false">Show solution</button>
  <button class="btn ghost" onclick="codeSolved(this)">${ok?'✔ Solved':'Mark as solved'}</button>
  </div><p id="hint" hidden>💡 ${c.hint}</p><pre id="sol" hidden style="white-space:pre-wrap">${esc(c.solution)}</pre></div>`}
function codeCheck(){
  const v=$('#ed').value.trim();if(!v)return $('#msg').innerHTML='<span class="err">Write some code first.</span>';
  try{new Function(v);
    $('#msg').innerHTML='<span class="good">✔ Syntax OK.</span> <span class="muted">Not executed – simulated.</span>'}catch(e){
      $('#msg').innerHTML='<span class="err">✖ Syntax error: '+esc(e.message)+'</span>'}}
function codeSolved(b){const id=CODE[CP].id,s=Store.get('solved',[]),i=s.indexOf(id);
  if(i<0){s.push(id);logActivity(0,0)}else s.splice(i,1);
  Store.set('solved',s);b.textContent=i<0?'✔ Solved':'Mark as solved'}


/* ================= MOCK INTERVIEW ================= */
let MQ;
P['mock-interview']=()=>{layout();mockNew()};
function mockNew(){MQ=HR[Math.floor(Math.random()*HR.length)];mockForm('')}
function mockForm(v){view(`<h1>Mock Interview</h1>
  <div class="note">Scoring is based on keywords and answer length only. It is <b>not</b>
   equivalent to human or AI evaluation.</div>
   <div class="card"><h3>${esc(MQ.q)}</h3>
   <textarea id="ans" rows="7" placeholder="Type your answer (at least 10 words)…">${esc(v)}</textarea>
   <p id="err" class="err"></p>
   <button class="btn" onclick="mockEval()">Submit answer</button> 
   <button class="btn ghost" onclick="mockNew()">Skip / new question</button></div><div id="out"></div>`)}
function mockEval(){const a=$('#ans').value.trim(),words=a.split(/\s+/).filter(Boolean).length;
  if(words<10)return $('#err').textContent='Please write at least 10 words.';
  const low=a.toLowerCase(),hit=MQ.k.filter(k=>low.includes(k)),miss=MQ.k.filter(k=>!hit.includes(k)),
  score=Math.round(70*hit.length/MQ.k.length+30*Math.min(words/50,1));
  const m=Store.get('mocks',[]);m.push({id:MQ.id,score,date:new Date().toISOString()});Store.set('mocks',m);logActivity(0,0);
  $('#out').innerHTML=`<div class="card">
  <div class="big">${score}/100</div><p>Keywords used: <b class="good">${hit.join(', ')||'none'}</b></p>
  <p>Missing keywords: <b class="bad">${miss.join(', ')||'none'}</b></p>
  <p><b>Sample answer:</b> ${esc(MQ.s)}</p>
  <p>
  <b>Suggestions:</b>
   ${miss.length?'Try to cover: '+miss.join(', ')+'. ':''}
   ${words<50?'Aim for about 50+ words with a concrete example.':'Good length – keep it structured.'}</p>
   <button class="btn ghost" onclick="mockForm('')">Retry this question</button>
    <button class="btn" onclick="mockNew()">New question</button></div>`}


/* ================= BOOKMARKS ================= */
P.bookmarks=()=>{layout();
  const items=Store.get('bm',[]).map(k=>({k,q:k[0]==='A'?APT.find(x=>'A'+x.id===k):TECH.find(x=>'T'+x.id===k)})).filter(x=>x.q),
  g={};
  items.forEach(x=>(g[x.q.sub]=g[x.q.sub]||[]).push(x));
  view(`<h1>Saved Questions</h1>${items.length?Object.entries(g).map(([s,l])=>`<h3>${s}</h3>
  ${l.map(({k,q})=>q.o?`<div class="card">
  <b>${esc(q.q)}</b>
  ${q.o.map((o,j)=>`<button class="opt" onclick="bmPick
    (this,${q.a},${j})">${'ABCD'[j]}. ${esc(o)}</button>`).join('')}<p class="sm" hidden><i>${esc(q.e)}</i></p>
    ${bmBtn(k,1)}</div>`:`<div class="card">${techCard(q).replace(/<div class="row">.*?<\/div>/,'')}
    ${bmBtn(k,1)}</div>`).join('')}`).join(''):
    '<div class="card">Nothing saved yet. Use ☆ Save on technical questions or in test reviews.</div>'}`)};
function bmPick(b,a,j){const o=[...b.parentNode.querySelectorAll('.opt')];
  o.forEach(x=>x.disabled=true);o[a].classList.add('good');if(a!==j)o[j].classList.add('bad');
  b.parentNode.querySelector('p').hidden=false}


/* ================= PROGRESS ================= */
P.progress=()=>{layout();const S=stats(),d=Store.get('days',{}),days=[];
  for(let i=6;i>=0;i--){const x=new Date();x.setDate(x.getDate()-i);
    const k=x.toISOString().slice(0,10);days.push([k.slice(5),d[k]||{s:0,q:0,c:0}])}
  const wk=days.reduce((s,x)=>s+x[1].q,0),cut=Date.now()-30*864e5,mt=S.tests.filter(t=>new Date(t.date)>cut);
  const mA=mt.reduce((s,t)=>s+t.items.filter(i=>i.st!=='u').length,0),
  mC=mt.reduce((s,t)=>s+t.items.filter(i=>i.st==='c').length,0);
  const sess=Object.values(d).reduce((s,x)=>s+x.s,0);
  view(`<h1>Progress Tracker</h1><div class="grid4"><div class="card stat"><b>${streak()} 🔥</b>
  <span>Study streak (days)</span></div><div class="card stat"><b>${sess}</b><span>Total study sessions</span></div>
  <div class="card stat"><b>${wk}</b><span>Questions this week</span></div><div class="card stat"><b>${pct(mC,mA)}%</b>
  <span>Accuracy, last 30 days</span></div></div>
  <div class="card"><h3>Daily practice (last 7 days)</h3>
  <table>${days.map(([k,v])=>`<tr><td>${k}</td>
  <td>${v.s} session(s)</td><td>${v.q} questions</td><td>${pct(v.c,v.q)}%</td></tr>`).join('')}</table></div>
  <div class="card"><h3>Accuracy trend (per test)</h3>
  ${S.tests.length?'<canvas id="c1"></canvas>':'<p class="muted">No tests yet.</p>'}</div>
  <div class="card"><h3>Subject-wise accuracy (all time)</h3>
  ${Object.entries(S.sub).map(([s,v])=>`<p class="sm">${s}: ${pct(v.c,v.a)}%</p>
  ${meter(pct(v.c,v.a))}`).join('')||'<p class="muted">No data yet.</p>'}</div>`);
  if(S.tests.length)chart('c1',{type:'line',
    data:{labels:S.tests.map((_,i)=>'Test '+(i+1)),datasets:
      [{label:'Accuracy %',data:S.tests.map(t=>pct(t.items.filter(i=>i.st==='c').length,
        t.items.filter(i=>i.st!=='u').length)),borderColor:'#5b3fd1',tension:.3}]},options:{scales:{y:{min:0,max:100}}}})};


/* ================= READINESS ================= */
P.readiness=()=>{layout();const R=readiness(),st=R.parts.filter(p=>p[1]>=70),wk=R.parts.filter(p=>p[1]<50);
  const tip={'Aptitude':'Take more timed aptitude tests.',
    'Technical knowledge':'Mark technical questions as understood after studying them.',
    'Coding practice':'Solve coding problems and mark them solved.',
    'Verbal ability':'Practise the Verbal Ability subject.','Mock interview':'Answer HR mock questions.'};
  view(`<h1>Placement Readiness</h1><div class="card">
    <div class="big">${R.score}/100</div>${meter(R.score)}
    <p class="note">This is an <b>estimated practice-readiness indicator</b> calculated from your recorded activity.
     It is not a prediction of actual placement selection.</p></div>
  <div class="card"><table><tr><th>Area</th><th>Score</th><th>Weight</th></tr>
  ${R.parts.map(p=>`<tr><td>${p[0]}</td><td>${p[1]}%</td><td>${p[2]}%</td></tr>`).join('')}</table></div>
  <div class="grid2"><div class="card">
  <h3 class="good">Strengths</h3>
  ${st.map(p=>`<p>• ${p[0]} (${p[1]}%)</p>`).join('')||'<p class="muted">None yet (≥70% needed).</p>'}</div>
  <div class="card"><h3 class="bad">Weaknesses &amp; actions</h3>
  ${wk.map(p=>`<p>• <b>${p[0]}</b> (${p[1]}%) – ${tip[p[0]]}</p>`).join('')||'<p class="muted">None.</p>'}</div></div>`)};
document.addEventListener('DOMContentLoaded',()=>{try{P[document.body.dataset.page]()}catch(e){console.error(e);
  document.body.insertAdjacentHTML('afterbegin','<p class="err">Something went wrong: '+esc(e.message)+'</p>')}});
