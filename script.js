/* ============================================================
   PROJECT RESTART 2026 — APPLICATION SCRIPT
   Pure vanilla JS · No frameworks · Offline-capable
   ============================================================ */
'use strict';

/* §1 UTILITIES */
function uid()     { return Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
function now()     { return new Date().toISOString(); }
function today()   { return new Date().toISOString().split('T')[0]; }
function el(id)    { return document.getElementById(id); }
function qs(s,p)   { return (p||document).querySelector(s); }
function qsa(s,p)  { return [...(p||document).querySelectorAll(s)]; }
function clamp(v,lo,hi){ return Math.max(lo,Math.min(hi,v)); }
function esc(str)  { if(str==null)return''; const d=document.createElement('div'); d.textContent=String(str); return d.innerHTML; }
function formatDate(d){ if(!d)return''; return new Date(d+'T00:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}); }
function formatDateShort(d){ if(!d)return''; return new Date(d+'T00:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}); }
function formatTime(d){ return d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',hour12:true}); }
function getDayName(d){ return new Date(d+'T00:00:00').toLocaleDateString('en-US',{weekday:'short'}); }
function isOverdue(d){ return !!d && d<today(); }
function daysUntil(d){ if(!d)return null; return Math.ceil((new Date(d+'T00:00:00')-new Date(today()+'T00:00:00'))/86400000); }
function lastNDays(n){ const a=[]; for(let i=n-1;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);a.push(d.toISOString().split('T')[0]);} return a; }

function parseMarkdown(md){
  if(!md)return'';
  return md.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/^### (.+)$/gm,'<h3>$1</h3>').replace(/^## (.+)$/gm,'<h2>$1</h2>').replace(/^# (.+)$/gm,'<h1>$1</h1>')
    .replace(/\*\*\*(.+?)\*\*\*/g,'<strong><em>$1</em></strong>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>')
    .replace(/`(.+?)`/g,'<code>$1</code>').replace(/^> (.+)$/gm,'<blockquote>$1</blockquote>').replace(/^---$/gm,'<hr/>')
    .replace(/^\- (.+)$/gm,'<li>$1</li>').replace(/^\d+\. (.+)$/gm,'<li>$1</li>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/\n{2,}/g,'</p><p>').replace(/\n/g,'<br>');
}

/* §2 CONSTANTS */
const ICONS = {
  dashboard:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
  tasks:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>`,
  habits:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 014-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 01-4 4H3"/></svg>`,
  pomodoro:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  notes:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
  goals:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
  calendar:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  study:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>`,
  journal:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
  stats:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
  settings:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>`,
  edit:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  trash:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>`,
  play:`<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
  pause:`<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`,
  reset:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12a9 9 0 109-9M3 3v5h5"/></svg>`,
  skip:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 4 15 12 5 20 5 4" fill="currentColor" stroke="none"/><line x1="19" y1="5" x2="19" y2="19"/></svg>`,
};

const QUOTES = [
  {text:"The secret of getting ahead is getting started.",author:"Mark Twain"},
  {text:"It does not matter how slowly you go as long as you do not stop.",author:"Confucius"},
  {text:"Success is the sum of small efforts repeated day in and day out.",author:"Robert Collier"},
  {text:"Do one thing every day that scares you.",author:"Eleanor Roosevelt"},
  {text:"Push yourself — no one else is going to do it for you.",author:"Anonymous"},
  {text:"The only way to do great work is to love what you do.",author:"Steve Jobs"},
  {text:"Believe you can and you're halfway there.",author:"Theodore Roosevelt"},
  {text:"Small daily improvements over time lead to stunning results.",author:"Robin Sharma"},
  {text:"Discipline is choosing what you want most over what you want now.",author:"Abraham Lincoln"},
  {text:"Energy and persistence conquer all things.",author:"Benjamin Franklin"},
  {text:"A year from now you may wish you had started today.",author:"Karen Lamb"},
  {text:"Don't count the days. Make the days count.",author:"Muhammad Ali"},
  {text:"Dream big. Start small. Act now.",author:"Robin Sharma"},
  {text:"You don't have to be great to start, but you have to start to be great.",author:"Zig Ziglar"},
  {text:"Either you run the day, or the day runs you.",author:"Jim Rohn"},
  {text:"We become what we repeatedly do.",author:"Will Durant"},
  {text:"Motivation is what gets you started. Habit is what keeps you going.",author:"Jim Ryun"},
  {text:"Success is not final; failure is not fatal. It is the courage to continue.",author:"Winston Churchill"},
  {text:"Your limitation — it's only your imagination.",author:"Anonymous"},
  {text:"Great things never come from comfort zones.",author:"Anonymous"},
  {text:"Wake up with determination. Go to bed with satisfaction.",author:"George Lorimer"},
  {text:"You have power over your mind, not outside events. Realize this.",author:"Marcus Aurelius"},
  {text:"Little by little, one travels far.",author:"J.R.R. Tolkien"},
  {text:"First, solve the problem. Then, write the code.",author:"John Johnson"},
  {text:"Dream it. Wish it. Do it.",author:"Anonymous"},
  {text:"Push yourself, because no one else is going to do it for you.",author:"Anonymous"},
  {text:"The harder you work, the greater you'll feel when you achieve it.",author:"Anonymous"},
  {text:"Excellence is not a destination but a continuous journey.",author:"Brian Tracy"},
  {text:"The man who moves a mountain begins by carrying away small stones.",author:"Confucius"},
  {text:"Your future self is watching you through your memories.",author:"Aubrey de Grey"},
];

const COLOR_MAP = {violet:'#7c3aed',blue:'#2563eb',emerald:'#059669',rose:'#e11d48',amber:'#d97706',sky:'#0284c7'};

/* §3 STATE */
const State = (() => {
  const KEY = 'pr2026_v1';
  function defaults() {
    return {
      userName:'Friend', currentPage:'dashboard', theme:'dark', accentColor:'violet',
      fontSize:'normal', notifications:true, startDate:today(),
      tasks:[], habits:makeHabits(), notes:[], goals:[], events:[],
      studySessions:[], journalEntries:[], pomodoroSessions:[],
      pomodoroSettings:{workDuration:25,shortBreak:5,longBreak:15,autoBreak:true,sound:true},
    };
  }
  function makeHabits(){
    return [
      {id:uid(),name:'Study',      icon:'📚',color:'violet', target:2, unit:'hours',  logs:{},createdAt:now()},
      {id:uid(),name:'Exercise',   icon:'🏋️',color:'emerald',target:1, unit:'session',logs:{},createdAt:now()},
      {id:uid(),name:'Meditation', icon:'🧘',color:'blue',   target:10,unit:'minutes',logs:{},createdAt:now()},
      {id:uid(),name:'Reading',    icon:'📖',color:'amber',  target:30,unit:'minutes',logs:{},createdAt:now()},
      {id:uid(),name:'Sleep',      icon:'😴',color:'sky',    target:8, unit:'hours',  logs:{},createdAt:now()},
      {id:uid(),name:'Water',      icon:'💧',color:'rose',   target:8, unit:'glasses',logs:{},createdAt:now()},
    ];
  }
  let _d = {};
  function load(){
    try {
      const raw=localStorage.getItem(KEY);
      _d = raw ? {...defaults(),...JSON.parse(raw)} : defaults();
      ['tasks','habits','notes','goals','events','studySessions','journalEntries','pomodoroSessions']
        .forEach(k=>{if(!Array.isArray(_d[k]))_d[k]=[];});
    } catch(e){ _d=defaults(); }
  }
  function save(){ try{localStorage.setItem(KEY,JSON.stringify(_d));}catch(_){} }
  function get(k){ return _d[k]; }
  function set(k,v){ _d[k]=v; save(); }
  function getAll(){ return JSON.parse(JSON.stringify(_d)); }
  function reset(){ _d=defaults(); save(); }
  return {load,save,get,set,getAll,reset};
})();

/* §4 TOAST */
const Toast = (() => {
  const ICO={success:'✓',error:'✕',warning:'⚠',info:'ℹ'};
  function show(msg,type='success',ms=3200){
    const wrap=el('toast-container');
    const t=document.createElement('div');
    t.className=`toast ${type}`;
    t.innerHTML=`<span class="toast-icon">${ICO[type]}</span><span class="toast-msg">${esc(msg)}</span>`;
    wrap.appendChild(t);
    const rm=()=>{t.classList.add('exit');setTimeout(()=>t.remove(),350);};
    setTimeout(rm,ms);
    t.addEventListener('click',rm);
  }
  return {show,success:(m,ms)=>show(m,'success',ms),error:(m,ms)=>show(m,'error',ms),
          warning:(m,ms)=>show(m,'warning',ms),info:(m,ms)=>show(m,'info',ms)};
})();

/* §5 MODAL */
const Modal = (() => {
  let _a=null;
  function open(name){
    qsa('.modal').forEach(m=>m.style.display='none');
    const m=el(`modal-${name}`); if(!m)return;
    m.style.display='block';
    el('modal-overlay').style.display='flex';
    document.body.style.overflow='hidden'; _a=name;
  }
  function close(name){
    const m=el(`modal-${name||_a}`); if(m)m.style.display='none';
    el('modal-overlay').style.display='none';
    document.body.style.overflow=''; _a=null;
  }
  function closeAll(){
    qsa('.modal').forEach(m=>m.style.display='none');
    el('modal-overlay').style.display='none';
    document.body.style.overflow=''; _a=null;
  }
  function initEvents(){
    el('modal-backdrop').addEventListener('click',closeAll);
    qsa('.modal-close').forEach(b=>b.addEventListener('click',()=>close(b.dataset.modal)));
    qsa('[data-modal].btn-ghost').forEach(b=>b.addEventListener('click',()=>close(b.dataset.modal)));
  }
  return {open,close,closeAll,initEvents};
})();

/* §6 ROUTER */
const Router = (() => {
  const TITLES={dashboard:'Dashboard',tasks:'Daily Planner',habits:'Habit Tracker',
    pomodoro:'Pomodoro Timer',notes:'Notes',goals:'Goals',calendar:'Calendar',
    study:'Study Tracker',journal:'Journal',stats:'Statistics',settings:'Settings'};
  function navigate(page){
    qsa('.page').forEach(p=>p.classList.remove('active'));
    const pg=el(`page-${page}`); if(pg)pg.classList.add('active');
    qsa('.nav-item').forEach(i=>i.classList.toggle('active',i.dataset.page===page));
    const t=el('page-title'); if(t)t.textContent=TITLES[page]||page;
    State.set('currentPage',page);
    el('sidebar').classList.remove('mobile-open');
    el('sidebar-overlay').classList.remove('visible');
    App.onPageChange(page);
  }
  function initEvents(){
    qsa('.nav-item').forEach(i=>i.addEventListener('click',e=>{e.preventDefault();navigate(i.dataset.page);}));
    el('user-avatar').addEventListener('click',()=>navigate('settings'));
  }
  return {navigate,initEvents};
})();

/* §7 CHARTS (Canvas 2D) */
const Charts = (() => {
  function css(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}
  function setupCanvas(canvas,W,H){
    const dpr=window.devicePixelRatio||1;
    canvas.width=W*dpr; canvas.height=H*dpr;
    canvas.style.width=W+'px'; canvas.style.height=H+'px';
    const ctx=canvas.getContext('2d'); ctx.scale(dpr,dpr); return ctx;
  }

  function bar(canvas,labels,values,opts={}){
    if(!canvas||!labels.length)return;
    const W=canvas.parentElement?.clientWidth||canvas.offsetWidth||320;
    const H=parseInt(canvas.style.height)||180;
    const ctx=setupCanvas(canvas,W,H);
    const pad={t:24,r:12,b:36,l:34};
    const cW=W-pad.l-pad.r, cH=H-pad.t-pad.b;
    const maxV=Math.max(...values,1);
    const accent=opts.color||css('--accent');
    const light=opts.colorLight||css('--accent-light');
    const tc=css('--text-3')||'rgba(200,200,240,0.35)';
    const bc=css('--glass-border')||'rgba(255,255,255,0.08)';

    ctx.clearRect(0,0,W,H);
    [0,.25,.5,.75,1].forEach(t=>{
      const y=pad.t+cH*(1-t);
      ctx.strokeStyle=bc; ctx.lineWidth=1; ctx.setLineDash([3,4]);
      ctx.beginPath(); ctx.moveTo(pad.l,y); ctx.lineTo(pad.l+cW,y); ctx.stroke();
      ctx.setLineDash([]);
      if(t>0){ctx.fillStyle=tc;ctx.font='9px Inter,sans-serif';ctx.textAlign='right';
        ctx.fillText(Math.round(maxV*t),pad.l-4,y+3);}
    });
    const colW=cW/(labels.length||1);
    const bW=Math.min(colW*0.55,40);
    labels.forEach((lb,i)=>{
      const v=values[i]||0, bH=(v/maxV)*cH;
      const x=pad.l+i*colW+(colW-bW)/2, y=pad.t+cH-bH;
      if(bH>0){
        const g=ctx.createLinearGradient(0,y,0,pad.t+cH);
        g.addColorStop(0,light); g.addColorStop(1,accent);
        ctx.fillStyle=g; ctx.beginPath();
        if(ctx.roundRect)ctx.roundRect(x,y,bW,bH,[4,4,0,0]); else ctx.rect(x,y,bW,bH);
        ctx.fill();
        ctx.fillStyle=tc; ctx.font='bold 9px Inter,sans-serif'; ctx.textAlign='center';
        ctx.fillText(Number.isInteger(v)?v:v.toFixed(1),x+bW/2,y-4);
      }
      ctx.fillStyle=tc; ctx.font='9px Inter,sans-serif'; ctx.textAlign='center';
      ctx.fillText(lb,x+bW/2,H-8);
    });
  }

  function hbar(canvas,labels,values,opts={}){
    if(!canvas||!labels.length)return;
    const W=canvas.parentElement?.clientWidth||canvas.offsetWidth||320;
    const rowH=34, pad={t:8,r:64,b:8,l:110};
    const H=labels.length*rowH+pad.t+pad.b;
    const ctx=setupCanvas(canvas,W,H);
    const cW=W-pad.l-pad.r, maxV=Math.max(...values,1);
    const accent=opts.color||css('--accent'), light=opts.colorLight||css('--accent-light');
    const tc=css('--text-3')||'rgba(200,200,240,0.35)';
    const bc=css('--glass-border')||'rgba(255,255,255,0.08)';
    ctx.clearRect(0,0,W,H);
    labels.forEach((lb,i)=>{
      const v=values[i]||0, bH=rowH*0.48;
      const y=pad.t+i*rowH, bY=y+(rowH-bH)/2, bW=(v/maxV)*cW;
      ctx.fillStyle=bc; ctx.beginPath();
      if(ctx.roundRect)ctx.roundRect(pad.l,bY,cW,bH,4); else ctx.rect(pad.l,bY,cW,bH);
      ctx.fill();
      if(bW>0){
        const g=ctx.createLinearGradient(pad.l,0,pad.l+cW,0);
        g.addColorStop(0,accent); g.addColorStop(1,light);
        ctx.fillStyle=g; ctx.beginPath();
        if(ctx.roundRect)ctx.roundRect(pad.l,bY,bW,bH,4); else ctx.rect(pad.l,bY,bW,bH);
        ctx.fill();
      }
      ctx.fillStyle=tc; ctx.font='11px Inter,sans-serif';
      ctx.textAlign='right'; ctx.fillText(lb,pad.l-8,bY+bH/2+4);
      ctx.font='bold 11px Inter,sans-serif'; ctx.textAlign='left';
      ctx.fillText(Number.isInteger(v)?v:v.toFixed(1),W-pad.r+6,bY+bH/2+4);
    });
  }

  function line(canvas,labels,datasets,opts={}){
    if(!canvas||!labels.length)return;
    const W=canvas.parentElement?.clientWidth||canvas.offsetWidth||320;
    const H=parseInt(canvas.style.height)||160;
    const ctx=setupCanvas(canvas,W,H);
    const pad={t:20,r:16,b:36,l:38};
    const cW=W-pad.l-pad.r, cH=H-pad.t-pad.b;
    const allV=datasets.flatMap(d=>d.values);
    const maxV=Math.max(...allV,1);
    const tc=css('--text-3')||'rgba(200,200,240,0.35)';
    const bc=css('--glass-border')||'rgba(255,255,255,0.08)';
    const bgR=css('--bg-raised')||'#141428';
    ctx.clearRect(0,0,W,H);
    [0,.5,1].forEach(t=>{
      const y=pad.t+cH*(1-t);
      ctx.strokeStyle=bc; ctx.lineWidth=1; ctx.setLineDash([4,5]);
      ctx.beginPath(); ctx.moveTo(pad.l,y); ctx.lineTo(pad.l+cW,y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle=tc; ctx.font='9px Inter,sans-serif'; ctx.textAlign='right';
      ctx.fillText(Math.round(maxV*t),pad.l-4,y+3);
    });
    datasets.forEach(ds=>{
      const color=ds.color||css('--accent');
      const n=labels.length;
      const pts=ds.values.map((v,i)=>({
        x:pad.l+(n>1?(i/(n-1))*cW:cW/2),
        y:pad.t+cH-((v||0)/maxV)*cH
      }));
      ctx.beginPath(); ctx.moveTo(pts[0].x,pad.t+cH);
      pts.forEach(p=>ctx.lineTo(p.x,p.y));
      ctx.lineTo(pts[pts.length-1].x,pad.t+cH); ctx.closePath();
      const ag=ctx.createLinearGradient(0,pad.t,0,pad.t+cH);
      ag.addColorStop(0,color+'3a'); ag.addColorStop(1,color+'00');
      ctx.fillStyle=ag; ctx.fill();
      ctx.beginPath(); ctx.strokeStyle=color; ctx.lineWidth=2.5;
      ctx.lineJoin='round'; ctx.lineCap='round';
      pts.forEach((p,i)=>i===0?ctx.moveTo(p.x,p.y):ctx.lineTo(p.x,p.y));
      ctx.stroke();
      pts.forEach(p=>{
        ctx.beginPath(); ctx.arc(p.x,p.y,3.5,0,Math.PI*2);
        ctx.fillStyle=color; ctx.fill();
        ctx.strokeStyle=bgR; ctx.lineWidth=1.5; ctx.stroke();
      });
    });
    labels.forEach((lb,i)=>{
      const x=pad.l+(labels.length>1?(i/(labels.length-1))*cW:cW/2);
      ctx.fillStyle=tc; ctx.font='9px Inter,sans-serif';
      ctx.textAlign='center'; ctx.fillText(lb,x,H-8);
    });
  }

  return {bar,hbar,line};
})();

/* §8 AUDIO (Web Audio API — no files needed) */
const Audio = (() => {
  let _ctx=null;
  function getCtx(){ if(!_ctx)_ctx=new(window.AudioContext||window.webkitAudioContext)(); return _ctx; }
  function beep(freq=800,dur=0.3,type='sine',vol=0.4){
    try{
      const c=getCtx(),osc=c.createOscillator(),g=c.createGain();
      osc.connect(g); g.connect(c.destination);
      osc.type=type; osc.frequency.value=freq;
      g.gain.setValueAtTime(0,c.currentTime);
      g.gain.linearRampToValueAtTime(vol,c.currentTime+0.01);
      g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+dur);
      osc.start(c.currentTime); osc.stop(c.currentTime+dur);
    }catch(_){}
  }
  function workDone(){ [523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,0.2),i*140)); }
  function breakDone(){ beep(440,0.4,'triangle',0.3); }
  return {beep,workDone,breakDone};
})();

/* §9 SIDEBAR PROGRESS */
function updateSidebarProgress(){
  const tasks=State.get('tasks'), t=today();
  const done=tasks.filter(x=>x.completed&&x.completedAt&&x.completedAt.startsWith(t)).length;
  const pending=tasks.filter(x=>!x.completed).length;
  const total=done+Math.min(pending,15);
  const pct=total>0?Math.round((done/total)*100):0;
  const f=el('sidebar-progress-fill'),p=el('sidebar-progress-pct'),s=el('sidebar-tasks-done');
  if(f)f.style.width=pct+'%';
  if(p)p.textContent=pct+'%';
  if(s)s.textContent=`${done} task${done!==1?'s':''} done today`;
}

/* §10 DASHBOARD */
const Dashboard = (() => {
  let _clock=null;
  function greeting(){ const h=new Date().getHours(); return h<12?'Good morning':h<17?'Good afternoon':h<21?'Good evening':'Good night'; }
  function score(){
    const t=today(),tasks=State.get('tasks'),habits=State.get('habits'),
          pomos=State.get('pomodoroSessions'),study=State.get('studySessions');
    const todayT=tasks.filter(x=>x.dueDate===t||(!x.dueDate&&!x.completed));
    const doneT=tasks.filter(x=>x.completed&&x.completedAt&&x.completedAt.startsWith(t)).length;
    const doneH=habits.filter(h=>h.logs&&h.logs[t]).length;
    const pomoN=pomos.filter(s=>s.date===t&&s.type==='work').length;
    const studyH=study.filter(s=>s.date===t).reduce((a,s)=>a+s.hours,0);
    const ts=todayT.length>0?(doneT/todayT.length)*40:20;
    const hs=habits.length>0?(doneH/habits.length)*35:0;
    const ps=Math.min(pomoN*5,15), ss=Math.min(studyH*5,10);
    return {total:clamp(Math.round(ts+hs+ps+ss),0,100),doneT,totalT:todayT.length,doneH,totalH:habits.length,pomoN,studyH:studyH.toFixed(1)};
  }

  function render(){
    const content=el('dashboard-content'); if(!content)return;
    const sc=score(), name=State.get('userName')||'Friend';
    const habits=State.get('habits'), tasks=State.get('tasks'), t=today();
    const quote=QUOTES[new Date().getDate()%QUOTES.length];
    const upcoming=tasks.filter(x=>!x.completed&&x.dueDate&&x.dueDate>=t).sort((a,b)=>a.dueDate.localeCompare(b.dueDate)).slice(0,5);
    const weekly=lastNDays(7).map(d=>({day:getDayName(d),n:tasks.filter(x=>x.completedAt&&x.completedAt.startsWith(d)).length}));
    const maxW=Math.max(...weekly.map(w=>w.n),1);
    const R1=80,C1=+(2*Math.PI*R1).toFixed(2),off1=+(C1*(1-sc.total/100)).toFixed(2);
    const R2=66,C2=+(2*Math.PI*R2).toFixed(2),off2=+(C2*(1-(sc.doneH/Math.max(sc.totalH,1)))).toFixed(2);

    content.innerHTML=`
      <div class="dashboard-hero">
        <div class="greeting-card anim-fade-up">
          <div class="greeting-time">
            <span id="dash-clock" style="font-family:var(--font-mono)">--:-- --</span>
            <span style="color:var(--glass-border)">│</span>
            <span id="dash-day">…</span>
          </div>
          <h1 class="greeting-h1">${esc(greeting())}, ${esc(name)} ✨</h1>
          <p class="greeting-date" id="dash-fulldate"></p>
          <div class="greeting-quote">"${esc(quote.text)}"
            <div class="greeting-quote-author">— ${esc(quote.author)}</div>
          </div>
        </div>
        <div class="dashboard-orb anim-scale-in">
          <div class="orb-container">
            <svg class="orb-svg" width="180" height="180" viewBox="0 0 180 180">
              <circle cx="90" cy="90" r="${R1}" fill="none" stroke="var(--glass-border)" stroke-width="10"/>
              <circle cx="90" cy="90" r="${R1}" fill="none" stroke="var(--accent)" stroke-width="10" stroke-linecap="round"
                stroke-dasharray="${C1}" stroke-dashoffset="${off1}"
                style="transform:rotate(-90deg);transform-origin:center;transition:stroke-dashoffset 1.2s ease"/>
              <circle cx="90" cy="90" r="${R2}" fill="none" stroke="var(--glass-border)" stroke-width="5"/>
              <circle cx="90" cy="90" r="${R2}" fill="none" stroke="var(--success)" stroke-width="5" stroke-linecap="round"
                stroke-dasharray="${C2}" stroke-dashoffset="${off2}"
                style="transform:rotate(-90deg);transform-origin:center;transition:stroke-dashoffset 1.2s ease 0.2s;opacity:.75"/>
            </svg>
            <div class="orb-center"><div class="orb-pct">${sc.total}%</div><div class="orb-label">Score</div></div>
          </div>
          <div class="orb-title">Productivity Score</div>
          <div style="display:flex;gap:14px;font-size:11px;color:var(--text-3)">
            <span style="color:var(--accent-light)">● Tasks</span><span style="color:var(--success)">● Habits</span>
          </div>
        </div>
      </div>

      <div class="stats-row">
        <div class="stat-card anim-fade-up" style="animation-delay:.05s"><div class="stat-icon">✅</div>
          <div class="stat-value">${sc.doneT}</div><div class="stat-label">Tasks Completed</div>
          <div class="stat-delta">${sc.totalT} total today</div></div>
        <div class="stat-card anim-fade-up" style="animation-delay:.10s"><div class="stat-icon">🔥</div>
          <div class="stat-value">${sc.doneH}</div><div class="stat-label">Habits Done</div>
          <div class="stat-delta">of ${sc.totalH} habits</div></div>
        <div class="stat-card anim-fade-up" style="animation-delay:.15s"><div class="stat-icon">🍅</div>
          <div class="stat-value">${sc.pomoN}</div><div class="stat-label">Pomodoros</div>
          <div class="stat-delta">${sc.pomoN*25} min focused</div></div>
        <div class="stat-card anim-fade-up" style="animation-delay:.20s"><div class="stat-icon">📚</div>
          <div class="stat-value">${sc.studyH}</div><div class="stat-label">Study Hours</div>
          <div class="stat-delta">logged today</div></div>
      </div>

      <div class="dashboard-grid">
        <div class="card anim-fade-up" style="animation-delay:.25s">
          <div class="card-title">Weekly Task Completion</div>
          <div class="weekly-bars">
            ${weekly.map(w=>`<div class="week-bar-wrap">
              <div class="week-bar-outer"><div class="week-bar-inner" style="height:${maxW>0?(w.n/maxW*100):0}%"></div></div>
              <div class="week-bar-day">${w.day}</div></div>`).join('')}
          </div>
        </div>
        <div class="card anim-fade-up" style="animation-delay:.30s">
          <div class="card-title">Habit Check-in</div>
          <div class="quick-habits">
            ${habits.slice(0,6).map(h=>`<div class="qh-chip ${h.logs&&h.logs[t]?'done':''}" onclick="Dashboard.quickToggle('${h.id}')">${esc(h.icon)} ${esc(h.name)}</div>`).join('')||'<span style="color:var(--text-3);font-size:13px">No habits yet</span>'}
          </div>
        </div>
        <div class="card anim-fade-up" style="animation-delay:.35s">
          <div class="card-title">Upcoming Tasks</div>
          ${upcoming.length>0?upcoming.map(x=>`<div class="upcoming-task">
            <div class="upcoming-dot" style="background:var(--p-${x.priority})"></div>
            <span class="upcoming-task-name">${esc(x.title)}</span>
            <span class="upcoming-task-date">${formatDateShort(x.dueDate)}</span></div>`).join('')
            :'<div style="color:var(--text-3);font-size:13px;padding:10px 0">All clear! 🎉</div>'}
        </div>
        <div class="card anim-fade-up" style="animation-delay:.40s">
          <div class="card-title">Today's Reflection</div>
          ${(()=>{
            const entry=State.get('journalEntries').find(e=>e.date===t);
            const moods=['','😔','😕','😐','🙂','😊'];
            if(entry)return`<div style="font-size:28px;margin-bottom:8px">${moods[entry.mood]||'😐'}</div>
              <div style="font-size:13px;color:var(--text-2);line-height:1.7">${esc((entry.content||'').slice(0,120))}${(entry.content||'').length>120?'…':''}</div>`;
            return`<div style="font-size:13px;color:var(--text-3);margin-bottom:12px">No journal entry yet today.</div>
              <button class="btn-primary btn-sm" onclick="Journal.openNew()">Write Entry</button>`;
          })()}
        </div>
      </div>`;
    startClock();
  }

  function startClock(){
    if(_clock)clearInterval(_clock);
    function tick(){
      const n=new Date();
      const ce=el('dash-clock'),de=el('dash-fulldate'),dy=el('dash-day');
      if(ce)ce.textContent=formatTime(n);
      if(de)de.textContent=n.toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
      if(dy)dy.textContent=n.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
    }
    tick(); _clock=setInterval(tick,1000);
  }

  function quickToggle(habitId){
    const habits=State.get('habits'), h=habits.find(x=>x.id===habitId); if(!h)return;
    if(!h.logs)h.logs={};
    const t=today();
    if(h.logs[t]){delete h.logs[t];}else{h.logs[t]=h.target;Toast.success(`${h.icon} ${h.name} checked in!`);}
    State.set('habits',habits); render(); updateSidebarProgress();
  }

  return {render,quickToggle};
})();

/* §11 TASKS */
const Tasks = (() => {
  let _filter='all',_cat='',_pri='',_drag=null;

  function getFiltered(){
    let ts=State.get('tasks'); const t=today();
    if(_filter==='today')    ts=ts.filter(x=>!x.completed&&(!x.dueDate||x.dueDate===t));
    if(_filter==='upcoming') ts=ts.filter(x=>!x.completed&&x.dueDate&&x.dueDate>t);
    if(_filter==='completed')ts=ts.filter(x=>x.completed);
    if(_cat)ts=ts.filter(x=>x.category===_cat);
    if(_pri)ts=ts.filter(x=>x.priority===_pri);
    return ts;
  }

  function render(){
    const list=el('task-list'),empty=el('task-empty'); if(!list)return;
    const fl=getFiltered(); list.innerHTML='';
    if(fl.length===0){empty.style.display='flex';list.style.display='none';}
    else{empty.style.display='none';list.style.display='flex';fl.forEach(t=>list.appendChild(makeCard(t)));initDnD(list);}
    updateBadge(); updateSidebarProgress();
  }

  function makeCard(task){
    const div=document.createElement('div');
    div.className=`task-card anim-fade-up${task.completed?' completed':''}`;
    div.dataset.id=task.id; div.dataset.priority=task.priority;
    div.setAttribute('draggable','true'); div.setAttribute('role','listitem');
    const due=task.dueDate?`<span class="task-due${isOverdue(task.dueDate)&&!task.completed?' overdue':''}">${isOverdue(task.dueDate)&&!task.completed?'⚠ ':'📅 '}${formatDateShort(task.dueDate)}</span>`:'';
    const rec=task.recurring&&task.recurring!=='none'?`<span class="task-recurring">↻ ${task.recurring}</span>`:'';
    div.innerHTML=`
      <div class="task-checkbox${task.completed?' checked':''}" data-toggle="${task.id}" role="checkbox" aria-checked="${task.completed}" tabindex="0"></div>
      <div class="task-body">
        <div class="task-name">${esc(task.title)}</div>
        ${task.description?`<div class="task-desc">${esc(task.description)}</div>`:''}
        <div class="task-meta">
          <span class="task-badge badge-${task.priority}">${task.priority}</span>
          <span class="task-badge badge-category">${esc(task.category||'personal')}</span>
          ${due}${rec}
        </div>
      </div>
      <div class="task-actions">
        <button class="task-action-btn" data-edit="${task.id}" title="Edit">${ICONS.edit}</button>
        <button class="task-action-btn delete" data-del="${task.id}" title="Delete">${ICONS.trash}</button>
      </div>`;
    const cb=div.querySelector(`[data-toggle]`);
    cb.addEventListener('click',()=>toggle(task.id));
    cb.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();toggle(task.id);}});
    div.querySelector(`[data-edit]`).addEventListener('click',e=>{e.stopPropagation();editTask(task.id);});
    div.querySelector(`[data-del]`).addEventListener('click',e=>{e.stopPropagation();deleteTask(task.id);});
    return div;
  }

  function initDnD(list){
    qsa('.task-card',list).forEach(card=>{
      card.addEventListener('dragstart',e=>{_drag=card;card.classList.add('dragging');e.dataTransfer.effectAllowed='move';});
      card.addEventListener('dragend',()=>{card.classList.remove('dragging');qsa('.drag-over',list).forEach(c=>c.classList.remove('drag-over'));saveOrder(list);});
      card.addEventListener('dragover',e=>{e.preventDefault();if(card===_drag)return;card.classList.add('drag-over');
        const mid=card.getBoundingClientRect().top+card.offsetHeight/2;list.insertBefore(_drag,e.clientY<mid?card:card.nextSibling);});
      card.addEventListener('dragleave',()=>card.classList.remove('drag-over'));
      card.addEventListener('drop',e=>{e.preventDefault();card.classList.remove('drag-over');});
    });
  }

  function saveOrder(list){
    const ids=qsa('.task-card',list).map(c=>c.dataset.id);
    let tasks=State.get('tasks');
    State.set('tasks',[...ids.map(id=>tasks.find(t=>t.id===id)).filter(Boolean),...tasks.filter(t=>!ids.includes(t.id))]);
  }

  function toggle(id){
    const tasks=State.get('tasks'),task=tasks.find(t=>t.id===id); if(!task)return;
    task.completed=!task.completed; task.completedAt=task.completed?today():null;
    if(task.completed){
      Toast.success(`✓ "${task.title}" completed!`);
      if(task.recurring&&task.recurring!=='none'&&task.dueDate){
        const nd=new Date(task.dueDate+'T00:00:00');
        if(task.recurring==='daily')nd.setDate(nd.getDate()+1);
        if(task.recurring==='weekly')nd.setDate(nd.getDate()+7);
        if(task.recurring==='monthly')nd.setMonth(nd.getMonth()+1);
        const ns=nd.toISOString().split('T')[0];
        if(!tasks.some(x=>x.title===task.title&&x.dueDate===ns&&!x.completed))
          tasks.push({...task,id:uid(),completed:false,completedAt:null,dueDate:ns,createdAt:now()});
      }
    }
    State.set('tasks',tasks); setTimeout(render,task.completed?450:0); updateSidebarProgress();
  }

  function openNew(){
    el('task-id').value='';el('task-title').value='';el('task-desc').value='';
    el('task-priority').value='medium';el('task-category').value='personal';
    el('task-due').value=today();el('task-recurring').value='none';
    el('task-modal-title').textContent='New Task'; Modal.open('task');
  }

  function editTask(id){
    const task=State.get('tasks').find(t=>t.id===id); if(!task)return;
    el('task-id').value=task.id;el('task-title').value=task.title;el('task-desc').value=task.description||'';
    el('task-priority').value=task.priority;el('task-category').value=task.category||'personal';
    el('task-due').value=task.dueDate||'';el('task-recurring').value=task.recurring||'none';
    el('task-modal-title').textContent='Edit Task'; Modal.open('task');
  }

  function saveFromModal(){
    const id=el('task-id').value,title=el('task-title').value.trim();
    if(!title){Toast.error('Task title is required');return;}
    const payload={title,description:el('task-desc').value.trim(),priority:el('task-priority').value,
      category:el('task-category').value,dueDate:el('task-due').value||null,recurring:el('task-recurring').value};
    let tasks=State.get('tasks');
    if(id){const i=tasks.findIndex(t=>t.id===id);if(i!==-1)tasks[i]={...tasks[i],...payload};Toast.success('Task updated!');}
    else{tasks.unshift({id:uid(),completed:false,completedAt:null,createdAt:now(),...payload});Toast.success('Task added!');}
    State.set('tasks',tasks); Modal.close('task'); render();
  }

  function deleteTask(id){
    if(!confirm('Delete this task?'))return;
    State.set('tasks',State.get('tasks').filter(t=>t.id!==id)); render(); Toast.info('Task deleted');
  }

  function updateBadge(){
    const b=el('badge-tasks'),n=State.get('tasks').filter(t=>!t.completed).length;
    if(b)b.textContent=n>0?n:'';
  }

  function quickAdd(){
    const input=el('quick-task-input'),title=input.value.trim(); if(!title)return;
    const tasks=State.get('tasks');
    tasks.unshift({id:uid(),completed:false,completedAt:null,createdAt:now(),title,
      priority:el('qa-priority').value,category:el('qa-category').value,
      dueDate:el('qa-due').value||today(),recurring:'none',description:''});
    State.set('tasks',tasks); input.value=''; el('quick-add-bar').classList.remove('visible'); render(); Toast.success('Task added!');
  }

  function initEvents(){
    el('add-task-btn').addEventListener('click',()=>{el('quick-add-bar').classList.add('visible');el('quick-task-input').focus();});
    el('save-task-btn').addEventListener('click',saveFromModal);
    el('qa-save').addEventListener('click',quickAdd);
    el('qa-cancel').addEventListener('click',()=>{el('quick-add-bar').classList.remove('visible');el('quick-task-input').value='';});
    el('quick-task-input').addEventListener('keydown',e=>{if(e.key==='Enter')quickAdd();if(e.key==='Escape')el('qa-cancel').click();});
    qsa('#task-filter-pills .pill').forEach(btn=>{
      btn.addEventListener('click',()=>{
        qsa('#task-filter-pills .pill').forEach(b=>b.classList.remove('active'));
        btn.classList.add('active'); _filter=btn.dataset.filter; render();
      });
    });
    el('task-category-select').addEventListener('change',e=>{_cat=e.target.value;render();});
    el('task-priority-select').addEventListener('change',e=>{_pri=e.target.value;render();});
  }

  return {render,toggle,editTask,deleteTask,saveFromModal,openNew,updateBadge,initEvents};
})();


/* §12 HABITS */
const Habits = (() => {
  function streak(h){
    let s=0,d=new Date();
    while(true){const ds=d.toISOString().split('T')[0];if(h.logs&&h.logs[ds]){s++;d.setDate(d.getDate()-1);}else break;}
    return s;
  }

  function render(){
    const content=el('habits-content'); if(!content)return;
    const habits=State.get('habits'),t=today();
    const done=habits.filter(h=>h.logs&&h.logs[t]).length;
    const pct=habits.length>0?Math.round((done/habits.length)*100):0;
    const best=Math.max(0,...habits.map(h=>streak(h)));
    const mm=new Date().toISOString().slice(0,7);
    const monthly=habits.reduce((n,h)=>n+(h.logs?Object.keys(h.logs).filter(d=>d.startsWith(mm)).length:0),0);

    content.innerHTML=`
      <div class="habits-layout">
        <div>
          <div class="card" style="margin-bottom:16px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
              <div class="card-title" style="margin:0">Today — ${done}/${habits.length} complete</div>
              <span style="font-family:var(--font-mono);font-size:13px;color:var(--accent-light);font-weight:700">${pct}%</span>
            </div>
            <div class="spc-bar" style="height:8px"><div class="spc-fill" style="width:${pct}%"></div></div>
          </div>
          <div class="habit-grid" id="habit-grid">
            ${habits.map(h=>habitCard(h,t)).join('')||
              `<div class="empty-state"><div class="empty-icon">🌱</div><h3>No habits yet</h3><p>Add habits to start tracking.</p></div>`}
          </div>
        </div>
        <div class="habits-panel">
          <div class="card">
            <div class="card-title">Top Streaks 🔥</div>
            ${habits.slice().sort((a,b)=>streak(b)-streak(a)).slice(0,4).map(h=>`
              <div style="display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid var(--glass-border)">
                <span style="font-size:14px">${esc(h.icon)} ${esc(h.name)}</span>
                <span style="font-family:var(--font-mono);font-size:13px;color:var(--warning);font-weight:700">${streak(h)} days</span>
              </div>`).join('')||
              '<div style="color:var(--text-3);font-size:13px;padding-top:8px">Start checking in to build streaks!</div>'}
          </div>
          <div class="card">
            <div class="card-title">35-Day Heatmap</div>
            <div class="heatmap-days">${['S','M','T','W','T','F','S'].map(d=>`<div class="heatmap-day">${d}</div>`).join('')}</div>
            <div class="habit-heatmap">${heatmap()}</div>
          </div>
          <div class="card">
            <div class="card-title">This Month</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:8px">
              <div style="text-align:center;padding:12px;background:var(--bg-card);border-radius:var(--r-sm)">
                <div style="font-family:var(--font-mono);font-size:24px;font-weight:800;color:var(--accent-light)">${monthly}</div>
                <div style="font-size:11px;color:var(--text-3);margin-top:4px">check-ins</div>
              </div>
              <div style="text-align:center;padding:12px;background:var(--bg-card);border-radius:var(--r-sm)">
                <div style="font-family:var(--font-mono);font-size:24px;font-weight:800;color:var(--warning)">${best}</div>
                <div style="font-size:11px;color:var(--text-3);margin-top:4px">best streak</div>
              </div>
            </div>
          </div>
        </div>
      </div>`;

    qsa('[data-checkin]').forEach(b=>b.addEventListener('click',()=>checkIn(b.dataset.checkin)));
    qsa('[data-hedit]').forEach(b=>b.addEventListener('click',()=>editHabit(b.dataset.hedit)));
    qsa('[data-hdel]').forEach(b=>b.addEventListener('click',()=>deleteHabit(b.dataset.hdel)));
  }

  function habitCard(h,t){
    const done=!!(h.logs&&h.logs[t]);
    const wpct=Math.round((lastNDays(7).filter(d=>h.logs&&h.logs[d]).length/7)*100);
    return `<div class="habit-card">
      <div class="habit-emoji">${esc(h.icon)}</div>
      <div class="habit-info">
        <div class="habit-name">${esc(h.name)}</div>
        <div class="habit-streak">Streak: <span>${streak(h)} days</span> · ${h.target} ${esc(h.unit)}/day</div>
      </div>
      <div class="habit-progress-wrap">
        <div class="habit-bar-track"><div class="habit-bar-fill ${esc(h.color)}" style="width:${wpct}%"></div></div>
        <div class="habit-pct">${wpct}% this week</div>
      </div>
      <button class="habit-checkin-btn${done?' done':''}" data-checkin="${h.id}" title="${done?'Undo':'Check in'}">${done?'✓':'+'}</button>
      <div class="habit-actions-wrap">
        <button class="task-action-btn" data-hedit="${h.id}" title="Edit">${ICONS.edit}</button>
        <button class="task-action-btn delete" data-hdel="${h.id}" title="Delete">${ICONS.trash}</button>
      </div></div>`;
  }

  function heatmap(){
    const days=lastNDays(35),habits=State.get('habits');
    return days.map(d=>{
      const n=habits.filter(h=>h.logs&&h.logs[d]).length;
      const lvl=habits.length>0?Math.ceil((n/habits.length)*5):0;
      return `<div class="heatmap-cell" data-level="${lvl}" title="${formatDateShort(d)}: ${n} habits"></div>`;
    }).join('');
  }

  function checkIn(id){
    const habits=State.get('habits'),h=habits.find(x=>x.id===id); if(!h)return;
    if(!h.logs)h.logs={};
    const t=today();
    if(h.logs[t]){delete h.logs[t];}else{h.logs[t]=h.target;Toast.success(`${h.icon} ${h.name} checked in!`);}
    State.set('habits',habits); render(); updateSidebarProgress();
  }

  function openNew(){
    el('habit-id').value='';el('habit-name').value='';el('habit-icon').value='✨';
    el('habit-color').value='violet';el('habit-target').value='1';el('habit-unit').value='times';
    el('habit-modal-title').textContent='New Habit'; Modal.open('habit');
  }

  function editHabit(id){
    const h=State.get('habits').find(x=>x.id===id); if(!h)return;
    el('habit-id').value=h.id;el('habit-name').value=h.name;el('habit-icon').value=h.icon;
    el('habit-color').value=h.color;el('habit-target').value=h.target;el('habit-unit').value=h.unit;
    el('habit-modal-title').textContent='Edit Habit'; Modal.open('habit');
  }

  function saveFromModal(){
    const id=el('habit-id').value,name=el('habit-name').value.trim();
    if(!name){Toast.error('Habit name required');return;}
    const data={name,icon:el('habit-icon').value||'✨',color:el('habit-color').value,
      target:parseInt(el('habit-target').value)||1,unit:el('habit-unit').value||'times'};
    let habits=State.get('habits');
    if(id){const i=habits.findIndex(h=>h.id===id);if(i!==-1)habits[i]={...habits[i],...data};Toast.success('Habit updated!');}
    else{habits.push({id:uid(),logs:{},createdAt:now(),...data});Toast.success('Habit added!');}
    State.set('habits',habits); Modal.close('habit'); render();
  }

  function deleteHabit(id){
    if(!confirm('Delete this habit and all its data?'))return;
    State.set('habits',State.get('habits').filter(h=>h.id!==id)); render(); Toast.info('Habit deleted');
  }

  function initEvents(){
    el('add-habit-btn').addEventListener('click',openNew);
    el('save-habit-btn').addEventListener('click',saveFromModal);
  }

  return {render,checkIn,editHabit,deleteHabit,openNew,saveFromModal,initEvents};
})();

/* §13 POMODORO */
const Pomodoro = (() => {
  let _timer=null,_rem=25*60,_total=25*60,_running=false,_mode='focus',_sessions=0;
  const C=2*Math.PI*115;

  function getDur(){
    const s=State.get('pomodoroSettings');
    return {focus:s.workDuration*60,short:s.shortBreak*60,long:s.longBreak*60};
  }
  function fmt(s){return`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;}

  function render(){
    const content=el('pomodoro-content'); if(!content)return;
    const s=State.get('pomodoroSettings');
    const sess=State.get('pomodoroSessions'),t=today();
    const todaySess=sess.filter(x=>x.date===t&&x.type==='work');
    const modeColors={focus:'var(--accent)',short:'var(--success)',long:'var(--info)'};
    const modeLabels={focus:'Focus Time',short:'Short Break',long:'Long Break'};

    content.innerHTML=`
      <div class="pomodoro-layout">
        <div class="pomodoro-main">
          <div class="pomo-mode-tabs">
            ${['focus','short','long'].map(m=>`<button class="pomo-tab${_mode===m?' active':''}" onclick="Pomodoro.setMode('${m}')">${m==='focus'?'Focus':m==='short'?'Short Break':'Long Break'}</button>`).join('')}
          </div>
          <div class="pomo-ring-wrap">
            <svg class="pomo-ring-svg" width="260" height="260" viewBox="0 0 260 260">
              <circle class="pomo-ring-track" cx="130" cy="130" r="115"/>
              <circle class="pomo-ring-prog" id="pomo-prog" cx="130" cy="130" r="115"
                stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C*(_rem/_total)).toFixed(2)}"
                style="stroke:${modeColors[_mode]}"/>
            </svg>
            <div class="pomo-center">
              <div class="pomo-time" id="pomo-time">${fmt(_rem)}</div>
              <div class="pomo-status">${modeLabels[_mode]}</div>
              <div class="pomo-session-dots">
                ${[0,1,2,3].map(i=>`<div class="pomo-dot${i<(_sessions%4)?' filled':''}"></div>`).join('')}
              </div>
            </div>
          </div>
          <div class="pomo-controls">
            <button class="pomo-btn-sec" onclick="Pomodoro.reset()" title="Reset">${ICONS.reset}</button>
            <button class="pomo-btn-main" id="pomo-playbtn" onclick="Pomodoro.toggleTimer()">${_running?ICONS.pause:ICONS.play}</button>
            <button class="pomo-btn-sec" onclick="Pomodoro.skip()" title="Skip">${ICONS.skip}</button>
          </div>
        </div>
        <div class="pomo-side">
          <div class="pomo-settings-card">
            <div class="card-title" style="margin-bottom:12px">Timer Settings</div>
            ${[['Focus (min)','pomo-work',s.workDuration],['Short Break (min)','pomo-short',s.shortBreak],['Long Break (min)','pomo-long',s.longBreak]].map(([lb,id,v])=>`
              <div class="pomo-setting-row">
                <span class="pomo-setting-label">${lb}</span>
                <input type="number" class="pomo-input-num" id="${id}" value="${v}" min="1" max="120"/>
              </div>`).join('')}
            <div class="pomo-setting-row">
              <span class="pomo-setting-label">Auto-start Break</span>
              <label class="pomo-toggle"><input type="checkbox" id="pomo-auto" ${s.autoBreak?'checked':''}/><span class="pomo-toggle-slider"></span></label>
            </div>
            <div class="pomo-setting-row">
              <span class="pomo-setting-label">Sound</span>
              <label class="pomo-toggle"><input type="checkbox" id="pomo-sound" ${s.sound?'checked':''}/><span class="pomo-toggle-slider"></span></label>
            </div>
            <button class="btn-primary btn-sm" style="margin-top:12px;width:100%" onclick="Pomodoro.saveSettings()">Apply Settings</button>
          </div>
          <div class="pomo-stats-card">
            <div class="card-title" style="margin-bottom:12px">Today's Stats</div>
            <div class="pomo-stat-row"><span class="pomo-stat-key">Sessions</span><span class="pomo-stat-val">${todaySess.length}</span></div>
            <div class="pomo-stat-row"><span class="pomo-stat-key">Focus Time</span><span class="pomo-stat-val">${todaySess.reduce((n,x)=>n+x.duration,0)} min</span></div>
            <div class="pomo-stat-row"><span class="pomo-stat-key">Session Progress</span><span class="pomo-stat-val">${_sessions%4}/4 🍅</span></div>
            <div class="pomo-stat-row"><span class="pomo-stat-key">All-time Sessions</span><span class="pomo-stat-val">${sess.filter(x=>x.type==='work').length}</span></div>
          </div>
        </div>
      </div>`;
  }

  function updateRing(){
    const prog=el('pomo-prog'),timeEl=el('pomo-time'); if(!prog||!timeEl)return;
    prog.style.strokeDashoffset=(C*(_rem/_total)).toFixed(2);
    timeEl.textContent=fmt(_rem);
    document.title=`${fmt(_rem)} — Project Restart 2026`;
  }

  function toggleTimer(){ _running?pause():start(); }

  function start(){
    _running=true;
    const btn=el('pomo-playbtn'); if(btn)btn.innerHTML=ICONS.pause;
    _timer=setInterval(()=>{_rem--;updateRing();if(_rem<=0)complete();},1000);
  }

  function pause(){
    _running=false; clearInterval(_timer);
    const btn=el('pomo-playbtn'); if(btn)btn.innerHTML=ICONS.play;
    document.title='Project Restart 2026';
  }

  function complete(){
    pause();
    const s=State.get('pomodoroSettings');
    if(_mode==='focus'){
      _sessions++;
      const sessions=State.get('pomodoroSessions');
      sessions.push({id:uid(),date:today(),type:'work',duration:Math.round(_total/60),completedAt:now()});
      State.set('pomodoroSessions',sessions);
      Toast.success(`🍅 Pomodoro ${_sessions} complete! Great work!`);
      if(s.sound)Audio.workDone();
      if(s.notifications&&Notification.permission==='granted')
        new Notification('Focus session complete! 🍅',{body:`Take a ${_sessions%4===0?'long':'short'} break.`});
      const nextMode=_sessions%4===0?'long':'short';
      if(s.autoBreak){setTimeout(()=>{setMode(nextMode,true);},1800);}
      else setMode(nextMode);
    }else{
      Toast.info('Break over! Ready to focus? 💪');
      if(s.sound)Audio.breakDone();
      setMode('focus');
    }
    render();
  }

  function setMode(m,autoStart=false){
    _mode=m; const d=getDur(); _rem=_total=d[m]; _running=false;
    clearInterval(_timer); render(); updateRing();
    if(autoStart)setTimeout(start,500);
  }

  function reset(){ pause(); const d=getDur(); _rem=_total=d[_mode]; updateRing(); const btn=el('pomo-playbtn'); if(btn)btn.innerHTML=ICONS.play; }

  function skip(){ pause(); complete(); }

  function saveSettings(){
    const s={workDuration:parseInt(el('pomo-work').value)||25,shortBreak:parseInt(el('pomo-short').value)||5,
      longBreak:parseInt(el('pomo-long').value)||15,autoBreak:el('pomo-auto').checked,sound:el('pomo-sound').checked};
    State.set('pomodoroSettings',s);
    const d=getDur(); _rem=_total=d[_mode];
    Toast.success('Pomodoro settings saved!'); render();
  }

  return {render,toggleTimer,setMode,reset,skip,saveSettings};
})();

/* §14 NOTES */
const Notes = (() => {
  let _autoSave=null;

  function render(){
    const grid=el('notes-grid'),empty=el('notes-empty'); if(!grid)return;
    const q=(el('notes-search')||{}).value||'';
    let notes=State.get('notes');
    if(q){const ql=q.toLowerCase();notes=notes.filter(n=>n.title.toLowerCase().includes(ql)||n.content.toLowerCase().includes(ql)||(n.tags||[]).some(t=>t.toLowerCase().includes(ql)));}
    notes.sort((a,b)=>{if(a.pinned!==b.pinned)return b.pinned-a.pinned;return new Date(b.updatedAt)-new Date(a.updatedAt);});
    if(notes.length===0){grid.innerHTML='';empty.style.display='flex';}
    else{
      empty.style.display='none';
      grid.innerHTML=notes.map(n=>{
        const preview=(n.content||'').replace(/[#*`>\-!]/g,'').slice(0,160);
        const tags=(n.tags||[]).map(t=>`<span class="note-tag">${esc(t)}</span>`).join('');
        return `<div class="note-card${n.pinned?' pinned':''}" data-id="${n.id}">
          <div class="note-card-title">${esc(n.title)||'Untitled'}</div>
          <div class="note-card-preview">${esc(preview)||'Empty note…'}</div>
          <div class="note-card-footer">
            <span class="note-card-date">${new Date(n.updatedAt).toLocaleDateString('en-US',{month:'short',day:'numeric'})}</span>
            <div class="note-card-tags">${tags}</div>
          </div>
          <div class="note-card-actions" style="position:absolute;top:12px;right:12px">
            <button class="task-action-btn" data-npin="${n.id}" title="Pin">📌</button>
            <button class="task-action-btn delete" data-ndel="${n.id}" title="Delete">${ICONS.trash}</button>
          </div></div>`;
      }).join('');
      qsa('.note-card',grid).forEach(c=>{
        c.addEventListener('click',e=>{if(e.target.closest('[data-npin],[data-ndel]'))return;openNote(c.dataset.id);});
      });
      qsa('[data-npin]',grid).forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();togglePin(b.dataset.npin);}));
      qsa('[data-ndel]',grid).forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();deleteNote(b.dataset.ndel);}));
    }
  }

  function openNote(id){
    const n=State.get('notes').find(x=>x.id===id); if(!n)return;
    el('note-id').value=id;el('note-title').value=n.title;
    el('note-content').value=n.content;el('note-tags').value=(n.tags||[]).join(', ');
    el('pin-note-btn').textContent=n.pinned?'📌':'📍';
    switchTab('write'); Modal.open('note'); setupAutoSave();
  }

  function openNew(){
    el('note-id').value='';el('note-title').value='';
    el('note-content').value='';el('note-tags').value='';
    el('pin-note-btn').textContent='📍';
    switchTab('write'); Modal.open('note'); setupAutoSave();
  }

  function saveNote(){
    const id=el('note-id').value,title=el('note-title').value.trim();
    const content=el('note-content').value;
    const tags=el('note-tags').value.split(',').map(t=>t.trim()).filter(Boolean);
    let notes=State.get('notes');
    if(id){
      const i=notes.findIndex(n=>n.id===id);
      if(i!==-1)notes[i]={...notes[i],title:title||'Untitled',content,tags,updatedAt:now()};
    }else{
      const nn={id:uid(),title:title||'Untitled',content,tags,pinned:false,createdAt:now(),updatedAt:now()};
      notes.unshift(nn); el('note-id').value=nn.id;
    }
    State.set('notes',notes);
    const ai=el('note-autosave'); if(ai){ai.classList.add('visible');setTimeout(()=>ai.classList.remove('visible'),2000);}
    render();
  }

  function setupAutoSave(){
    clearInterval(_autoSave);
    _autoSave=setInterval(()=>{if(el('modal-note')&&el('modal-note').style.display!=='none')saveNote();},3000);
  }

  function switchTab(tab){
    qsa('.note-tab').forEach(t=>t.classList.toggle('active',t.dataset.tab===tab));
    const wp=el('note-write-panel'),pp=el('note-preview-panel');
    if(tab==='write'){wp.style.display='';pp.style.display='none';}
    else{wp.style.display='none';pp.style.display='';pp.innerHTML=`<p>${parseMarkdown(el('note-content').value)}</p>`;}
  }

  function togglePin(id){
    const notes=State.get('notes'),n=notes.find(x=>x.id===id);
    if(n){n.pinned=!n.pinned;State.set('notes',notes);}
    render(); Toast.success(n?.pinned?'Note pinned!':'Note unpinned');
  }

  function deleteNote(id){
    if(!confirm('Delete this note?'))return;
    State.set('notes',State.get('notes').filter(n=>n.id!==id)); render(); Toast.info('Note deleted');
  }

  function initEvents(){
    el('add-note-btn').addEventListener('click',openNew);
    el('save-note-btn').addEventListener('click',()=>{saveNote();Modal.close('note');Toast.success('Note saved!');});
    el('notes-search').addEventListener('input',render);
    el('pin-note-btn').addEventListener('click',()=>{const id=el('note-id').value;if(id)togglePin(id);});
    qsa('.note-tab').forEach(tab=>tab.addEventListener('click',()=>switchTab(tab.dataset.tab)));
  }

  return {render,openNew,deleteNote,togglePin,initEvents};
})();

