/* AI Career Advisor – registers P.advisor.
   MODE: leave ADVISOR_API_URL empty for DEMO MODE (rule-based templates, NOT an AI model).
   To use a real AI model, build your own backend that holds the API key and set its URL here.
   Expected contract: POST {messages, profile, ats} -> {reply:"text"}. Never put API keys in this file. */
const ADVISOR_API_URL='';

const ROADMAPS={
'Software Developer':{skills:['Programming (Java/C++/Python)','Data structures & algorithms','OOP','DBMS & SQL','OS & networks basics'],order:['Programming fundamentals','OOP concepts','Data structures','Algorithms & complexity','SQL & DBMS','Git & GitHub','Build 2–3 projects','System design basics'],tools:['VS Code','Git/GitHub','Online coding practice platforms'],projects:['Library management app','Expense tracker with a database','REST API with authentication']},
'Frontend Developer':{skills:['HTML & CSS','JavaScript','A framework such as React','Responsive design','Git'],order:['HTML & CSS','JavaScript fundamentals','DOM & async JavaScript','Responsive layouts','A framework (React)','Working with APIs','Performance basics'],tools:['VS Code','Git','Browser DevTools','Figma (basic)'],projects:['Portfolio website','Weather app using a public API','Todo app with React']},
'Backend Developer':{skills:['A backend language (Java/Node.js/Python)','SQL & NoSQL','REST APIs','Authentication','Git'],order:['Language fundamentals','HTTP & REST','Databases & SQL','Build APIs','Authentication & security basics','Deployment basics','Caching & scaling concepts'],tools:['Postman','Git','Docker (basic)','A SQL database'],projects:['Blog API with login','URL shortener','Inventory management backend']},
'Data Analyst':{skills:['Excel','SQL','Statistics','Python (pandas)','Data visualization'],order:['Excel & spreadsheets','SQL queries','Statistics basics','Python with pandas/NumPy','Visualization (Power BI/Tableau/matplotlib)','Storytelling with data','Case-study projects'],tools:['Excel','SQL','Power BI or Tableau','Jupyter Notebook'],projects:['Sales dashboard','Exploratory analysis of a public dataset','SQL case study']},
'Data Scientist':{skills:['Python','Statistics & probability','Machine learning','SQL','Data visualization'],order:['Python & NumPy/pandas','Statistics & probability','Data cleaning & EDA','ML algorithms (scikit-learn)','Model evaluation','Deployment basics','End-to-end projects'],tools:['Jupyter','scikit-learn','pandas','Git'],projects:['Price prediction model','Customer churn analysis','Classification with model comparison']},
'AI/ML Engineer':{skills:['Python','Linear algebra & calculus basics','Machine learning','Deep learning','MLOps basics'],order:['Python & math foundations','Classical ML','Deep learning (PyTorch/TensorFlow)','NLP or computer vision','Model deployment','Experiment tracking','Research-style projects'],tools:['PyTorch or TensorFlow','scikit-learn','Git','Docker (basic)'],projects:['Image classifier','Text sentiment model','Small model served through an API']},
'Business Analyst':{skills:['Excel & SQL','Requirement gathering','Documentation','Communication','Process modelling'],order:['Business fundamentals','Excel & SQL','Requirement documentation','Process flows (UML/BPMN basics)','Dashboards','Agile basics','Case studies'],tools:['Excel','SQL','Power BI','Jira (basic)'],projects:['Requirements document for a sample app','KPI dashboard','Process-improvement case study']}
};
// Words that map a message to a role
const ROLE_ALIAS=[[/front.?end/,'Frontend Developer'],[/back.?end/,'Backend Developer'],[/data analyst/,'Data Analyst'],[/data scien/,'Data Scientist'],[/\b(ml|ai|machine learning)\b/,'AI/ML Engineer'],[/business analyst/,'Business Analyst'],[/(software|developer|sde)/,'Software Developer']];
const advProfile=()=>Store.get('profile',{});
const advAts=()=>{const a=Store.get('ats',[]);return a[a.length-1]};
const advRole=t=>{const m=ROLE_ALIAS.find(x=>x[0].test(t.toLowerCase()));return m?m[1]:(advProfile().role||'Software Developer')};

