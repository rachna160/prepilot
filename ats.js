/* ATS Resume Tracker – registers P.ats (uses helpers from app.js and storage.js).
   Resume text is read in the browser only; it is NOT stored or uploaded. */

// Skills we look for in a job description (edit this list freely)
const ATS_SKILLS=['javascript','typescript','python','java','c++','c#','sql','mysql','mongodb','postgresql','html','css','react','angular','vue','node.js','express','django','flask','spring boot','php','git','github','docker','kubernetes','aws','azure','linux','rest api','data structures','algorithms','oop','dbms','operating systems','computer networks','machine learning','deep learning','nlp','tensorflow','pytorch','pandas','numpy','excel','power bi','tableau','statistics','data analysis','data visualization','agile','scrum','jira','ci/cd','devops','android','communication','teamwork','problem solving','leadership'];
// Common words ignored when picking extra keywords
const ATS_STOP=new Set('the and for with you your are will our this that from have has not but all can any use using work working experience years year team role job ability strong good knowledge skills required preferred responsibilities candidate looking must including etc their they who also able such more other new about into when what where which while should would could'.split(' '));

const atsEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
// True if `term` appears as a whole word/phrase (handles c++, c#, node.js)
const atsHas=(text,term)=>new RegExp('(^|[^a-z0-9+#])'+atsEsc(term)+'($|[^a-z0-9+#])').test(text);

/* Reads text from a PDF (PDF.js) or DOCX (Mammoth.js) file */
async function atsExtract(file){
  const ext=file.name.split('.').pop().toLowerCase(),buf=await file.arrayBuffer();
  if(ext==='pdf'){
    if(typeof pdfjsLib==='undefined')throw new Error('PDF.js could not load (check your internet connection).');
    pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const pdf=await pdfjsLib.getDocument({data:buf}).promise;let out='';
    for(let i=1;i<=pdf.numPages;i++){const c=await(await pdf.getPage(i)).getTextContent();out+=c.items.map(x=>x.str).join(' ')+'\n'}
    return out;
  }
  if(ext==='docx'){
    if(typeof mammoth==='undefined')throw new Error('Mammoth.js could not load (check your internet connection).');
    return (await mammoth.extractRawText({arrayBuffer:buf})).value;
  }
  throw new Error('Only PDF and DOCX files are supported.');
}

/* Rule-based scoring. Score = weighted average of:
   required-skills match (50%) + other JD keywords match (30%) + resume sections found (20%).
   If a part has no data (e.g. no known skills in the JD) it is skipped and weights are rescaled. */