/* §15 GOALS */
const Goals = (() => {
  let _miles=[];

  function render(){
    const grid=el('goals-grid'),empty=el('goals-empty'); if(!grid)return;
    const goals=State.get('goals');
    if(goals.length===0){grid.innerHTML='';empty.style.display='flex';}
    else{
      empty.style.display='none';
      grid.innerHTML=goals.map(g=>{
        const dl=daysUntil(g.deadline);
        const dlbl=dl===null?'':dl<0?`<span style="color:var(--danger)">${Math.abs(dl)}d overdue</span>`:dl===0?`<span style="color:var(--warning)">Due today</span>`:`<span style="color:var(--text-3)">${dl} days left</span>`;
        const mdone=(g.milestones||[]).filter(m=>m.completed).length,mtotal=(g.milestones||[]).length;
        return `<div class="goal-card">
          <div class="goal-card-header">
            <div><div class="goal-title">${esc(g.title)}</div>
              <div class="goal-deadline">${g.deadline?formatDate(g.deadline):''} ${dlbl}</div></div>
            <div style="display:flex;gap:6px">
              <button class="task-action-btn" data-gedit="${g.id}">${ICONS.edit}</button>
              <button class="task-action-btn delete" data-gdel="${g.id}">${ICONS.trash}</button>
            </div>
          </div>
          ${g.description?`<div class="goal-desc">${esc(g.description)}</div>`:''}
          <div class="goal-progress-bar"><div class="goal-progress-fill" style="width:${g.progress||0}%"></div></div>
          <div class="goal-progress-label"><span>Progress</span><span class="goal-progress-pct">${g.progress||0}%</span></div>
          ${mtotal>0?`<div class="goal-milestones">
            <div style="font-size:11px;color:var(--text-3);margin-bottom:6px">${mdone}/${mtotal} milestones</div>
            ${(g.milestones||[]).map(m=>`<div class="milestone-item${m.completed?' done':''}">
              <div class="milestone-check${m.completed?' checked':''}" data-gms="${g.id}|${m.id}"></div>
              <span>${esc(m.title)}</span></div>`).join('')}
          </div>`:''  }
          <div class="goal-actions">
            <button class="btn-ghost btn-sm" data-gprog="${g.id}">Update Progress</button>
          </div>
        </div>`;
      }).join('');
      qsa('[data-gedit]').forEach(b=>b.addEventListener('click',()=>editGoal(b.dataset.gedit)));
      qsa('[data-gdel]').forEach(b=>b.addEventListener('click',()=>deleteGoal(b.dataset.gdel)));
      qsa('[data-gms]').forEach(b=>b.addEventListener('click',()=>{const[gid,mid]=b.dataset.gms.split('|');toggleMilestone(gid,mid);}));
      qsa('[data-gprog]').forEach(b=>b.addEventListener('click',()=>updateProgress(b.dataset.gprog)));
    }
  }

  function openNew(){
    _miles=[];el('goal-id').value='';el('goal-title').value='';el('goal-desc').value='';
    el('goal-deadline').value='';el('goal-progress').value='0';
    renderMilestoneList(); el('goal-modal-title').textContent='New Goal'; Modal.open('goal');
  }

  function editGoal(id){
    const g=State.get('goals').find(x=>x.id===id); if(!g)return;
    _miles=(g.milestones||[]).map(m=>({...m}));
    el('goal-id').value=g.id;el('goal-title').value=g.title;el('goal-desc').value=g.description||'';
    el('goal-deadline').value=g.deadline||'';el('goal-progress').value=g.progress||0;
    renderMilestoneList(); el('goal-modal-title').textContent='Edit Goal'; Modal.open('goal');
  }

  function renderMilestoneList(){
    const list=el('milestone-list'); if(!list)return;
    list.innerHTML=_miles.map((m,i)=>`
      <div class="milestone-input-row">
        <input type="text" value="${esc(m.title)}" placeholder="Milestone…" onchange="Goals._updateMs(${i},this.value)"/>
        <button class="task-action-btn delete rm-btn" onclick="Goals._removeMs(${i})">✕</button>
      </div>`).join('');
  }

  function _updateMs(i,v){ if(_miles[i])_miles[i].title=v; }
  function _removeMs(i){ _miles.splice(i,1); renderMilestoneList(); }

  function addMilestone(){
    _miles.push({id:uid(),title:'',completed:false}); renderMilestoneList();
    const inputs=qsa('#milestone-list input');
    if(inputs.length>0)inputs[inputs.length-1].focus();
  }

  function saveFromModal(){
    const id=el('goal-id').value,title=el('goal-title').value.trim();
    if(!title){Toast.error('Goal title required');return;}
    const payload={title,description:el('goal-desc').value.trim(),deadline:el('goal-deadline').value||null,
      progress:clamp(parseInt(el('goal-progress').value)||0,0,100),milestones:_miles.filter(m=>m.title.trim())};
    let goals=State.get('goals');
    if(id){const i=goals.findIndex(g=>g.id===id);if(i!==-1)goals[i]={...goals[i],...payload};Toast.success('Goal updated!');}
    else{goals.push({id:uid(),createdAt:now(),...payload});Toast.success('Goal created!');}
    State.set('goals',goals); Modal.close('goal'); render();
  }

  function deleteGoal(id){
    if(!confirm('Delete this goal?'))return;
    State.set('goals',State.get('goals').filter(g=>g.id!==id)); render(); Toast.info('Goal deleted');
  }

  function toggleMilestone(gid,msid){
    const goals=State.get('goals'),g=goals.find(x=>x.id===gid); if(!g)return;
    const ms=g.milestones.find(m=>m.id===msid); if(!ms)return;
    ms.completed=!ms.completed;
    const done=g.milestones.filter(m=>m.completed).length;
    g.progress=Math.round((done/g.milestones.length)*100);
    State.set('goals',goals); render();
  }

  function updateProgress(id){
    const goals=State.get('goals'),g=goals.find(x=>x.id===id); if(!g)return;
    const v=prompt('Progress % (0–100):',g.progress||0); if(v===null)return;
    g.progress=clamp(parseInt(v)||0,0,100);
    State.set('goals',goals); render(); Toast.success('Progress updated!');
  }

  function initEvents(){
    el('add-goal-btn').addEventListener('click',openNew);
    el('save-goal-btn').addEventListener('click',saveFromModal);
    el('add-milestone-btn').addEventListener('click',addMilestone);
  }

  return {render,editGoal,deleteGoal,openNew,saveFromModal,toggleMilestone,updateProgress,addMilestone,_updateMs,_removeMs,initEvents};
})();