/* Roadmap as [title, items[]] sections – used by both chat and the Roadmap tab */
function rmSections(role){const R=ROADMAPS[role];return[['Skills to learn',R.skills],['Topics in learning order',R.order.map((x,i)=>(i+1)+'. '+x)],['Tools & technologies',R.tools],['Practical projects',R.projects],
['Recommended practice',['Practise a little every day; revise fundamentals weekly','Use PrepPilot aptitude and technical sections']],['Portfolio',['Host projects on GitHub with clear README files','Keep a short demo or screenshots for each project']],
['Internship preparation',['Prepare an ATS-friendly resume (use the ATS Resume Tracker)','Apply through official company career pages and your college placement cell']],['Interview preparation',['Practise HR and technical questions in Mock Interview','Revise core subjects for the role']]]}
const rmText=role=>'Roadmap: '+role+'\n\n'+rmSections(role).map(([t,a])=>t+':\n'+a.map(x=>(/^\d/.test(x)?'':'• ')+x).join('\n')).join('\n\n');

/* DEMO ENGINE: keyword/intent rules and templates. This is not AI and uses no live data. */
function advDemo(text){
  const t=text.toLowerCase(),p=advProfile(),ats=advAts(),role=advRole(t);
  if(/rewrite|bullet/.test(t)){
    const raw=text.replace(/^[^:]*:/,'').trim();
    if(raw===text.trim()||raw.split(/\s+/).length<4)return 'Send it like: "Rewrite: worked on a website for college fest". I apply a simple template (stronger verb + reminder to add tools and results).';
    const strong={'worked on':'Developed','responsible for':'Managed','helped':'Supported','made':'Built','did':'Completed'};let out=raw;
    for(const k in strong)if(out.toLowerCase().startsWith(k)){out=strong[k]+out.slice(k.length);break}
    return 'Template-based rewrite:\n• '+out.charAt(0).toUpperCase()+out.slice(1)+'\n\nTo strengthen it: start with an action verb, name the tools used, and add a real measurable result (only if true).'}
  if(/roadmap|become|career path|how to learn|what.*learn/.test(t))return rmText(role);
  if(/summary|objective/.test(t))return 'Template for your resume summary (edit with your real details):\n"'+(p.degree||'[Degree]')+' student'+(p.year?' ('+p.year+')':'')+' skilled in '+(p.skills||'[your skills]')+', seeking a '+(p.role||'[target role]')+' role. Built projects in [area] and eager to contribute and learn."';
  if(/ats|resume|cv|keyword/.test(t)){
    if(!ats)return 'No ATS analysis found yet. Run the ATS Resume Tracker first and I can use its results.\nGeneral resume tips: use standard headings (Education, Skills, Projects, Experience), keep one page, use action verbs with measurable results, and mirror truthful keywords from the job description.';
    return 'Using your latest ATS analysis ('+ats.file+', estimated score '+ats.score+'%):\n• Missing skills: '+(ats.xSk.join(', ')||'none')+'\n• Missing keywords: '+(ats.xKw.slice(0,6).join(', ')||'none')+'\n• Top suggestion: '+ats.tips[0]+'\nAdd missing items only if you genuinely have the skill.'}
  if(/interview|hr question|technical question/.test(t)){
    const hr=shuffle(HR).slice(0,3),te=shuffle(TECH).slice(0,2);
    return 'Practice questions (curated, not official) for '+role+':\n'+hr.concat(te).map((q,i)=>(i+1)+'. '+q.q).join('\n')+'\n\nTip: structure answers as situation → action → result. Use the Interview tab for sample answers.'}
  if(/cover letter|email/.test(t))return 'Template (replace brackets):\nSubject: Application for [Role]\nDear [Hiring Manager],\nI am '+(p.degree||'[degree]')+' student with skills in '+(p.skills||'[skills]')+'. I am interested in the [Role] position because [specific reason]. My project [name] shows [relevant skill]. I have attached my resume and would welcome the chance to discuss.\nRegards, [Name]';
  if(/linkedin|github|portfolio/.test(t))return 'General tips:\n• LinkedIn: clear headline with your target role, a short summary, projects and skills listed.\n• GitHub: pinned repositories with README files, screenshots and setup steps; commit regularly.\n• Portfolio: 3–4 quality projects beat many unfinished ones.';
  if(/salary|package|ctc|opening|vacanc|internship|placement (stat|rate)|hiring/.test(t))return 'I cannot provide verified salary figures, job openings, internship listings or placement statistics – that would need live, trustworthy data, and I will not invent it. Please check official company career pages, your college placement cell and verified job portals.';
  if(/communication|english|speak/.test(t))return 'General tips: practise answering aloud for 2 minutes daily, record yourself, learn to structure answers (point → example → result), and read technical articles to build vocabulary.';
  if(/plan|daily|week|schedule/.test(t))return 'Open the Daily Plan tab for today\'s tasks based on your '+(p.role||'target')+' roadmap.\nGeneral weekly rhythm: 4 days learning, 1 day project, 1 day aptitude/interview practice, 1 day revision.';
  return 'I am a demo-mode assistant. I can help with: roadmaps ("roadmap for data analyst"), your ATS result, interview questions, resume summary or bullet rewriting, cover-letter template, LinkedIn/GitHub tips and communication tips.'+(p.role?'':'\nTip: fill in your Profile for more personal answers.');
}