function atsAnalyse(resume,jd){
  const r=resume.toLowerCase(),j=jd.toLowerCase();
  const req=ATS_SKILLS.filter(s=>atsHas(j,s)),mSk=req.filter(s=>atsHas(r,s)),xSk=req.filter(s=>!mSk.includes(s));
  // Extra keywords = words repeated at least twice in the job description
  const freq={};(j.match(/[a-z][a-z+#.]{3,}/g)||[]).forEach(w=>{w=w.replace(/\.$/,'');if(!ATS_STOP.has(w))freq[w]=(freq[w]||0)+1});
  const kws=Object.keys(freq).filter(w=>freq[w]>=2&&!req.includes(w)&&!req.some(s=>s.includes(w))).sort((a,b)=>freq[b]-freq[a]).slice(0,15);
  const mKw=kws.filter(w=>atsHas(r,w)),xKw=kws.filter(w=>!mKw.includes(w));
  const secs={Education:/\beducation\b/.test(r),Skills:/\bskills?\b/.test(r),Projects:/\bprojects?\b/.test(r),Experience:/\b(experience|internship)\b/.test(r)};
  const found=Object.values(secs).filter(Boolean).length;
  const skill=req.length?pct(mSk.length,req.length):null,kw=kws.length?pct(mKw.length,kws.length):null,sec=pct(found,4);
  const parts=[[skill,50],[kw,30],[sec,20]].filter(p=>p[0]!==null);
  const score=Math.round(parts.reduce((s,p)=>s+p[0]*p[1],0)/parts.reduce((s,p)=>s+p[1],0));
  const words=resume.split(/\s+/).filter(Boolean).length,tips=[];
  if(xSk.length)tips.push('Missing skills from the job description: '+xSk.join(', ')+'. Add them only if you genuinely have them, in Skills or Project bullets.');
  if(xKw.length)tips.push('Consider using these job-description terms where truthful: '+xKw.slice(0,6).join(', ')+'.');
  Object.keys(secs).filter(s=>!secs[s]).forEach(s=>tips.push('No "'+s+'" section detected – add a clearly labelled '+s+' heading.'));
  if(words<150)tips.push('Resume text is short ('+words+' words). Add detail on projects and achievements.');
  if(words>1000)tips.push('Resume is long ('+words+' words). Aim for one page for fresher resumes.');
  if(!/\d/.test(resume))tips.push('Add measurable results (numbers, percentages, counts) to your bullet points.');
  if(!req.length)tips.push('No known skills were detected in the job description; the score relies on keywords and sections only.');
  if(!tips.length)tips.push('Good match. Tailor wording to each job and keep formatting simple.');
  return{score,skill,kw,sec,req,mSk,xSk,kws,mKw,xKw,secs,tips,words};
}

const atsChips=(a,c)=>a.length?a.map(x=>`<span class="chip ${c}">${esc(x)}</span>`).join(''):'<span class="muted sm">None</span>';

/* Validates input, extracts text, runs analysis, saves it to LocalStorage */
async function atsRun(){
  const f=$('#cv').files[0],jd=$('#jd').value.trim(),msg=$('#atsmsg');msg.className='err';
  if(!f)return msg.textContent='Please choose a PDF or DOCX resume.';
  if(!/\.(pdf|docx)$/i.test(f.name))return msg.textContent='Only .pdf and .docx files are supported.';
  if(f.size>5*1024*1024)return msg.textContent='File is larger than 5 MB.';
  if(jd.split(/\s+/).filter(Boolean).length<30)return msg.textContent='Paste a job description of at least 30 words.';
  msg.className='muted';msg.textContent='Reading resume…';
  try{
    const text=await atsExtract(f);
    if(text.trim().length<50)throw new Error('Almost no text found (scanned/image resume?). Use a text-based file.');
    const rec=atsAnalyse(text,jd);rec.file=f.name;rec.date=new Date().toISOString();
    const all=Store.get('ats',[]);all.push(rec);Store.set('ats',all);
    msg.textContent='';atsHist();atsShow(all.length-1);
  }catch(e){msg.className='err';msg.textContent='Error: '+e.message}
}

/* Draws the dashboard for saved analysis number i */
function atsShow(i){
  const r=Store.get('ats',[])[i];if(!r)return;
  const bar=(l,v)=>`<div><p class="sm">${l}: ${v===null?'n/a':v+'%'}</p>${meter(v||0)}</div>`;
  $('#atsout').innerHTML=`<div class="card"><h3>${esc(r.file)} <span class="muted sm">${fmtD(r.date)}</span></h3><div class="big">${r.score}%</div>${meter(r.score)}
  <p class="muted sm">Estimated ATS-style score from a transparent rule-based formula (skills 50% + keywords 30% + sections 20%). It is NOT a score from any company's real ATS.</p>
  <div class="grid3">${bar('Required skills',r.skill)}${bar('Other keywords',r.kw)}${bar('Sections',r.sec)}</div></div>
  <div class="grid2"><div class="card"><h4>Required skills</h4><p class="sm">Matched</p>${atsChips(r.mSk,'ok')}<p class="sm">Missing</p>${atsChips(r.xSk,'no')}</div>
  <div class="card"><h4>Other job-description keywords</h4><p class="sm">Matched</p>${atsChips(r.mKw,'ok')}<p class="sm">Missing</p>${atsChips(r.xKw,'no')}</div></div>
  <div class="card"><h4>Resume sections</h4>${Object.entries(r.secs).map(([s,v])=>`<span class="chip ${v?'ok':'no'}">${v?'✔':'✖'} ${s}</span>`).join('')}</div>
  <div class="card"><h4>Suggestions</h4><ul>${r.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul><button class="btn" onclick="atsDownload(${i})">⬇ Download report</button></div>`;
  $('#atsout').scrollIntoView({behavior:'smooth'});
}

/* Lists saved analyses (newest first) */
function atsHist(){
  const all=Store.get('ats',[]);
  $('#atshist').innerHTML=all.length?all.map((r,i)=>`<div class="hist"><span>${esc(r.file)} · ${fmtD(r.date)} · <b>${r.score}%</b></span><span><button class="btn ghost sm" onclick="atsShow(${i})">View</button> <button class="btn ghost sm" onclick="atsDel(${i})">Delete</button></span></div>`).reverse().join(''):'<p class="muted">No analyses yet.</p>';
}
function atsDel(i){if(!confirm('Delete this analysis?'))return;const a=Store.get('ats',[]);a.splice(i,1);Store.set('ats',a);$('#atsout').innerHTML='';atsHist()}

/* Downloads a plain-text report */
function atsDownload(i){
  const r=Store.get('ats',[])[i],L=['PrepPilot – ATS Resume Analysis','File: '+r.file,'Date: '+new Date(r.date).toLocaleString(),'',
  'Estimated ATS-style score: '+r.score+'% (rule-based estimate, not a real ATS score)','Required skills match: '+(r.skill===null?'n/a':r.skill+'%'),'Keyword match: '+(r.kw===null?'n/a':r.kw+'%'),'Sections: '+r.sec+'%','',
  'Matched skills: '+(r.mSk.join(', ')||'none'),'Missing skills: '+(r.xSk.join(', ')||'none'),'Matched keywords: '+(r.mKw.join(', ')||'none'),'Missing keywords: '+(r.xKw.join(', ')||'none'),'',
  'Sections found: '+Object.entries(r.secs).map(([s,v])=>s+(v?' ✔':' ✖')).join(', '),'','Suggestions:',...r.tips.map(t=>'- '+t)];
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([L.join('\n')],{type:'text/plain'}));
  a.download='ATS-report-'+r.date.slice(0,10)+'.txt';a.click();URL.revokeObjectURL(a.href);
}

P.ats=()=>{layout();
  view(`<h1>ATS Resume Tracker</h1><div class="note">Estimated ATS-style keyword matching. Your resume is read in your browser and is not uploaded or stored; only the analysis results are saved on this device.</div>
  <div class="card"><label>Resume (PDF or DOCX, max 5 MB)<input type="file" id="cv" accept=".pdf,.docx"></label><br><label>Job description<textarea id="jd" rows="8" placeholder="Paste the full job description here…"></textarea></label><p id="atsmsg" class="err"></p><button class="btn" onclick="atsRun()">Analyse resume</button></div>
  <div id="atsout"></div><div class="card"><h3>Previous analyses</h3><div id="atshist"></div></div>`);atsHist()};