/* §16 CALENDAR */
const Calendar = (() => {
  let _year=new Date().getFullYear(),_month=new Date().getMonth(),_sel=today();
  const MN=['January','February','March','April','May','June','July','August','September','October','November','December'];

  function render(){
    const content=el('calendar-content'); if(!content)return;
    content.innerHTML=`
      <div class="calendar-layout">
        <div class="calendar-main">
          <div class="calendar-nav">
            <button class="cal-nav-btn" onclick="Calendar.prev()">‹</button>
            <h3 class="calendar-nav-title">${MN[_month]} ${_year}</h3>
            <button class="cal-nav-btn" onclick="Calendar.next()">›</button>
            <button class="cal-nav-btn cal-today-btn btn-ghost btn-sm" onclick="Calendar.goToday()">Today</button>
          </div>
          <div class="calendar-grid-header">
            ${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>`<div class="cal-day-header">${d}</div>`).join('')}
          </div>
          <div class="calendar-grid">${buildGrid()}</div>
        </div>
        <div class="cal-sidebar">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <span style="font-size:15px;font-weight:700">${formatDate(_sel)}</span>
            <button class="btn-primary btn-sm" onclick="Calendar.openEvent('${_sel}')">+ Event</button>
          </div>
          <div class="cal-day-view">${buildDay(_sel)}</div>
          <div class="card"><div class="card-title">Upcoming Events</div>${buildUpcoming()}</div>
        </div>
      </div>`;
    qsa('.cal-cell[data-date]').forEach(c=>c.addEventListener('click',()=>selectDate(c.dataset.date)));
  }

  function buildGrid(){
    const first=new Date(_year,_month,1).getDay();
    const days=new Date(_year,_month+1,0).getDate();
    const prevDays=new Date(_year,_month,0).getDate();
    const tasks=State.get('tasks'),events=State.get('events'),t=today();
    let html='';
    for(let i=first-1;i>=0;i--)html+=`<div class="cal-cell other-month"><div class="cal-date">${prevDays-i}</div></div>`;
    for(let d=1;d<=days;d++){
      const ds=`${_year}-${String(_month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const isT=ds===t,isSel=ds===_sel;
      const evts=events.filter(e=>e.date===ds);
      const tks=tasks.filter(x=>x.dueDate===ds&&!x.completed);
      const dots=[...evts,...tks.map(x=>({title:x.title,color:'violet'}))].slice(0,3);
      html+=`<div class="cal-cell${isT?' today':''}${isSel?' selected':''}" data-date="${ds}">
        <div class="cal-date">${d}</div>
        <div class="cal-events">${dots.map(e=>`<div class="cal-event-dot ${e.color||'violet'}">${esc(e.title)}</div>`).join('')}</div>
      </div>`;
    }
    const total=Math.ceil((first+days)/7)*7;
    for(let i=1;i<=total-first-days;i++)html+=`<div class="cal-cell other-month"><div class="cal-date">${i}</div></div>`;
    return html;
  }

  function buildDay(ds){
    const events=State.get('events').filter(e=>e.date===ds);
    const tasks=State.get('tasks').filter(t=>t.dueDate===ds);
    if(!events.length&&!tasks.length)return`<div style="color:var(--text-3);font-size:13px;text-align:center;padding:16px">Nothing scheduled</div>`;
    const rows=[
      ...events.map(e=>`<div class="cal-event-item">
        <div class="cal-event-color-bar" style="background:${COLOR_MAP[e.color]||COLOR_MAP.violet}"></div>
        <div class="cal-event-info"><div class="cal-event-name">${esc(e.title)}</div>
          ${e.time?`<div class="cal-event-time">${e.time}</div>`:''}</div>
        <button class="task-action-btn delete" onclick="Calendar.deleteEvent('${e.id}')" style="opacity:0.7">${ICONS.trash}</button>
      </div>`),
      ...tasks.map(t=>`<div class="cal-event-item">
        <div class="cal-event-color-bar" style="background:var(--p-${t.priority})"></div>
        <div class="cal-event-info"><div class="cal-event-name">${esc(t.title)}</div>
          <div class="cal-event-time">Task · ${t.priority}</div></div>
      </div>`),
    ];
    return rows.join('');
  }

  function buildUpcoming(){
    const t=today();
    const evts=State.get('events').filter(e=>e.date>=t).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,6);
    if(!evts.length)return`<div style="color:var(--text-3);font-size:13px">No upcoming events</div>`;
    return evts.map(e=>`<div class="cal-event-item">
      <div class="cal-event-color-bar" style="background:${COLOR_MAP[e.color]||COLOR_MAP.violet}"></div>
      <div class="cal-event-info"><div class="cal-event-name">${esc(e.title)}</div>
        <div class="cal-event-time">${formatDateShort(e.date)}${e.time?' · '+e.time:''}</div></div>
    </div>`).join('');
  }

  function selectDate(ds){ _sel=ds; render(); }
  function prev(){ if(_month===0){_month=11;_year--;}else _month--; render(); }
  function next(){ if(_month===11){_month=0;_year++;}else _month++; render(); }
  function goToday(){ const n=new Date();_year=n.getFullYear();_month=n.getMonth();_sel=today(); render(); }

  function openEvent(ds){
    el('event-id').value='';el('event-title').value='';el('event-date').value=ds||_sel;
    el('event-time').value='';el('event-desc').value='';el('event-color').value='violet';
    el('event-modal-title').textContent='New Event'; Modal.open('event');
  }

  function saveEvent(){
    const id=el('event-id').value,title=el('event-title').value.trim();
    if(!title){Toast.error('Event title required');return;}
    const payload={title,date:el('event-date').value,time:el('event-time').value,
      description:el('event-desc').value,color:el('event-color').value};
    let evts=State.get('events');
    if(id){const i=evts.findIndex(e=>e.id===id);if(i!==-1)evts[i]={...evts[i],...payload};}
    else evts.push({id:uid(),createdAt:now(),...payload});
    State.set('events',evts); Modal.close('event'); render(); Toast.success('Event saved!');
  }

  function deleteEvent(id){
    if(!confirm('Delete this event?'))return;
    State.set('events',State.get('events').filter(e=>e.id!==id)); render(); Toast.info('Event deleted');
  }

  function initEvents(){ el('save-event-btn').addEventListener('click',saveEvent); }

  return {render,prev,next,goToday,selectDate,openEvent,deleteEvent,initEvents};
})();

/* §17 STUDY */
const Study = (() => {
  function render(){
    const content=el('study-content'); if(!content)return;
    const sessions=State.get('studySessions'),t=today();
    const bySubj={};
    sessions.forEach(s=>{
      if(!bySubj[s.subject])bySubj[s.subject]={hours:0,sessions:0,revisions:0};
      bySubj[s.subject].hours+=s.hours; bySubj[s.subject].sessions++;
      bySubj[s.subject].revisions+=s.revisionCount||0;
    });
    const subjects=Object.entries(bySubj).sort((a,b)=>b[1].hours-a[1].hours);
    const todayH=sessions.filter(s=>s.date===t).reduce((n,s)=>n+s.hours,0);
    const weekH=lastNDays(7).reduce((n,d)=>n+sessions.filter(s=>s.date===d).reduce((a,s)=>a+s.hours,0),0);
    const recent=[...sessions].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,15);

    content.innerHTML=`
      <div class="stats-row" style="margin-bottom:24px">
        <div class="stat-card"><div class="stat-icon">📅</div><div class="stat-value">${todayH.toFixed(1)}</div><div class="stat-label">Hours Today</div></div>
        <div class="stat-card"><div class="stat-icon">📆</div><div class="stat-value">${weekH.toFixed(1)}</div><div class="stat-label">Hours This Week</div></div>
        <div class="stat-card"><div class="stat-icon">🎯</div><div class="stat-value">${subjects.length}</div><div class="stat-label">Subjects</div></div>
        <div class="stat-card"><div class="stat-icon">📖</div><div class="stat-value">${sessions.length}</div><div class="stat-label">Total Sessions</div></div>
      </div>
      <div class="study-layout">
        <div class="study-chart-wrap">
          <div class="card-title" style="margin-bottom:12px">Hours by Subject</div>
          <canvas id="study-hbar" style="height:${Math.max(100,subjects.length*36)}px"></canvas>
        </div>
        <div class="study-chart-wrap">
          <div class="card-title" style="margin-bottom:12px">Weekly Study Hours</div>
          <canvas id="study-weekly" style="height:180px"></canvas>
        </div>
        <div class="study-full">
          <div class="card-title" style="margin-bottom:12px">Recent Sessions</div>
          <div class="study-sessions">
            ${recent.length===0?`<div class="empty-state" style="padding:24px"><div class="empty-icon">📚</div><h3>No sessions yet</h3><p>Log a study session to get started.</p></div>`:
              recent.map(s=>`<div class="study-session-card">
                <div class="study-subject-badge">${esc(s.subject)}</div>
                <div class="study-session-info">
                  <div class="study-session-title">${s.chapters?esc(s.chapters):'Study session'}</div>
                  <div class="study-session-meta">${formatDate(s.date)}${s.revisionCount>0?` · ${s.revisionCount} revisions`:''}${s.notes?` · ${esc(s.notes.slice(0,50))}`:''}
                  </div>
                </div>
                <div class="study-hours-badge">${s.hours}h</div>
                <button class="task-action-btn delete" data-sdel="${s.id}">${ICONS.trash}</button>
              </div>`).join('')}
          </div>
        </div>
      </div>`;

    qsa('[data-sdel]').forEach(b=>b.addEventListener('click',()=>deleteSession(b.dataset.sdel)));

    requestAnimationFrame(()=>{
      Charts.hbar(el('study-hbar'),subjects.map(([n])=>n),subjects.map(([,v])=>parseFloat(v.hours.toFixed(1))));
      const wd=lastNDays(7);
      Charts.bar(el('study-weekly'),wd.map(d=>getDayName(d)),
        wd.map(d=>parseFloat(sessions.filter(s=>s.date===d).reduce((n,s)=>n+s.hours,0).toFixed(1))),
        {color:'#059669',colorLight:'#34d399'});
    });

    updateSubjectsList();
  }

  function updateSubjectsList(){
    const subjs=[...new Set(State.get('studySessions').map(s=>s.subject))];
    const dl=el('study-subjects-list'); if(dl)dl.innerHTML=subjs.map(s=>`<option value="${esc(s)}">`).join('');
  }

  function openLogModal(){
    el('study-subject').value='';el('study-hours').value='1';el('study-date').value=today();
    el('study-chapters').value='';el('study-revisions').value='0';el('study-notes').value='';
    updateSubjectsList(); Modal.open('study');
  }

  function saveSession(){
    const subject=el('study-subject').value.trim(); if(!subject){Toast.error('Subject required');return;}
    const sessions=State.get('studySessions');
    sessions.push({id:uid(),subject,hours:parseFloat(el('study-hours').value)||1,
      date:el('study-date').value||today(),chapters:el('study-chapters').value.trim(),
      revisionCount:parseInt(el('study-revisions').value)||0,notes:el('study-notes').value.trim(),createdAt:now()});
    State.set('studySessions',sessions); Modal.close('study'); render();
    Toast.success(`📚 ${sessions[sessions.length-1].hours}h of ${subject} logged!`);
  }

  function deleteSession(id){
    if(!confirm('Delete this session?'))return;
    State.set('studySessions',State.get('studySessions').filter(s=>s.id!==id)); render();
  }

  function initEvents(){
    el('log-study-btn').addEventListener('click',openLogModal);
    el('save-study-btn').addEventListener('click',saveSession);
  }

  return {render,deleteSession,initEvents};
})();

/* §18 JOURNAL */
const Journal = (() => {
  let _mood=3;

  function streak(entries){
    let s=0,d=new Date();
    while(true){const ds=d.toISOString().split('T')[0];if(entries.find(e=>e.date===ds)){s++;d.setDate(d.getDate()-1);}else break;}
    return s;
  }

  function render(){
    const content=el('journal-content'); if(!content)return;
    const entries=State.get('journalEntries').sort((a,b)=>b.date.localeCompare(a.date));
    const t=today(),todayE=entries.find(e=>e.date===t);
    const moods=['','😔','😕','😐','🙂','😊'],moodNames=['','Terrible','Bad','Okay','Good','Great'];
    const mc=[0,0,0,0,0,0];
    entries.slice(0,30).forEach(e=>{if(e.mood&&e.mood<=5)mc[e.mood]++;});
    const maxMC=Math.max(...mc.slice(1),1);

    content.innerHTML=`
      <div class="journal-layout">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
            <h2 style="font-size:18px;font-weight:700">Journal Entries</h2>
            <button class="btn-primary" onclick="Journal.openNew()">+ Write Today</button>
          </div>
          <div class="journal-entries">
            ${entries.length===0?`<div class="empty-state"><div class="empty-icon">📓</div><h3>No entries yet</h3><p>Start journaling to track your journey.</p></div>`:
              entries.slice(0,20).map(e=>`
                <div class="journal-entry-card" data-jid="${e.id}">
                  <div class="jec-header">
                    <div class="jec-date">${formatDate(e.date)}</div>
                    <div class="jec-mood">${moods[e.mood]||'😐'}</div>
                  </div>
                  ${e.content?`<div class="jec-preview">${esc(e.content)}</div>`:''}
                  ${(e.gratitude||[]).filter(Boolean).length>0?`<div class="jec-gratitude">Grateful for: ${esc(e.gratitude.filter(Boolean).join(', '))}</div>`:''}
                </div>`).join('')}
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="card">
            <div class="card-title">Today</div>
            ${todayE?`<div style="font-size:32px;margin-bottom:8px">${moods[todayE.mood]||'😐'}</div>
              <div style="font-size:14px;font-weight:600;margin-bottom:4px">${moodNames[todayE.mood]||''}</div>
              <div style="font-size:13px;color:var(--text-2)">${esc((todayE.content||'').slice(0,100))}${(todayE.content||'').length>100?'…':''}</div>`:
              `<div style="font-size:13px;color:var(--text-3);margin-bottom:12px">No entry for today yet.</div>
               <button class="btn-primary btn-sm" onclick="Journal.openNew()">Write Now</button>`}
          </div>
          <div class="card">
            <div class="card-title">Mood Distribution (30 days)</div>
            ${[5,4,3,2,1].map(m=>`<div class="mood-chart-row">
              <div class="mood-chart-label">${moods[m]} ${moodNames[m]}</div>
              <div class="mood-chart-bar"><div class="mood-chart-fill" style="width:${maxMC>0?(mc[m]/maxMC*100):0}%"></div></div>
              <div class="mood-chart-count">${mc[m]}</div>
            </div>`).join('')}
          </div>
          <div class="card">
            <div class="card-title">Journal Streak</div>
            <div style="font-family:var(--font-mono);font-size:36px;font-weight:800;color:var(--accent-light);margin-bottom:4px">${streak(entries)} 🔥</div>
            <div style="font-size:12px;color:var(--text-3)">consecutive days</div>
            <div style="font-size:12px;color:var(--text-3);margin-top:8px">${entries.length} total entries</div>
          </div>
        </div>
      </div>`;

    qsa('.journal-entry-card[data-jid]').forEach(c=>c.addEventListener('click',()=>openEdit(c.dataset.jid)));
  }

  function updateMoodUI(){
    qsa('.mood-btn').forEach(b=>b.classList.toggle('selected',parseInt(b.dataset.mood)===_mood));
  }

  function openNew(e){
    if(e&&e.stopPropagation)e.stopPropagation();
    _mood=3;el('journal-id').value='';el('journal-date').value=today();
    el('journal-content').value='';el('journal-gratitude-1').value='';
    el('journal-gratitude-2').value='';el('journal-gratitude-3').value='';
    el('journal-reflection').value='';
    el('journal-modal-title').textContent="Today's Journal";
    updateMoodUI(); Modal.open('journal');
  }

  function openEdit(id){
    const e=State.get('journalEntries').find(x=>x.id===id); if(!e)return;
    _mood=e.mood||3;el('journal-id').value=e.id;el('journal-date').value=e.date;
    el('journal-content').value=e.content||'';
    el('journal-gratitude-1').value=(e.gratitude||[])[0]||'';
    el('journal-gratitude-2').value=(e.gratitude||[])[1]||'';
    el('journal-gratitude-3').value=(e.gratitude||[])[2]||'';
    el('journal-reflection').value=e.reflection||'';
    el('journal-modal-title').textContent=formatDate(e.date);
    updateMoodUI(); Modal.open('journal');
  }

  function saveEntry(){
    const id=el('journal-id').value;
    const payload={date:el('journal-date').value||today(),mood:_mood,content:el('journal-content').value.trim(),
      gratitude:[el('journal-gratitude-1').value.trim(),el('journal-gratitude-2').value.trim(),el('journal-gratitude-3').value.trim()],
      reflection:el('journal-reflection').value.trim()};
    let entries=State.get('journalEntries');
    if(id){const i=entries.findIndex(e=>e.id===id);if(i!==-1)entries[i]={...entries[i],...payload};Toast.success('Entry updated!');}
    else{
      const existing=entries.findIndex(e=>e.date===payload.date);
      if(existing!==-1){entries[existing]={...entries[existing],...payload};Toast.success('Entry updated!');}
      else{entries.push({id:uid(),createdAt:now(),...payload});Toast.success('Journal saved!');}
    }
    State.set('journalEntries',entries); Modal.close('journal'); render();
  }

  function initEvents(){
    el('save-journal-btn').addEventListener('click',saveEntry);
    qsa('.mood-btn').forEach(b=>b.addEventListener('click',()=>{_mood=parseInt(b.dataset.mood);updateMoodUI();}));
  }

  return {render,openNew,openEdit,initEvents};
})();

/* §19 STATISTICS */
const Statistics = (() => {
  function render(){
    const content=el('stats-content'); if(!content)return;
    const tasks=State.get('tasks'),habits=State.get('habits'),
          pomos=State.get('pomodoroSessions'),journal=State.get('journalEntries'),
          study=State.get('studySessions');
    const completedTasks=tasks.filter(t=>t.completed).length;
    const totalPomos=pomos.filter(s=>s.type==='work').length;
    const totalStudyH=study.reduce((n,s)=>n+s.hours,0);

    content.innerHTML=`
      <div class="stats-summary-grid" style="margin-bottom:24px">
        <div class="stats-summary-card"><div class="stats-big-num">${completedTasks}</div><div class="stats-num-label">Tasks Completed</div></div>
        <div class="stats-summary-card"><div class="stats-big-num">${totalPomos}</div><div class="stats-num-label">Pomodoros Done</div></div>
        <div class="stats-summary-card"><div class="stats-big-num">${totalStudyH.toFixed(1)}</div><div class="stats-num-label">Study Hours</div></div>
        <div class="stats-summary-card"><div class="stats-big-num">${habits.length}</div><div class="stats-num-label">Habits Tracked</div></div>
      </div>
      <div class="stats-layout">
        <div class="stats-card stats-full">
          <div class="stats-card-title">Tasks Completed — Last 7 Days</div>
          <canvas id="st-tasks" style="height:180px"></canvas>
        </div>
        <div class="stats-card">
          <div class="stats-card-title">Pomodoro Sessions — Last 7 Days</div>
          <canvas id="st-pomo" style="height:160px"></canvas>
        </div>
        <div class="stats-card">
          <div class="stats-card-title">Study Hours — Last 7 Days</div>
          <canvas id="st-study" style="height:160px"></canvas>
        </div>
        <div class="stats-card stats-full">
          <div class="stats-card-title">Habit Completion % — Last 30 Days</div>
          <canvas id="st-habits" style="height:140px"></canvas>
        </div>
        <div class="stats-card">
          <div class="stats-card-title">Mood Trend — Last 14 Days</div>
          <canvas id="st-mood" style="height:160px"></canvas>
        </div>
        <div class="stats-card">
          <div class="stats-card-title">Tasks by Category</div>
          <canvas id="st-cats" style="height:160px"></canvas>
        </div>
      </div>`;

    requestAnimationFrame(()=>{
      const d7=lastNDays(7),d14=lastNDays(14),d30=lastNDays(30);
      Charts.bar(el('st-tasks'),d7.map(d=>getDayName(d)),d7.map(d=>tasks.filter(t=>t.completedAt&&t.completedAt.startsWith(d)).length));
      Charts.bar(el('st-pomo'),d7.map(d=>getDayName(d)),d7.map(d=>pomos.filter(s=>s.date===d&&s.type==='work').length),{color:'#e11d48',colorLight:'#fb7185'});
      Charts.bar(el('st-study'),d7.map(d=>getDayName(d)),d7.map(d=>parseFloat(study.filter(s=>s.date===d).reduce((n,s)=>n+s.hours,0).toFixed(1))),{color:'#059669',colorLight:'#34d399'});
      Charts.bar(el('st-habits'),d30.map((d,i)=>i%5===0?getDayName(d):''),
        d30.map(d=>{const n=habits.filter(h=>h.logs&&h.logs[d]).length;return habits.length>0?Math.round((n/habits.length)*100):0;}),
        {color:'#059669',colorLight:'#34d399'});
      Charts.line(el('st-mood'),d14.map(d=>getDayName(d)),
        [{values:d14.map(d=>{const e=journal.find(x=>x.date===d);return e?e.mood:0;}),color:'#f59e0b'}]);
      const cats=['work','personal','health','study','other'];
      Charts.hbar(el('st-cats'),cats.map(c=>c[0].toUpperCase()+c.slice(1)),cats.map(c=>tasks.filter(t=>t.category===c).length),{color:'#7c3aed',colorLight:'#a855f7'});
    });
  }

  return {render};
})();

/* §20 SETTINGS */
const Settings = (() => {
  function render(){
    const content=el('settings-content'); if(!content)return;
    const s=State.getAll();
    content.innerHTML=`
      <div class="settings-layout">
        <div class="settings-section">
          <div class="settings-section-title">👤 Profile</div>
          <div class="settings-row">
            <div class="settings-row-info"><div class="settings-row-label">Your Name</div><div class="settings-row-desc">Used in greetings</div></div>
            <div class="settings-row-control" style="display:flex;gap:8px">
              <input type="text" class="settings-input" id="set-name" value="${esc(s.userName)}" style="width:160px"/>
              <button class="btn-primary btn-sm" onclick="Settings.saveName()">Save</button>
            </div>
          </div>
        </div>
        <div class="settings-section">
          <div class="settings-section-title">🎨 Appearance</div>
          <div class="settings-row">
            <div class="settings-row-info"><div class="settings-row-label">Theme</div></div>
            <div class="settings-row-control">
              <div style="display:flex;gap:6px">
                <button class="font-size-btn${s.theme==='dark'?' active':''}" onclick="Settings.setTheme('dark')">🌙 Dark</button>
                <button class="font-size-btn${s.theme==='light'?' active':''}" onclick="Settings.setTheme('light')">☀️ Light</button>
              </div>
            </div>
          </div>
          <div class="settings-row">
            <div class="settings-row-info"><div class="settings-row-label">Accent Color</div></div>
            <div class="settings-row-control">
              <div class="accent-swatches">
                ${Object.entries(COLOR_MAP).map(([n,c])=>`<div class="accent-swatch${s.accentColor===n?' active':''}" style="background:${c}" onclick="Settings.setAccent('${n}')" title="${n}"></div>`).join('')}
              </div>
            </div>
          </div>
          <div class="settings-row">
            <div class="settings-row-info"><div class="settings-row-label">Font Size</div></div>
            <div class="settings-row-control">
              <div class="font-size-control">
                ${['small','normal','large'].map(f=>`<button class="font-size-btn${s.fontSize===f?' active':''}" onclick="Settings.setFontSize('${f}')">${f[0].toUpperCase()+f.slice(1)}</button>`).join('')}
              </div>
            </div>
          </div>
        </div>
        <div class="settings-section">
          <div class="settings-section-title">🔔 Notifications</div>
          <div class="settings-row">
            <div class="settings-row-info"><div class="settings-row-label">Browser Notifications</div><div class="settings-row-desc">Pomodoro alerts</div></div>
            <div class="settings-row-control">
              <label class="toggle-switch"><input type="checkbox" id="set-notifs" ${s.notifications?'checked':''} onchange="Settings.setNotifs(this.checked)"/><span class="toggle-slider"></span></label>
            </div>
          </div>
        </div>
        <div class="settings-section">
          <div class="settings-section-title">💾 Data Management</div>
          <div class="settings-row">
            <div class="settings-row-info"><div class="settings-row-label">Export Data</div><div class="settings-row-desc">Download JSON backup</div></div>
            <div class="settings-row-control"><button class="btn-ghost" onclick="Settings.exportData()">⬇ Export</button></div>
          </div>
          <div class="settings-row">
            <div class="settings-row-info"><div class="settings-row-label">Import Data</div><div class="settings-row-desc">Restore from backup</div></div>
            <div class="settings-row-control">
              <label class="btn-ghost" style="cursor:pointer">⬆ Import<input type="file" accept=".json" style="display:none" onchange="Settings.importData(event)"/></label>
            </div>
          </div>
          <div class="settings-row">
            <div class="settings-row-info"><div class="settings-row-label">Reset App</div><div class="settings-row-desc" style="color:var(--danger)">Clears all data</div></div>
            <div class="settings-row-control"><button class="btn-ghost btn-danger" onclick="Settings.resetApp()">⚠ Reset</button></div>
          </div>
        </div>
        <div class="settings-section">
          <div class="settings-section-title">ℹ️ About</div>
          <div style="color:var(--text-2);font-size:14px;line-height:1.8">
            <p><strong style="color:var(--accent-light)">Project Restart 2026</strong> · v1.0.0</p>
            <p>Built with pure HTML, CSS &amp; JavaScript. All data stored locally.</p>
            <p style="margin-top:8px">Started: ${formatDate(s.startDate)}</p>
            <p>Tasks: ${s.tasks.length} · Notes: ${s.notes.length} · Habits: ${s.habits.length} · Goals: ${s.goals.length}</p>
          </div>
        </div>
      </div>`;
  }

  function saveName(){
    const n=el('set-name').value.trim()||'Friend';
    State.set('userName',n);
    const av=el('user-avatar'); if(av)av.textContent=n[0].toUpperCase();
    Toast.success(`Name updated to ${n}!`); render();
  }

  function applyTheme(){
    const t=State.get('theme'),a=State.get('accentColor'),f=State.get('fontSize');
    document.documentElement.setAttribute('data-theme',t);
    document.documentElement.setAttribute('data-accent',a);
    document.documentElement.setAttribute('data-fontsize',f);
    const sun=el('icon-sun'),moon=el('icon-moon');
    if(sun&&moon){sun.style.display=t==='dark'?'':'none';moon.style.display=t==='light'?'':'none';}
  }

  function setTheme(t){ State.set('theme',t); applyTheme(); render(); Toast.success(`${t==='dark'?'🌙 Dark':'☀️ Light'} theme activated`); }
  function setAccent(a){ State.set('accentColor',a); applyTheme(); render(); Toast.success(`Accent: ${a}`); }
  function setFontSize(f){ State.set('fontSize',f); applyTheme(); render(); Toast.success('Font size updated'); }
  function setNotifs(v){ State.set('notifications',v); if(v&&Notification.permission==='default')Notification.requestPermission(); }

  function exportData(){
    const blob=new Blob([JSON.stringify(State.getAll(),null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url; a.download=`pr2026-backup-${today()}.json`; a.click(); URL.revokeObjectURL(url);
    Toast.success('Data exported!');
  }

  function importData(e){
    const file=e.target.files[0]; if(!file)return;
    const reader=new FileReader();
    reader.onload=evt=>{
      try{
        const data=JSON.parse(evt.target.result);
        if(!confirm('Overwrite all current data with this backup?'))return;
        Object.entries(data).forEach(([k,v])=>State.set(k,v));
        applyTheme(); App.onPageChange(State.get('currentPage'));
        Toast.success('Data imported!'); render();
      }catch(err){Toast.error('Invalid backup file');}
    };
    reader.readAsText(file);
  }

  function resetApp(){
    if(!confirm('Reset ALL data? This cannot be undone.'))return;
    if(!confirm('Are you absolutely sure? Everything will be deleted.'))return;
    State.reset(); applyTheme(); App.onPageChange('dashboard'); render(); Toast.success('App reset!');
  }

  return {render,saveName,setTheme,setAccent,setFontSize,setNotifs,exportData,importData,resetApp,applyTheme};
})();


/* §21 GLOBAL SEARCH */
function initGlobalSearch() {
  const input  = el('global-search');
  const overlay = el('search-overlay');
  const results = el('search-results-list');
  if (!input) return;

  function doSearch(q) {
    if (!q.trim()) { overlay.style.display = 'none'; return; }
    overlay.style.display = 'block';
    const ql = q.toLowerCase();
    const hits = [];

    State.get('tasks').filter(t => t.title.toLowerCase().includes(ql)).slice(0, 3)
      .forEach(t => hits.push({ type: 'Task', title: t.title, sub: `${t.priority} priority`, page: 'tasks' }));
    State.get('notes').filter(n => n.title.toLowerCase().includes(ql) || n.content.toLowerCase().includes(ql)).slice(0, 3)
      .forEach(n => hits.push({ type: 'Note', title: n.title || 'Untitled', sub: n.content.slice(0, 50), page: 'notes' }));
    State.get('goals').filter(g => g.title.toLowerCase().includes(ql)).slice(0, 2)
      .forEach(g => hits.push({ type: 'Goal', title: g.title, sub: `${g.progress || 0}% complete`, page: 'goals' }));
    State.get('habits').filter(h => h.name.toLowerCase().includes(ql)).slice(0, 2)
      .forEach(h => hits.push({ type: 'Habit', title: h.name, sub: `${h.icon} — ${h.target} ${h.unit}/day`, page: 'habits' }));
    State.get('studySessions').filter(s => s.subject.toLowerCase().includes(ql)).slice(0, 2)
      .forEach(s => hits.push({ type: 'Study', title: s.subject, sub: `${s.hours}h on ${formatDateShort(s.date)}`, page: 'study' }));

    if (hits.length === 0) {
      results.innerHTML = `<div style="padding:18px;text-align:center;color:var(--text-3);font-size:13px">No results for "<strong>${esc(q)}</strong>"</div>`;
    } else {
      results.innerHTML = hits.map(h => `
        <div class="search-result-item" data-page="${h.page}">
          <div class="search-result-type">${h.type}</div>
          <div>
            <div class="search-result-title">${esc(h.title)}</div>
            ${h.sub ? `<div class="search-result-sub">${esc(h.sub)}</div>` : ''}
          </div>
        </div>`).join('');
      qsa('.search-result-item', results).forEach(item => {
        item.addEventListener('click', () => {
          Router.navigate(item.dataset.page);
          overlay.style.display = 'none';
          input.value = '';
          input.blur();
        });
      });
    }
  }

  input.addEventListener('focus',  () => doSearch(input.value));
  input.addEventListener('input',  () => doSearch(input.value));
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); input.focus(); input.select(); }
    if (e.key === 'Escape') { overlay.style.display = 'none'; input.blur(); }
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('#global-search') && !e.target.closest('#search-overlay'))
      overlay.style.display = 'none';
  });
}

/* §22 INJECT SVG ICONS INTO SIDEBAR */
function initNavIcons() {
  qsa('.nav-icon[data-icon]').forEach(span => {
    const key = span.dataset.icon;
    if (ICONS[key]) span.innerHTML = ICONS[key];
  });
}

/* §23 APP CONTROLLER */
const App = {

  /** Boot sequence: loader → init → navigate */
  init() {
    this._runLoader(() => {
      const ls = el('loading-screen');
      if (ls) ls.classList.add('loaded');
      const app = el('app');
      if (app) app.classList.remove('app-hidden');
      this._boot();
    });
  },

  /** Animated progress-bar loader */
  _runLoader(onDone) {
    const bar      = el('loader-bar');
    const pctEl    = el('loader-pct');
    const tagline  = qs('.loader-tagline');
    const particles = el('loader-particles');

    /* Spawn floating particles */
    for (let i = 0; i < 18; i++) {
      const p = document.createElement('div');
      p.className = 'loader-particle';
      const sz = Math.random() * 6 + 3;
      p.style.cssText = `width:${sz}px;height:${sz}px;left:${Math.random()*100}%;bottom:${Math.random()*35}%;`
        + `animation-delay:${Math.random()*3}s;animation-duration:${2+Math.random()*2}s;`;
      if (particles) particles.appendChild(p);
    }

    const STEPS = [
      { at: 15, msg: 'Loading saved data…'       },
      { at: 40, msg: 'Initialising modules…'      },
      { at: 70, msg: 'Preparing your workspace…'  },
      { at: 95, msg: 'Almost ready…'              },
      { at: 100, msg: 'Welcome back!'             },
    ];
    let pct = 0, stepIdx = 0;

    const tick = () => {
      pct = Math.min(pct + Math.random() * 9 + 3, 100);
      if (bar)   bar.style.width = pct + '%';
      if (pctEl) pctEl.textContent = Math.round(pct) + '%';
      while (stepIdx < STEPS.length && pct >= STEPS[stepIdx].at) {
        if (tagline) tagline.textContent = STEPS[stepIdx].msg;
        stepIdx++;
      }
      if (pct < 100) setTimeout(tick, 60);
      else           setTimeout(onDone, 450);
    };
    tick();
  },

  /** Wire everything up after loader finishes */
  _boot() {
    /* Load persisted state */
    State.load();

    /* Apply saved theme / accent / font size */
    Settings.applyTheme();

    /* Update user avatar initials */
    const name = State.get('userName') || 'Friend';
    const av   = el('user-avatar');
    if (av) av.textContent = name[0].toUpperCase();

    /* Populate sidebar SVG icons */
    initNavIcons();

    /* Module event handlers */
    Tasks.initEvents();
    Habits.initEvents();
    Notes.initEvents();
    Goals.initEvents();
    Calendar.initEvents();
    Study.initEvents();
    Journal.initEvents();
    Modal.initEvents();
    Router.initEvents();

    /* Sidebar collapse (desktop) */
    el('sidebar-collapse-btn').addEventListener('click', () => {
      el('sidebar').classList.toggle('collapsed');
    });

    /* Sidebar open/close (mobile) */
    el('mobile-menu-btn').addEventListener('click', () => {
      el('sidebar').classList.toggle('mobile-open');
      el('sidebar-overlay').classList.toggle('visible');
    });
    el('sidebar-overlay').addEventListener('click', () => {
      el('sidebar').classList.remove('mobile-open');
      el('sidebar-overlay').classList.remove('visible');
    });

    /* Theme toggle button in topbar */
    el('theme-toggle-btn').addEventListener('click', () => {
      Settings.setTheme(State.get('theme') === 'dark' ? 'light' : 'dark');
    });

    /* Global search ⌘K */
    initGlobalSearch();

    /* Notification permission */
    if (State.get('notifications') && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    /* Check & create any due recurring tasks */
    this._processRecurring();

    /* Navigate to the last-used page (or dashboard) */
    const page = State.get('currentPage') || 'dashboard';
    Router.navigate(page);

    /* Initial sidebar progress */
    updateSidebarProgress();

    /* Update badge count */
    Tasks.updateBadge();

    /* Refresh dashboard clock and sidebar every minute */
    setInterval(() => {
      updateSidebarProgress();
      if (State.get('currentPage') === 'dashboard') Dashboard.render();
    }, 60000);

    /* Persist state before unloading (belt-and-suspenders) */
    window.addEventListener('beforeunload', () => State.save());
  },

  /** Called by Router after every page change */
  onPageChange(page) {
    const map = {
      dashboard: () => Dashboard.render(),
      tasks:     () => Tasks.render(),
      habits:    () => Habits.render(),
      pomodoro:  () => Pomodoro.render(),
      notes:     () => Notes.render(),
      goals:     () => Goals.render(),
      calendar:  () => Calendar.render(),
      study:     () => Study.render(),
      journal:   () => Journal.render(),
      stats:     () => Statistics.render(),
      settings:  () => Settings.render(),
    };
    const fn = map[page];
    if (fn) fn();
    /* Scroll page to top on navigation */
    const pc = el('pages-container');
    if (pc) pc.scrollTop = 0;
  },

  /** Generate missing recurring-task instances for today */
  _processRecurring() {
    const tasks   = State.get('tasks');
    const todayStr = today();
    let modified  = false;

    tasks.forEach(task => {
      if (!task.completed || !task.recurring || task.recurring === 'none' || !task.completedAt) return;
      const nd = new Date(task.completedAt.slice(0, 10) + 'T00:00:00');
      if (task.recurring === 'daily')   nd.setDate(nd.getDate() + 1);
      if (task.recurring === 'weekly')  nd.setDate(nd.getDate() + 7);
      if (task.recurring === 'monthly') nd.setMonth(nd.getMonth() + 1);
      const nextStr = nd.toISOString().split('T')[0];
      if (nextStr <= todayStr) {
        const exists = tasks.some(t => t.title === task.title && t.dueDate === todayStr && !t.completed && t.id !== task.id);
        if (!exists) {
          tasks.push({ ...task, id: uid(), completed: false, completedAt: null, dueDate: todayStr, createdAt: now() });
          modified = true;
        }
      }
    });

    if (modified) State.set('tasks', tasks);
  },
};

/* ============================================================
   §24  ENTRY POINT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => App.init());