/* Gets a reply: real backend if configured, otherwise demo engine */
async function advReply(msgs,text){
  if(ADVISOR_API_URL){
    try{const r=await fetch(ADVISOR_API_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:msgs.map(m=>({role:m.r==='u'?'user':'assistant',content:m.t})),profile:advProfile(),ats:advAts()||null})});
      if(!r.ok)throw new Error('HTTP '+r.status);const d=await r.json();if(!d.reply)throw new Error('No reply field');return{t:d.reply,tag:'AI backend reply (unverified)'}
    }catch(e){return{t:'Backend unavailable ('+e.message+'). Using demo mode:\n\n'+advDemo(text),tag:'Demo reply · general advice'}}}
  return{t:advDemo(text),tag:'Demo reply · general advice'};
}

/* ---------- Chat with saved history ---------- */
let ACH=null;
const advChats=()=>Store.get('chats',[]);
function advNew(){ACH={id:Date.now(),title:'New chat',msgs:[{r:'b',t:'Hi! I am the PrepPilot career advisor ('+(ADVISOR_API_URL?'connected to your backend':'demo mode – rule-based, not AI')+'). Ask about resumes, roadmaps, interviews or projects.',tag:'PrepPilot'}]};advChatUI()}
function advOpen(id){ACH=advChats().find(c=>c.id===id)||ACH;advChatUI()}
function advDel(id){if(!confirm('Delete this conversation?'))return;Store.set('chats',advChats().filter(c=>c.id!==id));if(ACH&&ACH.id===id)advNew();else advChatUI()}
function advSave(){const a=advChats(),i=a.findIndex(c=>c.id===ACH.id);if(i<0)a.unshift(ACH);else a[i]=ACH;Store.set('chats',a)}
async function advSend(preset){
  const box=$('#cin'),text=(preset||box.value).trim();if(!text)return;
  if(text.length>1000){alert('Please keep messages under 1000 characters.');return}
  if(ACH.title==='New chat')ACH.title=text.slice(0,30);
  ACH.msgs.push({r:'u',t:text});advSave();advChatUI();
  const rep=await advReply(ACH.msgs,text);ACH.msgs.push({r:'b',t:rep.t,tag:rep.tag});advSave();advChatUI();
}
function advChatUI(){
  if(!ACH)return advNew();
  const chats=advChats();
  $('#advbody').innerHTML=`<div class="chatwrap"><div class="card"><button class="btn sm" onclick="advNew()">+ New chat</button>${chats.map(c=>`<div class="citem ${c.id===ACH.id?'on':''}"><a href="#" onclick="advOpen(${c.id});return false">${esc(c.title)}</a><button class="x" title="Delete" onclick="advDel(${c.id})">✕</button></div>`).join('')||'<p class="muted sm">No saved chats yet.</p>'}</div>
  <div class="card"><div class="msgs" id="msgs">${ACH.msgs.map(m=>`<div class="msg ${m.r}"><small>${m.r==='u'?'You':esc(m.tag||'Demo reply')}</small>${esc(m.t).replace(/\n/g,'<br>')}</div>`).join('')}</div>
  <div class="row"><button class="btn ghost sm" onclick="advSend('Roadmap for ${esc(advProfile().role||'Data Analyst')}')">Roadmap</button><button class="btn ghost sm" onclick="advSend('Review my ATS result')">My ATS result</button><button class="btn ghost sm" onclick="advSend('Give me interview questions')">Interview questions</button></div>
  <div class="row"><input id="cin" placeholder="Ask about resumes, roadmaps, interviews…" onkeydown="if(event.key==='Enter')advSend()"><button class="btn" onclick="advSend()">Send</button></div></div></div>`;
  const m=$('#msgs');m.scrollTop=m.scrollHeight;
}

/* ---------- Profile ---------- */
const roleOpts=s=>Object.keys(ROADMAPS).map(r=>`<option ${r===s?'selected':''}>${r}</option>`).join('');
function advProfileUI(){const p=advProfile();
  $('#advbody').innerHTML=`<div class="card"><h3>Your profile</h3><p class="muted sm">Saved on this device only; used to personalise advice.</p><div class="grid2">
  <label>Degree / branch<input id="pd" value="${esc(p.degree||'')}" placeholder="B.Tech CSE"></label><label>Year / semester<input id="py" value="${esc(p.year||'')}" placeholder="3rd year"></label>
  <label>Technical skills (comma separated)<input id="ps" value="${esc(p.skills||'')}" placeholder="Python, SQL"></label><label>Interests<input id="pi" value="${esc(p.interests||'')}"></label>
  <label>Career goal<input id="pg" value="${esc(p.goal||'')}"></label><label>Experience level<select id="pl">${['Beginner','Intermediate','Advanced'].map(l=>`<option ${p.level===l?'selected':''}>${l}</option>`).join('')}</select></label>
  <label>Preferred role<select id="pr">${roleOpts(p.role)}</select></label></div><p id="perr" class="err"></p><button class="btn" onclick="advSaveProfile()">Save profile</button></div>`}
function advSaveProfile(){const g=i=>$('#'+i).value.trim(),p={degree:g('pd'),year:g('py'),skills:g('ps'),interests:g('pi'),goal:g('pg'),level:g('pl'),role:g('pr')};
  if(!p.degree||!p.skills)return $('#perr').textContent='Degree and technical skills are required.';Store.set('profile',p);$('#perr').className='good';$('#perr').textContent='Profile saved ✔'}

/* ---------- Roadmap generator ---------- */
function advRoadmapUI(){$('#advbody').innerHTML=`<div class="card"><div class="row"><select id="rr" style="max-width:260px">${roleOpts(advProfile().role)}</select><button class="btn" onclick="advRoadmapShow()">Generate roadmap</button></div><p class="muted sm">General guidance, not tied to any specific job market data.</p></div><div id="rmout"></div>`;advRoadmapShow()}
function advRoadmapShow(){const r=$('#rr').value;$('#rmout').innerHTML=rmSections(r).map(([t,a])=>`<div class="card"><h4>${t}</h4><ul>${a.map(x=>`<li>${esc(x.replace(/^\d+\.\s/,''))}</li>`).join('')}</ul></div>`).join('')}

/* ---------- Interview advisor ---------- */
function advInterviewUI(){$('#advbody').innerHTML=`<div class="note">Sample answers are illustrative templates, not an evaluation by a human or professional. Questions are curated, not official.</div><div class="card"><div class="grid2"><label>Company (optional)<select id="ic"><option value="">Any</option>${COMPANIES.map(c=>`<option>${c.n}</option>`).join('')}</select></label></div><button class="btn" onclick="advInterviewGen()">Generate questions</button></div><div id="iout"></div>`}
function advInterviewGen(){const c=COMPANIES.find(x=>x.n===$('#ic').value),pool=c?TECH.filter(q=>c.focus.includes(q.sub)):TECH;
  $('#iout').innerHTML=(c?`<div class="card">Suggested technical focus for ${c.n}: <b>${c.focus.join(', ')}</b> (curated, not official).</div>`:'')+'<div class="card"><h3>Technical</h3>'+shuffle(pool).slice(0,5).map(q=>`<details><summary>${esc(q.q)}</summary><p>${esc(q.a)}</p></details>`).join('')+'</div><div class="card"><h3>HR</h3>'+shuffle(HR).slice(0,5).map(h=>`<details><summary>${esc(h.q)}</summary><p><b>Sample:</b> ${esc(h.s)}</p><p class="sm"><b>Why it works:</b> it covers key points (${h.k.join(', ')}), gives an example and stays concise. A weak answer is vague, memorised or has no example.</p></details>`).join('')+'</div>'}

/* ---------- Daily guidance ---------- */
function advDailyUI(){
  const R=ROADMAPS[advProfile().role||'Software Developer'],d=new Date().getDay(),tasks=['Learn: '+R.order[d%R.order.length],'Practise: 10 aptitude questions (Aptitude page)','Interview: answer one HR question aloud','Project: work on "'+R.projects[d%R.projects.length]+'"'];
  const all=Store.get('tasks',{}),done=all[today()]||[],week=Object.entries(all).filter(([k])=>k>=new Date(Date.now()-6*864e5).toISOString().slice(0,10)).reduce((s,[,v])=>s+v.filter(Boolean).length,0);
  $('#advbody').innerHTML=`<div class="card"><h3>Today's goals ${advProfile().role?'':'<span class="muted sm">(set a role in Profile)</span>'}</h3>${tasks.map((t,i)=>`<p><label style="color:inherit"><input type="checkbox" style="width:auto" ${done[i]?'checked':''} onchange="advTask(${i},this.checked)"> ${esc(t)}</label></p>`).join('')}${meter(pct(done.filter(Boolean).length,tasks.length))}<p class="muted sm">${done.filter(Boolean).length}/${tasks.length} done today · ${week} tasks completed in the last 7 days</p></div>
  <div class="card"><h3>Weekly plan</h3><table>${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((n,i)=>`<tr><td>${n}</td><td>${esc(R.order[i%R.order.length])}</td></tr>`).join('')}</table></div>`}
function advTask(i,v){const all=Store.get('tasks',{}),a=all[today()]||[0,0,0,0];a[i]=v;all[today()]=a;Store.set('tasks',all);advDailyUI()}

P.advisor=()=>{layout();
  view(`<h1>AI Career Advisor</h1><div class="note">${ADVISOR_API_URL?'Connected to your configured backend. AI replies are unverified general advice.':'<b>Demo mode:</b> replies come from a rule-based engine with templates – it is <b>not</b> an AI model. A real AI model needs a secure backend (set ADVISOR_API_URL in js/advisor.js). It never provides job openings, salaries or placement statistics.'}</div>
  <div class="tabs">${[['chat','Chat'],['profile','Profile'],['roadmap','Roadmap'],['interview','Interview'],['daily','Daily plan']].map(([k,n])=>`<button class="btn ghost sm" data-t="${k}" onclick="advTab('${k}')">${n}</button>`).join('')}</div><div id="advbody"></div>`);advTab('chat')};
function advTab(t){document.querySelectorAll('.tabs .btn').forEach(b=>b.classList.toggle('on',b.dataset.t===t));({chat:advChatUI,profile:advProfileUI,roadmap:advRoadmapUI,interview:advInterviewUI,daily:advDailyUI})[t]()}
