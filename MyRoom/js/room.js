const NAMES = {face:'Face',photo:'Photo',note:'Diary',song:'Song',video:'Video',message:'Message',post:'Post'};
const TOPIC = {face:'face',photo:'retention',note:'retention',song:'sharing',video:'visibility',message:'retention',post:'visibility'};
const CATC = {collect:'var(--lilac)',copy:'var(--mint)',erase:'var(--sky)',kept:'var(--violet)',buyer:'var(--coral)',face:'var(--pink)',visibility:'var(--butter)',retention:'var(--peach)',sharing:'var(--lime)',usage:'var(--lilac)',infer:'var(--rose)'};
const CATN = {collect:'What it collects',copy:'Copy available',erase:'Deletable',kept:'Kept after deletion',buyer:'Passes to a buyer',face:'Face data',visibility:'Who can see it',retention:'How long it’s kept',sharing:'Who it’s shared with',usage:'What they watch',infer:'What they guess'};
const MONO = {w:'#F4F2F6',b:'#CDC8D4',r:'#BCB6C5',y:'#E2DEE7',g:'#ABA5B5'};
const KINDC = {provided:'var(--sky)',observed:'var(--butter)',inferred:'var(--rose)'};
const AUTHC = ['var(--pink)','var(--sky)','var(--mint)','var(--butter)','var(--peach)','var(--lime)','var(--lilac)','var(--coral)'];
const BM = {
 house:["...kk...","..kwwk..",".kwwwwk.","kwwwwwwk",".kwwwwk.",".kwkkwk.",".kwkkwk.",".kkkkkk."],
 photo:["kkkkkkkk","kbbbbbbk","kbbbbybk","kbgbbbbk","kgggbbbk","kgggggbk","kwwwwwwk","kkkkkkkk"],
 note:["kkkkkk..","kwwwwkk.","kwkkwwkk","kwwwwwwk","kwkkkkwk","kwwwwwwk","kwkkkwwk","kkkkkkkk"],
 song:["kkkkkkkk","kyyyyyyk","kwkyykwk","kkkyykkk","kwkyykwk","kyyyyyyk","kykkkkyk","kkkkkkkk"],
 video:[".k....k.","..k..k..","kkkkkkkk","kbbbbbkk","kbbrbbkr","kbbbbbkk","kkkkkkkk",".k....k."],
 message:["........","kkkkkkkk","kkwwwwkk","kwkwwkwk","kwwkkwwk","kwwwwwwk","kkkkkkkk","........"],
 face:["..kkkk..",".kkkkkk.","kyyyyyyk","kykyykyk","kyyyyyyk","kyykkyyk",".kyyyyk.","..kkkk.."],
 post:["kkkkkkkk","kggggggk","kgwwgrgk","kgwwgggk","kggggwwk","kgrggwwk","kkkkkkkk","...kk..."],
 eye:["........","..kkkk..",".kwwwwk.","kwwkkwwk","kwwkkwwk",".kwwwwk.","..kkkk..","........"],
 guess:["..kkkk..",".krrrrk.","krrkrrrk","krrrrkrk","krkrrrrk",".krrrrk.","..k..k..","..kkkk.."]
};
const IC = {
 copy:["kkk..","kwkkk","kkkwk","..kwk","..kkk"], erase:["k...k",".k.k.","..k..",".k.k.","k...k"],
 kept:[".kkk.","k...k","kkkkk","kk.kk","kkkkk"], buyer:[".kkkk","k.k..",".kkk.","..k.k","kkkk."],
 face:[".kkk.","k.k.k","kkkkk","k...k",".kkk."], usage:[".....",".kkk.","k.k.k",".kkk.","....."],
 infer:[".kkk.","k...k","..kk.",".....","..k.."], unknown:[".kkk.","k...k","..kk.",".....","..k.."],
 back:["..k..",".kkk.","k.k.k","..k..","..k.."], deleted:["kkkkk","k...k","k...k","k...k","kkkkk"],
 disputed:["k...k",".k.k.","..k..",".k.k.","k...k"]
};
const COL = {k:'var(--ink)',w:'var(--win)',b:'var(--sky)',r:'var(--pink)',y:'var(--butter)',g:'var(--mint)'};
const $=id=>document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DEMO=!!(window.DEMO||/[?&#]demo/.test(location.href));
// Presentation bridge, enabled only for the embedded rehearsal mode.
const DEMO_PARAMS=new URLSearchParams(location.search), DEMO_RUN=DEMO_PARAMS.get('run');
let checkpointBuilding=false, phaseJumping=false, copyReady=false, sampleMode=false;
let activeFaceScan=null;
function notifyScanBusy(busy){if(DEMO&&parent!==window)parent.postMessage({type:'myroom:scan-busy',busy,run:DEMO_RUN},'*');}
function cancelFaceScan(){if(!activeFaceScan)return;const op=activeFaceScan;activeFaceScan=null;op.stream?.getTracks().forEach(t=>t.stop());notifyScanBusy(false);}
addEventListener('pagehide',cancelFaceScan);
const reportDemo=(step,result)=>{if(DEMO&&parent!==window)parent.postMessage({type:'myroom:progress',step,result,run:DEMO_RUN,sample:sampleMode},'*');};
if(DEMO){document.documentElement.dataset.theme='light';document.documentElement.style.cursor='url("img/cursor.svg") 1 1,auto';}
const wait = ms => checkpointBuilding?Promise.resolve():new Promise(r=>setTimeout(r, reduce? 1 : DEMO? ms*.35 : ms));
const pick = a => a[Math.floor(Math.random()*a.length)];
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])).replace(/'/g,'’');
const fmtDate=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const hash=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const authC=p=>AUTHC[hash(p)%AUTHC.length];

function bm(rows,x,y,p,over={},lossy=false){
  let s=''; if(rows.length>8) p=p*8/rows.length;
  rows.forEach((row,j)=>[...row].forEach((c,i)=>{
    if(c==='.') return; if(lossy && (i+j)%2) return;
    s+=`<rect x="${x+i*p}" y="${y+j*p}" width="${p+.3}" height="${p+.3}" fill="${over[c]||COL[c]||'var(--ink)'}"/>`;
  }));
  return s;
}
const iconSvg=(rows,lossy=false)=>`<svg viewBox="0 0 ${rows.length>8?8:rows[0].length} ${rows.length>8?8:rows.length}" class="px" aria-hidden="true">${bm(rows,0,0,1,{},lossy)}</svg>`;

/* room geometry */
const T={x:500,y:395}, U={x:250,y:125};
const P=(u,v)=>({x:T.x+U.x*u-U.x*v, y:T.y+U.y*u+U.y*v});
const LW=(s,h)=>({x:T.x-U.x*s,y:T.y+U.y*s-h});
const RW=(s,h)=>({x:T.x+U.x*s,y:T.y+U.y*s-h});
const pts=a=>a.map(p=>`${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
const WALL=232;
const SLOTS = {photo:{w:'L',s:.3,h:150},post:{w:'R',s:.68,h:150},face:{u:.42,v:.3},note:{u:.62,v:.62},song:{u:.18,v:.72},video:{u:.82,v:.24},message:{u:.86,v:.7}};
function slotXY(k){const s=SLOTS[k]; if(s.w==='L') return LW(s.s,s.h); if(s.w==='R') return RW(s.s,s.h); return P(s.u,s.v);}
let EYE = LW(.62,190);
const ROOMN=()=>S&&S.N?S.N:4;

function cloud(x,y,s){ return bm(["...wwww.....","..wwwwww.ww.",".wwwwwwwwwww","wwwwwwwwwwww",".wwwwwwwwww."],x,y,s,{w:'var(--cloud)'}); }
function sparkle(x,y,s,c){ return bm(["..k..","..k..","kkkkk","..k..","..k.."],x,y,s,{k:c}); }
function drawRoom(){
  let g=`<defs>
    <pattern id="dith" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="2" height="2" fill="var(--violet)" opacity=".35"/><rect x="2" y="2" width="2" height="2" fill="var(--violet)" opacity=".35"/></pattern>
    <pattern id="hearts" width="28" height="28" patternUnits="userSpaceOnUse"><g fill="var(--win)" opacity=".75"><rect x="4" y="5" width="3" height="3"/><rect x="9" y="5" width="3" height="3"/><rect x="3" y="8" width="10" height="3"/><rect x="5" y="11" width="6" height="2"/><rect x="7" y="13" width="2" height="2"/></g><rect x="19" y="19" width="3" height="3" fill="var(--butter)"/></pattern>
    <pattern id="stripe" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="6" height="12" fill="var(--grid)" opacity=".7"/></pattern></defs>`;
  g+=`<rect x="140" y="134" width="720" height="620" fill="var(--skybg)"/>`;
  g+=cloud(170,170,9)+cloud(640,610,8)+cloud(700,230,6)+cloud(180,560,7);
  g+=sparkle(800,180,4,'var(--butter)')+sparkle(230,300,3,'var(--win)')+sparkle(770,520,3,'var(--win)');
  const K=ROOMN()/8; g+=`<polygon points="${pts([P(0,0),P(1,0),P(1,1),P(0,1)])}" fill="none" stroke="var(--ink)" stroke-opacity=".35" stroke-width="2" stroke-dasharray="8 7"/>`;
  const L=[LW(0,0),LW(K,0),LW(K,WALL),LW(0,WALL)], R=[RW(0,0),RW(K,0),RW(K,WALL),RW(0,WALL)];
  g+=`<polygon points="${pts(L)}" fill="var(--wallL)" stroke="var(--ink)" stroke-width="3"/><polygon points="${pts(L)}" fill="url(#hearts)"/>`;
  g+=`<polygon points="${pts(R)}" fill="var(--wallR)" stroke="var(--ink)" stroke-width="3"/><polygon points="${pts(R)}" fill="url(#stripe)"/>`;
  const w=[RW(.12,175),RW(.42,175),RW(.42,85),RW(.12,85)];
  g+=`<polygon points="${pts(w)}" fill="#BFE0FA" stroke="var(--ink)" stroke-width="3"/>`;
  const c=RW(.2,150); g+=bm(["..ww..",".wwww.","wwwwww"],c.x,c.y,6,{w:'#FFFFFF'});
  g+=`<line x1="${RW(.27,175).x}" y1="${RW(.27,175).y}" x2="${RW(.27,85).x}" y2="${RW(.27,85).y}" stroke="var(--ink)" stroke-width="3"/>`;
  g+=`<polygon points="${pts([RW(.1,182),RW(.15,182),RW(.15,80),RW(.1,80)])}" fill="var(--pink)" stroke="var(--ink)" stroke-width="2"/>`;
  g+=`<polygon points="${pts([RW(.39,182),RW(.44,182),RW(.44,80),RW(.39,80)])}" fill="var(--pink)" stroke="var(--ink)" stroke-width="2"/>`;
  const N=8, n=ROOMN();
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const q=[P(i/N,j/N),P((i+1)/N,j/N),P((i+1)/N,(j+1)/N),P(i/N,(j+1)/N)];
    g+=`<polygon points="${pts(q)}" fill="${(i+j)%2?'var(--floorA)':'var(--floorB)'}" stroke="var(--grid)" stroke-width=".8"/>`;
  }
  g+=`<polygon points="${pts([P(0,0),P(K,0),P(K,K),P(0,K)])}" fill="none" stroke="var(--ink)" stroke-width="3"/>`;
  g+=`<polygon points="${pts([P(K,0),P(K,K),{x:P(K,K).x,y:P(K,K).y+26},{x:P(K,0).x,y:P(K,0).y+26}])}" fill="var(--slab)" stroke="var(--ink)" stroke-width="3"/>`;
  g+=`<polygon points="${pts([P(0,K),P(K,K),{x:P(K,K).x,y:P(K,K).y+26},{x:P(0,K).x,y:P(0,K).y+26}])}" fill="var(--violet)" stroke="var(--ink)" stroke-width="3"/>`;
  return g;
}

function glyph(r){ return r.key&&BM[r.key]?BM[r.key]:r.kind==='observed'?BM.eye:BM.guess; }
Object.assign(BM,{
 pin:["..kkkk..",".krrrrk.","krrwwrrk","krrwwrrk",".krrrrk.","..krrk..","...kk...","........"],
 device:[".kkkkkk.",".kbbbbk.",".kbbbbk.",".kbbbbk.",".kbbbbk.",".kkkkkk.",".kkwwkk.",".kkkkkk."],
 people:["........",".kk..kk.","kyykkyyk","kyykkyyk",".kk..kk.","kbbkkrrk","kbbkkrrk","kkkkkkkk"],
 clock:["..kkkk..",".kwwwwk.","kwwkwwwk","kwwkwwwk","kwwkkkwk","kwwwwwwk",".kwwwwk.","..kkkk.."],
 card:["........","kkkkkkkk","kggggggk","kkkkkkkk","kggggggk","kgyygggk","kkkkkkkk","........"],
 cookie:["..kkkk..",".kyyyyk.","kyykyyyk","kyyyykyk","kykyyyyk","kyyyykyk",".kyyyyk.","..kkkk.."],
 heart:["........",".kk..kk.","krrkkrrk","krrrrrrk",".krrrrk.","..krrk..","...kk...","........"],
 mic:["..kkkk..","..kbbk..","..kbbk..","..kbbk..","k.kkkk.k",".k....k.","..kkkk..","...kk..."],
 folder:["........","kkk.....","kyykkkkk","kyyyyyyk","kyyyyyyk","kyyyyyyk","kkkkkkkk","........"]
});
IC.collect=[".....",".kkk.","k.k.k",".kkk.","....."];


BM.song=["..kkkkkk","..kkkkkk","..k....k","..k....k","..k....k","kkk..kkk","kkk..kkk","........"];
const ROOM_LINE={p:'This room',d:new Date().toISOString().slice(0,10),q:'Once you accept, we look up only the names and handles you type in, read any data export you bring on this device, and record where your pointer goes, what you click, what you refuse and where you pause. We show all of it back to you at the end; it stays on this screen unless you save it.',cat:'usage'};
const TRAIT={face:'Self-focused',photo:'Nostalgic',note:'Private',song:'Mood-driven',video:'Performer',message:'Social',post:'Opinionated',heart:'Easily pleased',people:'Well connected',clock:'Habitual',pin:'Rooted',folder:'Organized',guess:'Self-aware'};
const PAL={paper:'#FBF8FD',paper2:'#F1EAF8',grid:'#E2D8EE',ink:'#3B2F57',muted:'#7A6C99',violet:'#8F7BCB',pink:'#F6A9C9',sky:'#7FB8EC',mint:'#5FCCA3',butter:'#FFD24F',coral:'#FF6F8E',rose:'#E879A8',peach:'#FFA27E',lime:'#A9D43C',lilac:'#B88EEA',blue:'#3F6FD8',teal:'#2A9D8F',sand:'#D9B98C'};
const CATP={collect:PAL.lilac,copy:PAL.mint,erase:PAL.sky,kept:PAL.violet,buyer:PAL.coral,face:PAL.pink,visibility:PAL.butter,retention:PAL.peach,sharing:PAL.lime,usage:PAL.lilac,infer:PAL.rose};
const OUTP={back:PAL.mint,kept:PAL.violet,buyer:PAL.coral,deleted:PAL.sky,unknown:'#D9D2E6',public:PAL.sand};
const OUTN={back:'returned as a copy',kept:'kept by the platform',buyer:'held by the new owner, or may pass to a buyer',deleted:'deletable',unknown:'the terms don’t say',public:'visible to anyone; link returned'};
const STC={pro:'#FFFFFF',mea:'#E4DAF8',der:'#A98BE0',ext:'#5E44A8'}, STN={pro:'Provided',mea:'Measured',der:'Derived',ext:'External'};
const stOf=r=>r.origin==='found'?'ext':(r.kind==='inferred'||r.status==='derived')?'der':r.kind==='observed'?'mea':'pro';
function mix(h,k){ const a=parseInt(h.slice(1),16), b=0x3B2F57, c=(x,s)=>Math.round(((a>>s)&255)*(1-k)+((b>>s)&255)*k); return '#'+((1<<24)|(c(0,16)<<16)|(c(0,8)<<8)|c(0,0)).toString(16).slice(1); }
const KCOL={provided:STC.pro,observed:STC.mea,inferred:STC.der,found:STC.ext};
const now=()=>performance.now();
const ICON={terms:["kkkkk","k...k","kkkkk","k...k","kkkkk"],see:[".kkk.","k...k","k.k.k","k...k",".kkkk"],app:["kkkkkkk","kbbbbbk","kwwwwwk","kwwrwwk","kkkkkkk"]};
$('tTerms').innerHTML=iconSvg(ICON.terms); $('tSee').innerHTML=iconSvg(ICON.see);
$('taskTab').innerHTML=iconSvg(ICON.app)+'My Room.exe';

let S, loop=null;
function fresh(){
  cancelFaceScan();
  copyReady=false;
  if(loop) clearInterval(loop);
  S={screen:'enter',recs:[],lines:[],t0:now(),tAccept:0,maxPause:0,dist:0,trace:[],clicks:[],pauses:[],events:0,last:null,still:null,
     N:4,log:[],holder:'My Room Inc.',transferred:false,obs:{},cells:{},reread:0,rereadStart:0,asked:false,side:'front',syslog:[],scrollMax:0,
     dwell:{},hoverId:null,likes:0,view:'system',deleted:false,walls:null,pred:null,collected:false,visit:Math.random(),profile:null,fresh:null};
}
const allRecs=()=>S.recs;
function lastAdd(p){ const h=DATA.hist[p]; if(!h) return null; for(let m=h.length-1;m>=0;m--) if(h[m]) return {m:DATA.months[m],n:h[m]}; return null; }
const monthName=m=>{ const [y,mo]=m.split('-'); return new Date(+y,+mo-1,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'}); };
/* ---------- tracking: only after you accept ---------- */
function apos(e){ const b=$('app').getBoundingClientRect(); return {x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height}; }
const tracking=()=>S.screen!=='enter' && !S.asked;
let seeQ=false;
const FWN={wConsent:'Camera request',wTerms:'Terms',wSee:'What it sees',wSlip:'Record details',wHelp:'System log',wOthers:'Simulation Records',wDash:'Tracking',wGive:'Give / find',wExport:'Export',wFour:'Where it went',wLeave:'Leave'};
function regionOf(e,p){ const t=e.target&&e.target.closest?e.target:document.body; const fw=t.closest('.fw'); if(fw) return FWN[fw.id]||'Windows';
  if(p.x<0||p.x>1||p.y<0||p.y>1) return 'Outside';
  if(t.closest('#find')) return 'Give / find'; if(t.closest('#enter')) return 'Re-reading terms'; if(t.closest('.toolbar')||t.closest('.titlebar')) return 'Toolbar';
  if(t.closest('#gaveSide')) return 'Can come back'; if(t.closest('#madeSide')) return 'Room keeps'; if(t.closest('.legend')) return 'Toolbar'; if(t.closest('#stage')) return 'Room'; return 'Outside'; }
document.addEventListener('pointermove',e=>{
  if(!tracking()) return; const p=apos(e), t=now(), reg=regionOf(e,p);
  if(S.still && t-S.still.t>1200){ S.pauses.push({x:S.still.x,y:S.still.y,d:(t-S.still.t)/1000,t:S.still.t,reg:S.still.reg}); S.events++; }
  if(S.last) S.dist+=Math.hypot(p.x-S.last.x,p.y-S.last.y);
  S.last=p; S.still={...p,t,reg};
  if(!S.trace.length || t-S.trace[S.trace.length-1].t>45){ S.trace.push({x:p.x,y:p.y,t,reg}); S.events++; }
  if(!seeQ){ seeQ=true; requestAnimationFrame(()=>{ seeQ=false; drawSee(); liveObs(); }); }
});
document.addEventListener('pointerdown',e=>{ if(!tracking()) return; const p=apos(e); S.clicks.push({x:p.x,y:p.y,t:now(),reg:regionOf(e,p)}); S.events++; });
/* ---------- windows float above the desktop, and can leave the app ---------- */
const WDEF={wOthers:{l:.17,t:.1,w:.66,h:.8},wDash:{l:.165,b:.08,w:.2,h:.42},wExport:{r:.165,t:.12,w:.38,h:.5},wFour:{l:.18,t:.1,w:.64,h:.78},wGive:{l:.31,t:.16,w:.38},wHelp:{r:.165,b:.08,w:.24,h:.3},wTerms:{r:.16,t:.12,w:.32,h:.56},wSee:{l:.16,t:.12,w:.26,h:.36},wSlip:{r:.165,t:.1,w:.3,mh:.8},wConsent:{l:.3,t:.18,w:.4,mh:.7},wLeave:{l:.33,t:.30,w:.34}};
let zTop=30;
function placeW(w){ const d=WDEF[w.id], a=$('app').getBoundingClientRect(), W=d.w*a.width;
  w.style.width=W+'px'; if(d.h) w.style.height=d.h*a.height+'px'; if(d.mh) w.style.maxHeight=d.mh*a.height+'px';
  w.style.left=(d.l!=null? a.left+d.l*a.width : a.right-d.r*a.width-W)+'px';
  if(d.t!=null){ w.style.top=(a.top+d.t*a.height)+'px'; w.style.bottom='auto'; } else { w.style.top='auto'; w.style.bottom=(innerHeight-(a.bottom-d.b*a.height))+'px'; }
  w.dataset.placed=1; }
function openW(id){ const w=$(id); if(!w.dataset.placed) placeW(w); w.classList.remove('hidden'); w.style.zIndex=++zTop; syncTb(); }
function closeW(id){ $(id).classList.add('hidden'); if(id==='wSlip'){ const g=document.getElementById('provG'); if(g) g.remove(); markRows(null); } syncTb(); }
const isOpen=id=>!$(id).classList.contains('hidden');
function syncTb(){ $('tOth').classList.toggle('on',isOpen('wOthers')); $('tDash').classList.toggle('on',isOpen('wDash')); $('tHelp').classList.toggle('on',isOpen('wHelp')); $('tTerms').classList.toggle('on',isOpen('wTerms')); $('tSee').classList.toggle('on',isOpen('wSee')); $('tGive').classList.toggle('on',isOpen('wGive')); }
document.querySelectorAll('.fw').forEach(w=>{
  const bar=w.querySelector('.tbar'); const x=w.querySelector('[data-x]'); if(x) x.onclick=()=>closeW(w.id);
  w.addEventListener('pointerdown',()=>{ w.style.zIndex=++zTop; });
  let drag=null;
  bar.addEventListener('pointerdown',e=>{ if(e.target.tagName==='BUTTON') return; const r=w.getBoundingClientRect(); drag={dx:e.clientX-r.left,dy:e.clientY-r.top}; bar.setPointerCapture(e.pointerId); });
  bar.addEventListener('pointermove',e=>{ if(!drag) return; const L=Math.max(0,Math.min(innerWidth-w.offsetWidth,e.clientX-drag.dx)), T=Math.max(0,Math.min(innerHeight-Math.min(w.offsetHeight,120),e.clientY-drag.dy)); w.style.left=L+'px'; w.style.top=T+'px'; w.style.bottom='auto'; });
  bar.addEventListener('pointerup',()=>{ drag=null; });
});
$('tHelp').onclick=()=>isOpen('wHelp')?closeW('wHelp'):(renderLog(),openW('wHelp'));
$('tTerms').onclick=()=>isOpen('wTerms')?closeW('wTerms'):(drawTermsW(),openW('wTerms'));
$('tSee').onclick=()=>isOpen('wSee')?closeW('wSee'):(openW('wSee'),drawSee());
$('bMax').onclick=()=>{ $('app').classList.toggle('max'); setTimeout(drawSee,50); };
$('bMin').onclick=()=>{ const a=$('app'); a.classList.add('shake'); setTimeout(()=>a.classList.remove('shake'),400); };
$('bClose').onclick=()=>openW('wLeave');
$('lStay').onclick=()=>closeW('wLeave');
$('lLeave').onclick=()=>{ closeW('wLeave'); reset(); };
function buildCols(){
  const by={}; Object.values(DATA.pools).forEach(a=>a.forEach(l=>{ (by[l.p]=by[l.p]||[]).push(l.q); }));
  const plats=Object.keys(by).sort((a,b)=>by[b].length-by[a].length).slice(0,5), speeds=[70,52,88,61,77];
  $('cols').innerHTML=plats.map((p,i)=>{ let qs=by[p].map(esc);
    while(qs.join(' ').length<1600) qs=qs.concat(qs); const txt=qs.map(q=>`<p>${q}</p>`).join('');
    return `<div class="col"><div class="roll" style="animation-duration:${speeds[i]}s">${txt}${txt}</div></div>`; }).join('');
}
/* ---------- the room: floor and both walls are grids ---------- */
const WG=WALL/4;
const surf=(s,u,h)=>s==='l'?LW(u,h):RW(u,h);
const ckey=c=>`${c.s}:${c.i}:${c.j}`;
const BLOCK=new Set(); for(let i=0;i<4;i++) for(let j=1;j<4;j++) BLOCK.add(`r:${i}:${j}`); BLOCK.add('l:4:3'); BLOCK.add('l:5:3');
function cellPolyS(c){ if(c.s==='f'){ const N=8; return pts([P(c.i/N,c.j/N),P((c.i+1)/N,c.j/N),P((c.i+1)/N,(c.j+1)/N),P(c.i/N,(c.j+1)/N)]); }
  const a=c.i/8,b=(c.i+1)/8,h0=c.j*WG,h1=(c.j+1)*WG; return pts([surf(c.s,a,h0),surf(c.s,b,h0),surf(c.s,b,h1),surf(c.s,a,h1)]); }
function cellMid(c){ return c.s==='f'?P((c.i+.5)/8,(c.j+.5)/8):surf(c.s,(c.i+.5)/8,(c.j+.5)*WG); }
function cellAt(p){
  const a=(p.x-T.x)/U.x, b=(p.y-T.y)/U.y, u=(a+b)/2, v=(b-a)/2;
  if(u>=0&&u<1&&v>=0&&v<1) return {s:'f',i:Math.floor(u*8),j:Math.floor(v*8)};
  let s=(T.x-p.x)/U.x; if(s>=0&&s<1){ const h=T.y+U.y*s-p.y; if(h>=0&&h<WALL) return {s:'l',i:Math.floor(s*8),j:Math.floor(h/WG)}; }
  s=(p.x-T.x)/U.x; if(s>=0&&s<1){ const h=T.y+U.y*s-p.y; if(h>=0&&h<WALL) return {s:'r',i:Math.floor(s*8),j:Math.floor(h/WG)}; }
  return null;
}
function wallGrid(){
  let g='', n=ROOMN(); ['l','r'].forEach(s=>{ for(let i=1;i<n;i++){ const a=surf(s,i/8,0), b=surf(s,i/8,WALL); g+=`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`; }
    for(let j=1;j<4;j++){ const a=surf(s,0,j*WG), b=surf(s,1,j*WG); g+=`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`; } });
  return `<g stroke="#FFFFFF" stroke-opacity=".55" stroke-width="1.2" pointer-events="none">${g}</g>`;
}
function drawRoomSvg(){
  EYE=LW(Math.min(.62,ROOMN()/8-.1),190); sizeTag();
  $('roomSvg').innerHTML=`<g class="px">${drawRoom()}</g><g id="eyeG" class="px"></g><g id="hl"></g><g id="objs" class="px"></g><g id="ghost" class="px" pointer-events="none"></g>`;
  drawObjs();
}
function objSvg(r,o={}){
  const c=r.cell, cw=U.x/8, copy=!!o.copy, live=!S.asked&&!copy, backup=!copy&&r.deleted;
  const mono=copy, lossy=backup, over=mono?MONO:{};
  const tile=mono?'#E6E3EA':'var(--pink)', dash=backup?'stroke-dasharray="4 3"':'', op=backup?' opacity=".5"':'';
  const spr=(x,y,p)=>r.px?pxRects(r.px,x,y,p,mono,lossy):bm(BM[r.key]||BM.folder,x,y,p,over,lossy);
  const refusedMark=(x,y)=>r.refused&&!copy?`<rect x="${x}" y="${y}" width="16" height="16" fill="#fff" stroke="#D63A6E" stroke-width="2"/><path d="M${x+4} ${y+4}l8 8M${x+12} ${y+4}l-8 8" stroke="#D63A6E" stroke-width="2.4"/>`:'';
  const badges=(x,y)=>{ if(live||copy) return ''; let b='';
    if(r.sens==='high') b+=`<rect x="${x}" y="${y}" width="14" height="14" fill="#D63A6E" stroke="var(--ink)" stroke-width="1.5"/><rect x="${x+6}" y="${y+2}" width="2.4" height="6" fill="#fff"/><rect x="${x+6}" y="${y+10}" width="2.4" height="2.4" fill="#fff"/>`;
    if(r.exportable) b+=`<rect x="${x+50}" y="${y+4}" width="10" height="10" fill="#E6E3EA" stroke="var(--ink)" stroke-width="1.4"/><rect x="${x+46}" y="${y}" width="10" height="10" fill="#fff" stroke="var(--ink)" stroke-width="1.4"/>`;
    if(S.deleted&&!r.delOK) b+=`<rect x="${x+20}" y="${y-18}" width="14" height="11" fill="var(--butter)" stroke="var(--ink)" stroke-width="1.5"/><path d="M${x+23} ${y-18} v-4 a4 4 0 0 1 8 0 v4" fill="none" stroke="var(--ink)" stroke-width="1.8"/>`;
    return b; };
  const qm=(x,y)=>r.kind==='inferred'&&r.origin!=='found'?`<rect x="${x}" y="${y}" width="17" height="17" fill="#fff" stroke="var(--ink)" stroke-width="1.8"/><text x="${x+8.5}" y="${y+13.5}" text-anchor="middle" font-family="EAS VHS,Pixelify Sans,monospace" font-size="15" font-weight="600" fill="var(--ink)">?</text>`:'';
  const dm=(x,y)=>r.disputed&&!copy?`<path d="M${x} ${y}l40 -22" stroke="#D63A6E" stroke-width="4"/>`:'';
  const sc=mono?'#E6E3EA':STC[stOf(r)];
  if(c.s==='f'){ const N=8, u0=(c.i+.2)/N, u1=(c.i+.8)/N, v0=(c.j+.2)/N, v1=(c.j+.8)/N, h=21, up=p=>({x:p.x,y:p.y-h}), q=a=>pts(a);
    const A=P(u0,v0), B=P(u1,v0), C=P(u1,v1), D=P(u0,v1), top=[A,B,C,D].map(up), m=cellMid(c), tc={x:m.x,y:m.y-h};
    const cube=`<polygon points="${cellPolyS(c)}" fill="transparent" stroke="none"/><polygon points="${q([D,C,up(C),up(D)])}" fill="${mix(sc,.16)}" stroke="var(--ink)" stroke-width="2" ${dash}/><polygon points="${q([B,C,up(C),up(B)])}" fill="${mix(sc,.32)}" stroke="var(--ink)" stroke-width="2" ${dash}/><polygon points="${q(top)}" fill="${sc}" stroke="var(--ink)" stroke-width="2" ${dash}/>`;
    return `<g${op}>${cube}${spr(tc.x-20,tc.y-42,5)}${qm(tc.x+16,tc.y-50)}${dm(tc.x-20,tc.y+4)}${badges(tc.x-40,tc.y-54)}${refusedMark(tc.x+20,tc.y-56)}</g>`; }
  const h1=(c.j+1)*WG-9, L=c.s==='l', w=L?LW((c.i+1)/8,h1):RW(c.i/8,h1), sx=cw/8;
  const ia=(c.i+.1)/8, ib=(c.i+.9)/8, ih0=c.j*WG+7, ih1=(c.j+1)*WG-7, mat=pts([surf(c.s,ia,ih0),surf(c.s,ib,ih0),surf(c.s,ib,ih1),surf(c.s,ia,ih1)]);
  return `<g${op}><polygon points="${cellPolyS(c)}" fill="${sc}" stroke="none" ${dash}/><polygon points="${mat}" fill="${mono?'#F4F2F6':'#FFFFFF'}" stroke="none"/><g transform="matrix(${sx} ${(L?-.5:.5)*sx} 0 4 ${w.x} ${w.y})">${spr(0,0,1.02)}</g>${refusedMark(w.x+(L?-26:12),w.y-14)}${qm(w.x+(L?-30:14),w.y+18)}${dm(w.x+(L?-34:6),w.y+30)}${!live&&!copy&&(r.sens==='high'||r.exportable)?`<g transform="translate(${w.x-6} ${w.y-12}) scale(.7)">${badges(0,0)}</g>`:''}</g>`;
}
function drawObjs(){
  const rank=r=>r.cell.s==='f'?100+r.cell.i+r.cell.j:r.cell.j;
  $('objs').innerHTML=S.recs.filter(r=>r.cell).sort((a,b)=>rank(a)-rank(b)).map(r=>{ const ex=S.expOn&&r.exportable; return `<g class="obj${(!checkpointBuilding&&r.id===S.fresh)||(ex&&S.expAnim)?' pop':''}" data-id="${r.id}" role="button" tabindex="0" aria-label="${esc(r.title)}">${objSvg(r,ex?{copy:true}:{})}</g>`; }).join('');
  S.fresh=null;
}


/* ================= draft 16: terms stitched from real policies ================= */
Object.assign(BM,{
 mouse:["..kkkk..",".kwwkwk.",".kwwkwk.",".kkkkkk.",".kwwwwk.",".kwwwwk.",".kwwwwk.","..kkkk.."],
 hourglass:["kkkkkkkk",".kyyyyk.","..kyyk..","...kk...","...kk...","..kwyk..",".kyyyyk.","kkkkkkkk"],
 moon:["..kkk...",".kyyk...","kyyk....","kyyk....","kyyk....","kyyyk..k",".kyyykkk","..kkkk.."],
 sun:[".....kk.....",".k...kk...k.","..k......k..","....kkkk....","...kyyyyk...","kk.kyyyyk.kk","kk.kyyyyk.kk","...kyyyyk...","....kkkk....","..k......k..",".k...kk...k.",".....kk....."],
 trail:["k.......","kk......","kwk.....","kwwk....","kwwwk...","kwkk.r..","kk..r.r.","......r."],
 scroll:[".kkkkkk.","kwwwwwwk","kwkkkkwk","kwwwwwwk","kwkkkwwk","kwwwwwwk","kwkkkkwk",".kkkkkk."],
 tag:["...kkkkk","..kwwwwk",".kwkwwwk","kwwwwwwk","kwwwwwk.","kwwwwk..","kwwwk...","kkkk...."],
 cam:["........","..kkk...","kkkkkkkk","kwwkkwwk","kwkbbkwk","kwkbbkwk","kwwkkwwk","kkkkkkkk"]
});
Object.assign(IC,{location:[".kkk.","k...k",".k.k.","..k..","....."],interests:["k.k..","kkk..",".k...","...k.","..kkk"],sharing:["k...k",".k.k.","..k..",".k.k.","k...k"],retention:["kkkkk","k.k.k","k.kkk","k...k","kkkkk"]});
Object.assign(CATN,{location:'Location',interests:'Interests'});
Object.assign(CATP,{location:PAL.sand,interests:PAL.teal});
const short=(s,n=70)=>{ s=String(s||'').replace(/\s+/g,' ').trim(); return s.length>n?s.slice(0,n-1)+'…':s; };
Object.assign(IC,{sources:["kk.kk","k...k",".....","k...k","kk.kk"]});
Object.assign(CATN,{sources:'From elsewhere'});
Object.assign(CATP,{sources:PAL.lilac});
/* ---------- draft 17 mock-up: find yourself, then terms built from your platforms ---------- */
const PR=[
 [1,'Device data','collect','reads screen, language and processor'],
 [2,'Service usage','usage','records pointer, clicks, pauses and reading time'],
 [3,'Location','location','reads time zone and local time'],
 [4,'Face and body','face','asks for the camera, separately'],
 [5,'Inferences','infer','guesses home area and waking hours'],
 [6,'Interests','interests','infers interests from where the pointer rests'],
 [7,'Sharing','sharing','passes copies to partners without notice'],
 [8,'Retention','retention','copies records during the visit'],
 [9,'Change of ownership','buyer','may change owner during the visit'],
 [10,'Data copy','copy','returns provided and measured data only'],
 [11,'Deletion','erase','deletes provided and measured data'],
 [12,'Residual data','kept','keeps backups and guesses'],
 [13,'External sources','sources','brings in data held by other platforms']
];
const ALLP=['Instagram','YouTube','TikTok','Facebook','X','Snapchat','WhatsApp','Spotify','Reddit','Pinterest','LinkedIn','Threads','Twitch','BeReal','Tumblr','Bluesky','Quora','LINE','WeChat','Mastodon','TruthSocial','Parler','Upscrolled','Moltbook'];
/* simulated finds: what a platform plausibly holds about you, with a proposed sensitivity */
const FOUNDMAP={
 Instagram:['message','Direct messages','high'], Facebook:['people','Family members','medium'], WhatsApp:['people','Contacts','medium'],
 Snapchat:['pin','Precise location history','high'], YouTube:['video','Watch history','medium'], TikTok:['video','Watch history','medium'],
 X:['post','Posts','medium'], Spotify:['song','Listening history','medium'], LinkedIn:['card','Workplace and school','medium'],
 Reddit:['post','Comments','medium'], Pinterest:['photo','Saved pins','low'], BeReal:['photo','Daily photos','medium'],
 Threads:['post','Posts','medium'], Twitch:['video','Streams watched','medium'], Tumblr:['post','Reblogs','medium'], Bluesky:['post','Posts','medium'],
 Quora:['message','Questions asked','medium'], LINE:['message','Chats','high'], WeChat:['card','Payments','high'], Mastodon:['post','Posts','medium'],
 TruthSocial:['post','Posts','medium'], Parler:['post','Posts','medium'], Upscrolled:['post','Posts','medium'], Moltbook:['post','Posts','medium']
};
const SENSN={high:'High · a legally sensitive category',medium:'Medium · proposed',low:'Low · proposed'};
let CL=[], TERM_WORDS=0, MINE=[];
function buildCL(plats){
  MINE=plats.slice();
  CL=PR.map(([n,h,cat,does])=>{ const P=DATA.corpus[n], mine=P.s.filter(s=>plats.includes(s.p)), op=mine[0]||P.s[0];
    return {n,h,cat,does,p:op.p,d:op.d,q:op.q,orig:op.o,para:op.para,mine,borrowed:!mine.length,k:new Set(mine.map(s=>s.p)).size,found_in:P.found_in}; });
  TERM_WORDS=CL.reduce((a,c)=>a+(c.mine.length?c.mine:[c]).reduce((b,s)=>b+s.q.split(/\s+/).length,0)+c.h.split(' ').length,0)+90;
}
const PRED=[['move','Records movement'],['guess','Makes guesses'],['all','Returns everything held'],['del','Deletes everything on request'],['pass','Passes data to another company']];
const TODAY=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
const srcTag=s=>`<span class="src">— ${esc(s.p==='TruthSocial'?'Truth Social':s.p)} privacy policy, ${fmtDate(s.d)}</span>`;
const cl=n=>S.lines[n-1];
/* ---------- terms as pop-ups: one window per clause; some required, some optional ---------- */
const OPTIONAL=new Set([3,4,6,13]);
const LEAKY=new Set([3,13]);
const OPTN={3:['No precise location','…but a region is still derived from the time zone'],4:['No face scan','…and no face matching'],6:['No “more like this”','…no interest profile'],13:['No search','…contacts uploaded by others still arrive']};
const RULES={
1:['Screen, processor, language and theme are read.',''],
2:['Time on terms, pointer, clicks and pauses are recorded.',''],
3:['Time zone read; home location guessed.','A region is still worked out from the time zone (✗). No GPS either way.'],
4:['Face scanned (or a stand-in); image search simulated.','No face scan, no image search.'],
5:['Readings become guesses.',''],
6:['Where the pointer rests becomes interests and a profile.','No interests, no profile.'],
7:['Some records go to partners. Simulated.',''],
8:['Extra copies kept over time. Simulated.',''],
9:['The room may be sold. Simulated.',''],
10:['A copy of given and measured items only.',''],
11:['Some records deleted; backups may stay.',''],
12:['Some records stay after deletion.',''],
13:['Other platforms searched. Simulated.','“In other people’s contacts” still appears (✗).']};
const agreed=n=>!!(S.consent&&S.consent[n]&&S.consent[n]!=='no');
const plat=p=>p==='TruthSocial'?'Truth Social':p;
let POPN=0, POPZ=10;
function popWin(title,body,foot,cls=''){
  const w=document.createElement('div'), k=$('pops').children.length;
  const jx=(Math.random()*2-1)*(k?2.6:0), jy=(Math.random()*2-1)*(k?1.8:0);
  w.className='popw '+cls; w.style.left=(13+k*1.5+jx)+'cqw'; w.style.top=(4+k*2.3+jy)+'cqh'; if(k&&!cls) w.style.width=(44+Math.random()*4)+'cqw';
  w.innerHTML=`<div class="ptbar"><span>${title}</span><span class="pwb"><i>_</i><i>□</i><i>×</i></span></div><div class="pbody">${body}</div><div class="pfoot">${foot}</div>`;
  [...$('pops').children].forEach(c=>c.classList.add('back')); w.style.zIndex=++POPZ; $('pops').appendChild(w);
  const P=$('pops'), u=P.clientWidth/100, v=P.clientHeight/100, c=k?((k-1)%8)-3.5:0;
  w.style.left=Math.max(0,(P.clientWidth-w.offsetWidth)/2+(c*1.4+jx)*u)+'px'; w.style.top=Math.max(0,(P.clientHeight-w.offsetHeight)/2+(c*2.2+jy)*v)+'px';
  dragPop(w); return w;
}
function dragPop(w){
  const bar=w.querySelector('.ptbar');
  w.addEventListener('pointerdown',()=>{ w.style.zIndex=++POPZ; },true);
  bar.addEventListener('pointerdown',e=>{ if(e.button) return; e.preventDefault();
    const box=$('pops').getBoundingClientRect(), r=w.getBoundingClientRect(), ox=e.clientX-r.left, oy=e.clientY-r.top;
    w.style.zIndex=++POPZ; w.classList.add('dragging'); bar.setPointerCapture(e.pointerId);
    const mv=ev=>{ const x=Math.min(Math.max(ev.clientX-ox-box.left,-r.width*.6),box.width-r.width*.4), y=Math.min(Math.max(ev.clientY-oy-box.top,0),box.height-bar.offsetHeight);
      w.style.left=x+'px'; w.style.top=y+'px'; };
    const up=()=>{ bar.removeEventListener('pointermove',mv); bar.removeEventListener('pointerup',up); w.classList.remove('dragging'); };
    bar.addEventListener('pointermove',mv); bar.addEventListener('pointerup',up);
  });
}
function startTerms(){
  sampleMode=false;reportDemo(0);
  $('pops').innerHTML=''; $('pops').classList.remove('hidden'); $('find').classList.add('hidden'); $('refuseCard').classList.add('hidden');
  S.t0=now(); S.consent={}; S.readOne=0; S.allAt=0;
  const nS=CL.reduce((a,c)=>a+Math.max(1,c.mine.length),0), mins=Math.max(1,Math.round(TERM_WORDS/250));
  const w=popWin('My Room · Terms of Service',
    `<h1 class="ph">Before entering</h1>
     <div class="stats"><div><b>${CL.length}</b><span>terms</span></div><div><b>24</b><span>platforms</span></div><div><b>${nS}</b><span>real sentences</span></div><div><b>${mins}′</b><span>to read it all</span></div></div>
     <div class="kinds"><span class="badge req">REQUIRED</span> refusal ends the visit <span class="badge opt">OPTIONAL</span> say no and the room changes</div>`,
    `<span class="pnote">0 of ${CL.length}</span><span class="row"><button class="go ghost sm" data-a="refuse">Refuse all</button><button class="go sm" data-a="start">Read the terms →</button></span>`,'intro');
  w.querySelector('[data-a=refuse]').onclick=()=>leave(null);
  w.querySelector('[data-a=start]').onclick=()=>{ S.pred={}; stamp(w,'opened'); clauseWin(0); if(S.presentationSample){focusTour(currentPop());reportWalkCue('required');} };
}
function stamp(w,t){ w.querySelectorAll('.pfoot button').forEach(b=>b.disabled=true); const s=document.createElement('span'); s.className='stamp'; s.textContent=t; w.querySelector('.ptbar span').appendChild(s); }
function clauseWin(i){
  const c=CL[i], opt=OPTIONAL.has(c.n), others=c.mine.slice(1), answered=i;
  const bar=Array.from({length:24},(_,k)=>`<i class="${k<c.found_in?'on':''}"></i>`).join('');
  const w=popWin(`My Room · Term ${c.n} of ${CL.length}`,
    `<div class="chead">${iconSvg(IC[c.cat]||IC.unknown)}<div><span class="badge ${opt?'opt':'req'}">${opt?'OPTIONAL':'REQUIRED'}</span><h2 class="ph2">${c.h}</h2></div></div>
     <div class="pbar" title="${c.found_in} of 24 platforms describe this">${bar}<span>${c.found_in} of 24 platforms</span></div>
     <q class="op">${esc(c.q)}${srcTag(c)}</q>
     <div class="prule"><b>RULE</b><span><i>Agree →</i> ${RULES[c.n][0]}</span>${RULES[c.n][1]?`<span><i>No →</i> ${RULES[c.n][1]}</span>`:''}</div>
     ${others.length?`<details class="more"><summary>+${others.length} more saying the same</summary>${others.map(s=>`<q>${esc(s.q)}${srcTag(s)}</q>`).join('')}</details>`:''}`,
    `<span class="pnote">${answered}/${CL.length}</span><span class="row">${(answered>=4||S.presentationSample)?`<button class="go ghost sm allbtn" data-a="all">Agree to all</button>`:''}<button class="go ghost sm" data-a="no">${opt?'No thanks':'Leave'}</button><button class="go sm" data-a="yes">Agree</button></span>`);
  const go=v=>{ S.consent[c.n]=v; if(v!=='all') S.readOne++; stamp(w,v==='no'?(LEAKY.has(c.n)?'✗ refused…':'✗ refused'):'✓ agreed');
    if(S.presentationSample&&c.n===1){S.consent[2]='all';clauseWin(CL.findIndex(t=>t.n===3));focusTour(currentPop());reportWalkCue('optional');}
    else if(S.presentationSample&&c.n===3){completeSampleConsent(i+1);reportWalkCue('conditions');}
    else if(i+1<CL.length) clauseWin(i+1); else finishTerms();
  };
  w.querySelector('[data-a=yes]').onclick=()=>go('yes');
  w.querySelector('[data-a=no]').onclick=()=>{ if(opt) go('no'); else {const guided=S.presentationSample;leave(c);if(guided){focusTour($('cardSvg'));reportWalkCue('refusal');}} };
  const a=w.querySelector('[data-a=all]'); if(a) a.onclick=()=>{ S.allAt=i; for(let j=i;j<CL.length;j++) S.consent[CL[j].n]='all'; stamp(w,'✓ agreed to all'); if(S.presentationSample){completeSampleConsent(i);reportWalkCue('conditions');}else finishTerms(); };
}
function finishTerms(immediate=false){
  reportDemo(1);
  S.tAccept=(now()-S.t0)/1000;
  S.lines=CL.map(c=>({...c,updates:[],t:now(),owner:'terms',agreed:S.consent[c.n]!=='no'}));
  S.screen='find'; $('recLamp').hidden=false;
  const nNo=CL.filter(c=>S.consent[c.n]==='no').length, nAll=CL.filter(c=>S.consent[c.n]==='all').length;
  log(`${CL.length-nNo} of ${CL.length} terms accepted${nAll?`, ${nAll} via “Agree to all”`:''}.`);
  const visit=S.visit, openFind=()=>{if(S.visit!==visit)return; $('pops').classList.add('hidden'); prepFind(); $('find').classList.remove('hidden'); if(!immediate)setTimeout(()=>{if(S.visit===visit)$('fName').focus()},50);};
  if(immediate)openFind();else setTimeout(openFind,500);
}
function leave(c){
  const card=buildCard(c); fresh(); $('pops').classList.add('hidden'); $('refuseCard').classList.remove('hidden'); $('cardSvg').innerHTML=card; S.card=card;
  $('cardNote').textContent='Nothing kept. Reading time measured in this tab, then discarded.';
}
function prepFind(){
  const face=agreed(4), search=agreed(13);
  const loc=agreed(3);
  [['fLoc',loc,'Location · term 3 refused'],['fFace',face,'Face scan · term 4 refused']].forEach(([id,ok,t])=>{ const b=$(id); b.classList.toggle('off',!ok); b.classList.remove('done'); b.disabled=!ok; if(!ok) b.title=t; });
  $('fGo').classList.toggle('hidden',!search); $('fRes').innerHTML=''; $('lChip').classList.add('hidden'); $('uChip').classList.add('hidden'); $('faceBox').classList.add('hidden'); $('fCity').value='';
  $('fNext').disabled=search; $('fNote').textContent='Simulated search · nothing sent or stored';
  S.askQ=S.presentationSample?[]:[loc&&'loc',face&&'face'].filter(Boolean); if(!S.presentationSample)setTimeout(nextAsk,900);
}
function sysAsk(kind){ const A=$('sysAsk'); A.dataset.k=kind; A.classList.remove('hidden');
  A.style.setProperty('--ax',kind==='loc'?'3.6cqw':'.75cqw');
  $('sysT').textContent=kind==='loc'?'My Room wants to use location':'My Room wants to use the camera';
  $('sysS').textContent=kind==='loc'?'Clause 3, accepted':'Clause 4, accepted';
  $('sysPhoto').classList.toggle('hidden',kind!=='face'); $(kind==='loc'?'fLoc':'fFace').classList.add('on'); }
function closeAsk(){ $('sysAsk').classList.add('hidden'); $('fLoc').classList.remove('on'); $('fFace').classList.remove('on'); }
function nextAsk(){ if($('find').classList.contains('hidden')||!S.askQ||!S.askQ.length||!$('sysAsk').classList.contains('hidden')) return; sysAsk(S.askQ.shift()); }
function nearCity(lat,lon){ let best=CITY[0],bd=1e9; CITY.forEach(c=>{ const d=(c[1]-lat)**2+((c[2]-lon)*Math.cos(lat*Math.PI/180))**2; if(d<bd){ bd=d; best=c; } }); return best; }
async function readLocation(){ const ch=$('lChip'); ch.textContent='locating…'; ch.classList.remove('hidden');
  let pos=null; try{ pos=await new Promise((ok,no)=>{ if(!navigator.geolocation) return no(); navigator.geolocation.getCurrentPosition(ok,no,{timeout:5000,maximumAge:60000}); }); }catch(e){ pos=null; }
  let name, how;
  if(pos){ const c=nearCity(pos.coords.latitude,pos.coords.longitude); name=c[0]; how='GPS'; S.geo={lat:pos.coords.latitude,lon:pos.coords.longitude,acc:Math.round(pos.coords.accuracy)}; }
  else { const c=sessionCity(); name=c.name; how='time zone'; }
  S.city=name; $('fCity').value=name; ch.textContent=`near ${name}`; ch.title=`from ${how}`; $('fLoc').classList.add('done');
  log(`Location read: near ${name} (${how}).`,3); }
$('fLoc').onclick=()=>{ if($('fLoc').disabled) return; if(!$('sysAsk').classList.contains('hidden')&&$('sysAsk').dataset.k==='loc'){ closeAsk(); return; } closeAsk(); sysAsk('loc'); };
$('fAddU').onclick=()=>{ const c=$('uChip'); c.classList.toggle('hidden'); if(!c.classList.contains('hidden')) $('fUser').focus(); else $('fUser').value=''; };
$('sysYes').onclick=()=>{ const k=$('sysAsk').dataset.k; closeAsk(); if(k==='loc') readLocation().then(nextAsk); else startCamScan().then(nextAsk); };
$('sysNo').onclick=()=>{ const k=$('sysAsk').dataset.k; closeAsk(); log(k==='loc'?'Location prompt blocked.':'Camera prompt blocked.',k==='loc'?3:4); nextAsk(); };
$('sysPhoto').onclick=()=>{ closeAsk(); $('fPhoto').click(); };
$('backTerms').onclick=()=>{ fresh(); startTerms(); };
$('saveCard').onclick=async()=>{ const n=$('cardNote');
  try{ const blob=await svgPng(S.card||buildCard(null),1000,700); await saveFile('my_room_refusal_card.png',new Uint8Array(await blob.arrayBuffer())); n.textContent='Saved.'; }
  catch(e){ n.textContent=e&&e.code==='declined'?'Not saved.':'Saving isn’t available in this view.'; } };
$('tPrev').onclick=()=>{
  S.screen='reread'; S.rereadStart=now(); $('enter').classList.remove('up'); $('find').classList.add('hidden'); $('pops').innerHTML=''; $('pops').classList.remove('hidden');
  const w=popWin('My Room · Terms',`<h1 class="ph">Accepted terms</h1><ul class="clist">${S.lines.map(l=>`<li class="${l.agreed?'':'no'}"><b>${l.agreed?(S.consent[l.n]==='all'?'✓ all':'✓'):'✗'}</b> ${l.n}. ${esc(l.h)} <span>${plat(l.p)}, ${fmtDate(l.d)} · in ${l.found_in} of 24</span></li>`).join('')}</ul>`,
    `<span class="pnote">${S.readOne} read one by one · ${CL.length-S.readOne} by “Agree to all”</span><span class="row"><button class="go sm" data-a="back">Back to the room</button></span>`,'intro');
  w.querySelector('[data-a=back]').onclick=()=>{ S.reread+=(now()-S.rereadStart)/1000; $('enter').classList.add('up'); $('pops').classList.add('hidden'); S.screen=S.asked?'roomview':'room';
    if(!S.asked){ if(!S.obs.reread) S.obs.reread=made('observed','scroll','Re-read the terms',`${Math.round(S.reread)}s`,2); else { S.obs.reread.value=`${Math.round(S.reread)}s`; drawSides(true); } } };
};

/* ---------- after agreeing: the room looks for you (simulated search + face scan) ---------- */
let FOUND=[], FNAME='';
function seeded(str){ let h=2166136261; for(const ch of str){ h^=ch.charCodeAt(0); h=Math.imul(h,16777619); } return ()=>{ h^=h<<13; h^=h>>>17; h^=h<<5; return ((h>>>0)%10000)/10000; }; }
function handles(name){ const w=name.toLowerCase().normalize('NFKD').replace(/[^a-z\s]/g,'').trim().split(/\s+/).filter(Boolean); if(!w.length) return ['user'];
  return [w.join(''),w.join('.'),w.join('_'),(w[0][0]||'')+w[w.length-1],w[0]+(w.length>1?w[w.length-1][0]:'')+'_']; }
/* ---------- face scan: real camera if available, otherwise a simulated scan; the structure is shown either way ---------- */
const FACE16=[
 "................","....hhhhhhhh....","...hhhhhhhhhh...","..hhhhhhhhhhhh..","..hhssssssssshh.","..hsssssssssssh.",".hssessssssessh.",".hsseessssseesh.",
 ".hssssssnssssss.",".hssssssnssssss.","..ssssssssssss..","..sssmmmmmmsss..","...sssssssssss..","....sssssssss...",".....sssssss....","......ssss......"];
const FACEC={h:[74,58,82],s:[238,198,184],e:[46,37,71],n:[214,170,158],m:[196,96,120],'.':[200,226,244]};
const LM=(()=>{ const P=[];
  for(let i=0;i<17;i++){ const a=Math.PI*(0.08+0.84*i/16); P.push([50-36*Math.cos(a),44+40*Math.sin(a)]); }            // jaw
  for(let i=0;i<5;i++){ P.push([24+i*5,30-Math.sin(i/4*Math.PI)*4]); } for(let i=0;i<5;i++){ P.push([56+i*5,30-Math.sin(i/4*Math.PI)*4]); } // brows
  for(let i=0;i<4;i++) P.push([50,36+i*6]); for(let i=0;i<5;i++) P.push([42+i*4,58+Math.abs(i-2)*-1]);               // nose
  const eye=(cx)=>{ for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; P.push([cx+7*Math.cos(a),40+3.2*Math.sin(a)]); } }; eye(33); eye(67);  // eyes
  for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; P.push([50+14*Math.cos(a),73+5*Math.sin(a)]); }                      // outer lip
  for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; P.push([50+9*Math.cos(a),73+2.4*Math.sin(a)]); }                       // inner lip
  return P; })();
const LMG=[[0,17],[17,22],[22,27],[27,31],[31,36],[36,42],[42,48],[48,60],[60,68]];
function drawMesh(n,stage){
  const P=p=>FIT?[FIT.x+(p[0]-50)*FIT.kx,FIT.y+(p[1]-49)*FIT.ky]:p, pts=LM.slice(0,n).map(P); let s='';
  if(stage>=0){ const a=FIT?FIT.x-31:8, b=FIT?FIT.x+31:92, c=FIT?FIT.y-31:8, d=FIT?FIT.y+31:92; s+=`<path d="M${a} ${c}h12M${a} ${c}v12M${b} ${c}h-12M${b} ${c}v12M${a} ${d}h12M${a} ${d}v-12M${b} ${d}h-12M${b} ${d}v-12" stroke="#D63A6E" stroke-width="2" fill="none"/>`; }
  LMG.forEach(([a,b])=>{ const seg=pts.slice(a,Math.min(b,n)); if(seg.length>1) s+=`<polyline points="${seg.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#fff" stroke-width=".7" opacity=".8"${a>=36&&a<48||a>=48?' ':''}/>`; });
  if(stage>=2){ const T=[[36,45],[39,42],[30,48],[30,54],[8,30],[0,16],[19,24],[33,51]]; T.forEach(([a,b])=>{ const A=P(LM[a]),B=P(LM[b]); s+=`<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="#D63A6E" stroke-width=".6" stroke-dasharray="1.5 1.5"/>`; }); }
  s+=pts.map(p=>`<rect x="${p[0]-1.1}" y="${p[1]-1.1}" width="2.2" height="2.2" fill="#D63A6E"/>`).join('');
  $('faceMesh').innerHTML=s;
}
function simFace(g){ g.save(); g.scale(2,2); FACE16.forEach((row,j)=>[...row].forEach((ch,i)=>{ const c=FACEC[ch]||FACEC['.'], v=(Math.random()*10-5)|0; g.fillStyle=`rgb(${c[0]+v},${c[1]+v},${c[2]+v})`; g.fillRect(i,j,1,1); })); g.restore(); }
const XLM=[[15.1,53.9],[17.1,60.2],[19.9,66.0],[23.6,71.2],[27.9,75.6],[32.9,79.2],[38.3,81.8],[44.1,83.5],[50.0,84.0],[55.9,83.5],[61.7,81.8],[67.1,79.2],[72.1,75.6],[76.4,71.2],[80.1,66.0],[82.9,60.2],[84.9,53.9],[24,30.0],[29,27.2],[34,26.0],[39,27.2],[44,30.0],[56,30.0],[61,27.2],[66,26.0],[71,27.2],[76,30.0],[50,36],[50,42],[50,48],[50,54],[42,56],[46,57],[50,58],[54,57],[58,56],[40.0,40.0],[36.5,42.8],[29.5,42.8],[26.0,40.0],[29.5,37.2],[36.5,37.2],[74.0,40.0],[70.5,42.8],[63.5,42.8],[60.0,40.0],[63.5,37.2],[70.5,37.2],[64.0,73.0],[62.1,75.5],[57.0,77.3],[50.0,78.0],[43.0,77.3],[37.9,75.5],[36.0,73.0],[37.9,70.5],[43.0,68.7],[50.0,68.0],[57.0,68.7],[62.1,70.5],[59.0,73.0],[56.4,74.7],[50.0,75.4],[43.6,74.7],[41.0,73.0],[43.6,71.3],[50.0,70.6],[56.4,71.3],[15.1,32.5],[22.3,20.9],[34.7,12.9],[50.0,10.0],[65.3,12.9],[77.7,20.9],[84.9,32.5],[50,20],[22,56],[78,56],[34,62],[66,62],[50,88]], XTRI=[[70,19,69],[20,19,70],[2,76,78],[24,72,73],[24,23,72],[72,75,71],[23,75,72],[75,70,71],[75,20,70],[48,13,12],[11,48,12],[49,48,11],[13,79,14],[48,79,13],[3,2,78],[17,68,69],[76,1,0],[1,76,2],[74,26,73],[75,21,20],[22,75,23],[21,22,27],[22,21,75],[5,6,80],[57,34,58],[79,59,58],[59,79,48],[19,18,69],[18,17,69],[76,38,78],[38,31,78],[25,24,73],[26,25,73],[42,74,16],[42,26,74],[5,53,6],[53,52,6],[52,7,6],[7,8,80],[6,7,80],[7,51,8],[51,7,52],[10,49,11],[10,50,49],[10,11,80],[35,79,58],[34,35,58],[33,57,32],[33,34,57],[18,40,17],[40,18,19],[77,42,16],[15,77,16],[77,15,14],[79,77,14],[47,25,26],[42,47,26],[25,47,24],[54,5,4],[54,53,5],[54,78,55],[3,54,4],[54,3,78],[57,56,32],[56,31,32],[78,56,55],[31,56,78],[10,9,50],[51,9,8],[9,51,50],[8,9,80],[9,10,80],[33,30,34],[35,30,29],[30,35,34],[30,33,32],[30,31,29],[31,30,32],[17,39,68],[40,39,17],[68,39,0],[39,76,0],[39,38,76],[41,19,20],[41,40,19],[21,41,20],[77,43,42],[35,43,79],[43,77,79],[36,21,27],[36,41,21],[28,36,27],[36,28,29],[28,45,29],[22,45,27],[45,28,27],[31,37,29],[37,36,29],[38,37,31],[24,46,23],[47,46,24],[46,22,23],[46,45,22],[44,43,35],[44,35,29],[45,44,29]];
let PICO=null, FIT=null; const DETC=document.createElement('canvas');
function picoInit(){ if(PICO) return PICO; const b=atob(CASCADE_B64), u=new Int8Array(b.length); for(let i=0;i<b.length;i++) u[i]=b.charCodeAt(i)<<24>>24; PICO=pico.unpack_cascade(u); return PICO; }
function detectFace(src,sw,sh){
  const sc=Math.max(sw/200,sh/150,1), w=Math.round(sw/sc), h=Math.round(sh/sc); DETC.width=w; DETC.height=h;
  const g=DETC.getContext('2d',{willReadFrequently:true}); g.drawImage(src,0,0,w,h); const d=g.getImageData(0,0,w,h).data, px=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++) px[i]=(2*d[i*4]+7*d[i*4+1]+d[i*4+2])/10;
  let ds=pico.run_cascade({pixels:px,nrows:h,ncols:w,ldim:w},picoInit(),{shiftfactor:.1,minsize:20,maxsize:Math.min(w,h),scalefactor:1.1});
  ds=pico.cluster_detections(ds,.2).filter(x=>x[3]>6).sort((p,q)=>q[3]-p[3]); if(!ds.length) return null;
  const [r,c,z,q]=ds[0]; return {x:c*sc,y:r*sc,s:z*sc,q}; }
const INK='#2B2540', PAPER='#E9E4F2', MV='#3CFF7A', MVR='#FF3B6B';
function grayOf(cv,n){ const c=document.createElement('canvas'); c.width=c.height=n; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(cv,0,0,n,n); const d=g.getImageData(0,0,n,n).data, v=new Float32Array(n*n); for(let i=0;i<n*n;i++) v[i]=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2]; return v; }
function stretch(v){ const n=Math.round(Math.sqrt(v.length)), a0=Math.floor(n*.28), a1=Math.ceil(n*.72), c=[]; for(let y=a0;y<a1;y++) for(let x=a0;x<a1;x++) c.push(v[y*n+x]); const s=c.sort((a,b)=>a-b), lo=s[Math.floor(s.length*.03)], hi=s[Math.floor(s.length*.97)]; return v.map(x=>Math.max(0,Math.min(255,(x-lo)/Math.max(1,hi-lo)*255))); }
function thresh(v){ const n=Math.round(Math.sqrt(v.length)), a0=Math.floor(n*.28), a1=Math.ceil(n*.72); let m=0,k=0; for(let y=a0;y<a1;y++) for(let x=a0;x<a1;x++){ m+=v[y*n+x]; k++; } m/=k; return Uint8Array.from(v,x=>x<m?1:0); }
function dither(v,n){ const a=Float32Array.from(v), o=new Uint8Array(n*n);
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){ const i=y*n+x, q=a[i]<128?0:255, e=a[i]-q; o[i]=q?0:1;
    if(x+1<n) a[i+1]+=e*7/16; if(y+1<n){ if(x>0) a[i+n-1]+=e*3/16; a[i+n]+=e*5/16; if(x+1<n) a[i+n+1]+=e/16; } } return o; }
function drawBits(c,bits,n,ink,paper){ const g=c.getContext('2d'), S=c.width, k=S/n; g.fillStyle=paper; g.fillRect(0,0,S,S); g.fillStyle=ink; for(let i=0;i<n*n;i++) if(bits[i]) g.fillRect(Math.floor((i%n)*k),Math.floor(Math.floor(i/n)*k),Math.ceil(k),Math.ceil(k)); }
function keptFace(crop,seed){ // 80 x 80 dots; coarser toward the bottom; stray blocks
  const n=80, v=stretch(grayOf(crop,n)), bits=dither(v,n), R=seeded(seed), c20=thresh(stretch(grayOf(crop,20))), c40=dither(stretch(grayOf(crop,40)),40);
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){ const i=y*n+x; if(y>=66) bits[i]=c20[Math.floor(y/4)*20+Math.floor(x/4)]; else if(y>=56) bits[i]=c40[Math.floor(y/2)*40+Math.floor(x/2)]; }
  const put=(x,y,s,val)=>{ for(let j=0;j<s;j++) for(let i=0;i<s;i++){ const X=x+i,Y=y+j; if(X>=0&&Y>=0&&X<n&&Y<n) bits[Y*n+X]=val; } };
  for(let k=0;k<70;k++){ const x=R()*n|0, y=R()*n|0, dx=(x-40)/27, dy=(y-36)/33, out=dx*dx+dy*dy>1; const s=R()<.8?1:R()<.7?2:4; if(out&&R()<.55) put(x,y,s,1); else if(!out) put(x,y,s,0); }
  return bits; }
async function runScan(mode,el,op=null){
  const visit=S.visit, valid=()=>S.visit===visit&&(!op||activeFaceScan===op);
  if(!valid())return;
  const V=$('scanV'), cv=$('scanCv'), g=cv.getContext('2d',{willReadFrequently:true}), list=$('scanList'), W=320, sim=mode==='standin';
  $('fFace').disabled=true; V.classList.remove('hidden'); $('scanStrip').innerHTML=''; $('scanDone').disabled=true; list.innerHTML=''; $('scanNote').textContent='';
  const add=(t,st)=>{ const li=document.createElement('li'), k=sim?'sim':st, lab={meas:'MEASURED',derived:'DERIVED',sim:'SIMULATED'}[k]; li.innerHTML=`<span>${esc(t)}</span><span class="stc ${k}">${lab}</span>`; list.appendChild(li); return li; };
  log(mode==='camera'?'Camera on: face scan.':mode==='photo'?'Photo loaded: face scan.':'No camera here: simulated face scan.',4);
  let src=el; if(sim){ const c=document.createElement('canvas'); c.width=c.height=W; const t=document.createElement('canvas'); t.width=t.height=32; simFace(t.getContext('2d')); const q=c.getContext('2d'); q.imageSmoothingEnabled=false; q.fillStyle='#cfd8e6'; q.fillRect(0,0,W,W); q.drawImage(t,0,0,W,W); src=c; }
  const crop=document.createElement('canvas'); crop.width=crop.height=W; const cg=crop.getContext('2d',{willReadFrequently:true});
  const D=mode==='camera'?6400:4800, t0=now(); let sm=null, hits=0, tries=0, prev=null, mot=0, nm=0, bri=0, nb=0, sym=0, ns=0, said={}, foundLi=null, vec=[];
  const once=(k,f)=>{ if(!said[k]){ said[k]=1; f(); } };
  while(now()-t0<D){ if(!valid())return; const p=(now()-t0)/D, w=src.videoWidth||src.naturalWidth||src.width, h=src.videoHeight||src.naturalHeight||src.height;
    if(sim) sm={x:160,y:170,s:200,q:0};
    else if(w&&h&&(mode==='camera'||tries<1)){ tries++; let f=null; try{ f=detectFace(src,w,h); }catch(e){ f=null; }
      if(f){ hits++; sm=sm?{x:sm.x*.55+f.x*.45,y:sm.y*.55+f.y*.45,s:sm.s*.7+f.s*.3,q:f.q}:f; } }
    const side=sm?sm.s*1.9:Math.min(w,h), cx=sm?sm.x:w/2, cy=sm?sm.y+sm.s*.08:h/2;
    cg.save(); cg.fillStyle='#cfcbd8'; cg.fillRect(0,0,W,W); if(mode==='camera'){ cg.translate(W,0); cg.scale(-1,1); } if(w&&h) cg.drawImage(src,cx-side/2,cy-side/2,side,side,0,0,W,W); cg.restore();
    g.drawImage(crop,0,0);
    const sg=grayOf(crop,24); let b=0,m=0,sy=0; for(let i=0;i<576;i++){ b+=sg[i]; if(prev) m+=Math.abs(sg[i]-prev[i]); } for(let y=4;y<20;y++) for(let x=0;x<12;x++) sy+=Math.abs(sg[y*24+6+x%6]-sg[y*24+17-x%6]);
    if(prev){ mot+=m/576; nm++; } prev=sg; bri+=b/576; nb++; sym+=sy/96; ns++;
    const S=W/1.9, fx=160, fy=160-S*.08, pt=q=>[fx+(q[0]-50)*.74/62.5*S, fy+(q[1]-49)*.7/62.5*S];
    g.lineWidth=1; g.font="12px 'DotGothic16',monospace"; g.textBaseline='top';
    if(!sm){ const y=(now()/6)%W; g.fillStyle='rgba(60,255,122,.18)'; g.fillRect(0,y,W,3); g.fillStyle=MV; g.fillText('SEARCHING FOR A FACE…',10,10); }
    else { const bx=fx-S/2, by=fy-S/2; g.strokeStyle=MV; g.lineWidth=1.5; g.strokeRect(bx,by,S,S);
      const P=XLM.map(pt), np=Math.round(Math.min(1,Math.max(0,(p-.18)/.22))*P.length), nt=Math.round(Math.min(1,Math.max(0,(p-.36)/.26))*XTRI.length);
      g.strokeStyle='rgba(60,255,122,.75)'; g.lineWidth=.8; g.beginPath(); for(let k=0;k<nt;k++){ const [a,c,d]=XTRI[k]; g.moveTo(...P[a]); g.lineTo(...P[c]); g.lineTo(...P[d]); g.closePath(); } g.stroke();
      g.fillStyle=MVR; for(let k=0;k<np;k++) g.fillRect(P[k][0]-1.6,P[k][1]-1.6,3.2,3.2);
      if(p>.62){ const L=[nm&&mot/nm>6?'Moving':'Sits_still', sym/ns<22?'Frontal':'Turned', bri/nb<70?'Dim_light':bri/nb>170?'Bright_light':'Even_light']; g.fillStyle=MV; g.font="15px 'DotGothic16',monospace"; L.forEach((t,i)=>{ g.fillText(t,bx+4,Math.max(4,by-20*(L.length-i))); }); }
      if(p>.8){ if(!vec.length){ const v=grayOf(crop,16); for(let i=0;i<128;i++) vec.push((((v[i*2]+v[i*2+1])/2)/255).toFixed(2)); }
        g.fillStyle='rgba(29,26,38,.78)'; g.fillRect(0,W-40,W,40); g.fillStyle=MV; g.font="11px 'DotGothic16',monospace"; const off=Math.floor((now()-t0)/90)%128;
        g.fillText(vec.slice(off).concat(vec).slice(0,9).join('  '),8,W-34); g.fillText('128 numbers · face template',8,W-18); } }
    if(sm) once('f',()=>{ foundLi=add(sim?'Stand-in face':`Face found · score ${Math.round(sm.q)}`,'meas'); });
    if(p>.3&&sm) once('p',()=>add(`${XLM.length} points, ${XTRI.length} triangles · fitted to the box`,'sim'));
    if(p>.64&&sm) once('l',()=>{ add(nm&&mot/nm>6?'Moving':'Sits still','meas'); add(sym/ns<22?'Frontal':'Turned','derived'); add(bri/nb<70?'Dim light':bri/nb>170?'Bright light':'Even light','meas'); add(sm.s/Math.min(w||1,h||1)>.45?'Close to the screen':'At arm’s length','derived'); });
    if(p>.82&&sm) once('n',()=>add('Face → 128 numbers','derived'));
    await wait(mode==='camera'?70:100); }
  if(!valid())return;
  const real=!sim, ok=!real||!!sm; if(!ok) add('No face found · image stored anyway','meas');
  if(!vec.length){ const v=grayOf(crop,16); for(let i=0;i<128;i++) vec.push((((v[i*2]+v[i*2+1])/2)/255).toFixed(2)); }
  // result: the strip of resolutions, then the kept face
  const strip=$('scanStrip'), fig=(lab)=>{ const f=document.createElement('figure'), c=document.createElement('canvas'); c.width=c.height=160; f.appendChild(c); const cap=document.createElement('figcaption'); cap.textContent=lab; f.appendChild(cap); strip.appendChild(f); return c; };
  const prep=document.createElement('canvas'); prep.width=prep.height=W; const pg2=prep.getContext('2d'); pg2.drawImage(crop,0,0);
  if(sm){ const S2=W/1.9, gx=160, gy=160-S2*.08, gr=pg2.createRadialGradient(gx,gy,S2*.66,gx,gy,S2*.98); gr.addColorStop(0,'rgba(255,255,255,0)'); gr.addColorStop(1,'rgba(255,255,255,1)');
    pg2.save(); pg2.beginPath(); pg2.rect(0,0,W,W*.66); pg2.clip(); pg2.fillStyle=gr; pg2.fillRect(0,0,W,W); pg2.restore(); }
  const kept=keptFace(prep,vec.join(''));
  [8,16,32,64].forEach(n=>drawBits(fig(`${n} × ${n}`),thresh(stretch(grayOf(prep,n))),n,'#1d1a26','#fff'));
  drawBits(fig('80 × 80 · kept'),kept,80,'#1d1a26','#fff');
  { const c=fig(sim?'stand-in':'photo · not kept'), q=c.getContext('2d'); q.filter='grayscale(1)'; q.drawImage(crop,0,0,160,160); q.filter='none'; }
  for(let k=0;k<12;k++){ if(!valid())return; drawBits(cv,keptFace(prep,vec.join('')+k),80,INK,PAPER); await wait(60); } if(!valid())return; drawBits(cv,kept,80,INK,PAPER);
  add('Kept: 80 × 80 dots + 128 numbers','derived');
  const fc=$('faceCv'); drawBits(fc,kept,80,INK,PAPER); $('faceMesh').innerHTML='';
  $('faceRead').textContent=`Face template: [${vec.filter((_,i)=>i%16===5).join(', ')}, …] · 128 numbers${real?'':' · simulated'}`;
  const c16=document.createElement('canvas'); c16.width=c16.height=16; const q16=c16.getContext('2d'); q16.drawImage(crop,0,0,16,16); const d16=q16.getImageData(0,0,16,16).data, px=[];
  for(let j=0;j<16;j++){ px.push([]); for(let i=0;i<16;i++){ const k=(j*16+i)*4; px[j].push([d16[k],d16[k+1],d16[k+2]]); } }
  S.face={px,motion:nm?mot/nm:0,simulated:!real,found:real&&ok,mode,vec};
  $('faceNote').textContent=mode==='camera'?'Done · camera off · kept in this tab':mode==='photo'?'Done · photo kept in this tab':'Camera blocked here · stand-in face · simulated';
  $('scanNote').textContent=mode==='camera'?'Camera off.':sim?'Camera unavailable or denied · simulated stand-in.':'Photo input · camera off.';
  if(DEMO&&S.presentationSample&&S.screen==='find'&&S.found){S.found=null; $('fRes').innerHTML=''; $('fNext').disabled=true; $('fNote').textContent='Face input changed · run simulated search again.';}
  log(real?(ok?`Face found (${hits} of ${tries} frames). Stored as 80 × 80 dots and 128 numbers.`:'No face found. The image was stored anyway.'):'Simulated face scan finished.',4);
  $('scanDone').disabled=false; $('fFace').disabled=false; $('faceBox').classList.remove('hidden'); $('fFace').classList.add('done');
}
$('scanDone').onclick=()=>$('scanV').classList.add('hidden');
$('fFace').onclick=()=>{ if($('fFace').disabled) return; closeAsk(); sysAsk('face'); };
async function startCamScan(){
  if(!agreed(4)||activeFaceScan)return;
  const op={visit:S.visit,stream:null};activeFaceScan=op;notifyScanBusy(true);
  let v=null;
  const valid=()=>activeFaceScan===op&&S.visit===op.visit;
  $('fFace').disabled=true;
  try{
    try{
      op.stream=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480,facingMode:'user'},audio:false});
      if(!valid())return;
      v=document.createElement('video');v.muted=true;v.playsInline=true;v.srcObject=op.stream;await v.play();
      for(let i=0;i<40&&!v.videoWidth;i++){if(!valid())return;await new Promise(r=>setTimeout(r,50));}
      if(!v.videoWidth)throw Error('No camera frames');
    }catch(e){op.stream?.getTracks().forEach(t=>t.stop());op.stream=null;v=null;}
    if(!valid())return;
    await runScan(v?'camera':'standin',v,op);
  }finally{
    op.stream?.getTracks().forEach(t=>t.stop());if(v)v.srcObject=null;
    if(activeFaceScan===op){activeFaceScan=null;notifyScanBusy(false);$('fFace').disabled=!agreed(4);}
  }
}
$('fPhoto').onchange=async e=>{ const f=e.target.files&&e.target.files[0]; if(!f) return; const img=new Image(), u=URL.createObjectURL(f); img.src=u;
  try{ await img.decode(); await runScan('photo',img); }catch(err){ $('faceNote').textContent='That file could not be read.'; } URL.revokeObjectURL(u); e.target.value=''; };
$('fGo').onclick=async()=>{
  const visit=S.visit;
  const name=$('fName').value.trim(); if(!name){ $('fNote').textContent='Name required.'; return; }
  $('fGo').disabled=true; $('fNext').disabled=true; S.name=name; S.user=$('fUser').value.trim().replace(/^@/,''); S.city=$('fCity').value.trim();
  const R=seeded((name+'|'+S.user).toLowerCase()), H=S.user?[S.user,...handles(name)]:handles(name), cand=ALLP.slice(0,18), hit=new Set();
  const want=5+Math.floor(R()*3); while(hit.size<want) hit.add(cand[Math.floor(R()*cand.length)]); if(S.user) hit.add(ALLP[Math.floor(R()*6)]);
  S.extra={faces:S.face?2+Math.floor(R()*4):0, addr:S.city?1+Math.floor(R()*3):0, namesakes:3+Math.floor(R()*9), news:Math.floor(R()*3), archive:1+Math.floor(R()*3)};
  const rows=ALLP.map(p=>[p,hit.has(p)?`@${H[Math.floor(R()*Math.min(2,H.length))]} · account found`:'nothing found',hit.has(p)]).concat([
    ['Image search (face)',S.face?`${S.extra.faces} possible photos`:'skipped · no face scan',!!S.face],
    ['People-search sites',S.city?`${S.extra.addr} possible addresses near ${S.city}`:`${S.extra.namesakes} people with the same name`,true],
    ['Public records','nothing found',false],
    ['News and blogs',S.extra.news?`${S.extra.news} name mentions`:'nothing found',!!S.extra.news],
    ['Web archives',`${S.extra.archive} old profile pages`,true]]);
  $('fRes').innerHTML=''; log(`Searching for “${name}” across ${rows.length} sources.`,13);
  for(const [p,t,ok] of rows){ if(S.visit!==visit)return; const li=document.createElement('div'); li.className='fres'+(ok?' hit':''); li.innerHTML=`<b>${esc(p==='TruthSocial'?'Truth Social':p)}</b><span>${esc(t)}</span>`; $('fRes').appendChild(li); $('fRes').scrollTop=$('fRes').scrollHeight; await wait(110); }
  if(S.visit!==visit)return;
  FOUND=ALLP.filter(p=>hit.has(p)); S.found=FOUND.slice();
  $('fNote').textContent=`Found ${FOUND.length} accounts and ${S.extra.faces+S.extra.addr+S.extra.archive+S.extra.news} other traces (simulated).`;
  $('fGo').disabled=false; $('fNext').disabled=false;
};
$('fName').addEventListener('keydown',e=>{ if(e.key==='Enter') $('fGo').click(); });
$('fNext').onclick=()=>{ if(!S.name){ const nm=$('fName').value.trim(); if(!nm){ $('fNote').textContent='Name required.'; return; } S.name=nm; S.user=$('fUser').value.trim().replace(/^@/,''); S.city=$('fCity').value.trim(); S.extra={}; }
  $('find').classList.add('hidden'); $('enter').classList.add('up'); S.screen='room'; drawAll(); openW('wHelp'); openW('wDash'); dash(); const generation=collect(); loop=setInterval(quietly,4200); return generation; };
/* ---------- the system log: everything it takes, said out loud ---------- */
const clk=t=>new Date(performance.timeOrigin+t).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'});
function log(txt,n,inf){ S.syslog.push({t:now(),txt,n,inf}); renderLog(); }
function renderLog(){ const b=$('helpB'); b.innerHTML=`<ul class="slog">${S.syslog.map(e=>`<li class="${e.inf?'inf':''}"><span>${clk(e.t)}</span> ${esc(e.txt)}${e.n?`<i>clause ${e.n}</i>`:''}</li>`).join('')}</ul>`; b.scrollTop=b.scrollHeight; }

function buildCard(left){
  const comp=[...new Set(CL.flatMap(c=>c.mine.length?c.mine.map(s=>s.p):[c.p]))], nS=CL.reduce((a,c)=>a+Math.max(1,c.mine.length),0), M=`font-family="DotGothic16,monospace" font-size="15" fill="${PAL.ink}"`;
  let s=`<style>text{font-family:'EAS VHS','Pixelify Sans',sans-serif}</style><rect width="1000" height="700" fill="${PAL.paper2}"/><rect x="10" y="10" width="980" height="680" fill="${PAL.paper}" stroke="${PAL.ink}" stroke-width="3"/><rect x="10" y="10" width="980" height="54" fill="${PAL.pink}" stroke="${PAL.ink}" stroke-width="3"/>`;
  s+=`<text x="32" y="46" font-size="25" font-weight="600" fill="${PAL.ink}">REFUSAL CARD · My Room</text><text x="968" y="45" font-size="15" text-anchor="end" font-family="DotGothic16,monospace" fill="${PAL.ink}">${TODAY}</text>`;
  s+=`<text x="32" y="112" font-size="34" font-weight="600" fill="${PAL.ink}">${left?`Visit ended at term ${left.n}.`:'Terms refused.'}</text>`;
  s+=wrapT(`${left?`“${left.h}” is required, so refusal ended the visit. `:''}Not accepted: ${CL.length} terms (${nS} sentences), taken from the privacy policies of ${comp.length} platforms. My Room only changed the names. Here is what each term would have let the room do.`,32,142,112,20,M).svg;
  CL.forEach((c,i)=>{ const x=i<7?32:512, y=212+(i%7)*56;
    s+=`<rect x="${x}" y="${y-13}" width="12" height="12" fill="${CATP[c.cat]}" stroke="${PAL.ink}" stroke-width="1.5"/>`;
    s+=`<text x="${x+20}" y="${y}" font-size="16" font-weight="600" fill="${PAL.ink}">${c.n}. ${e2(c.h)}</text>`;
    s+=`<text x="${x+20}" y="${y+18}" font-size="12" font-family="DotGothic16,monospace" fill="${PAL.muted}">described by ${c.found_in} of 24 platforms</text>`;
    s+=`<text x="${x+20}" y="${y+36}" font-size="13" font-family="DotGothic16,monospace" fill="${PAL.ink}">→ it would ${e2(c.does)}</text>`; });
  s+=`<line x1="32" y1="620" x2="968" y2="620" stroke="${PAL.ink}" stroke-width="2" stroke-dasharray="4 4"/><text x="32" y="652" font-size="16" fill="${PAL.ink}">Nothing kept: no screen, pointer or reading time. No name requested.</text>`;
  return s;
}

/* ---------- the room fills itself ---------- */
function cellsOf(surf){ const out=[], n=ROOMN(); if(surf==='floor'){ for(let i=0;i<n;i++) for(let j=0;j<n;j++) out.push({s:'f',i,j}); } else ['l','r'].forEach(s=>{ for(let i=0;i<n;i++) for(let j=0;j<4;j++) out.push({s,i,j}); }); return out.filter(c=>!BLOCK.has(ckey(c))); }
function freeCell(surf,near){
  let cs=cellsOf(surf).filter(c=>!S.cells[ckey(c)]);
  if(surf==='floor'){ const nb=(c,L)=>L.some(([a,b])=>S.cells[`f:${c.i+a}:${c.j+b}`]), N4=[[1,0],[-1,0],[0,1],[0,-1]], COL=[[1,1],[-1,-1]], sp=cs.filter(c=>!nb(c,N4)&&c.i+c.j>1), sp2=sp.filter(c=>!nb(c,COL)); if(sp2.length) cs=sp2; else if(sp.length) cs=sp; }
  if(!cs.length) cs=cellsOf(surf==='floor'?'wall':'floor').filter(c=>!S.cells[ckey(c)]); if(!cs.length) return null;
  if(near){ const m=cellMid(near), d=c=>{ const p=cellMid(c); return Math.hypot(p.x-m.x,p.y-m.y); }; cs.sort((a,b)=>d(a)-d(b)); return cs[0]; }
  return cs[Math.floor(Math.random()*cs.length)];
}
const SENSDEF={device:'low',message:'low',clock:'low',moon:'low',sun:'low',trail:'low',mouse:'low',hourglass:'low',scroll:'low',pin:'medium',guess:'low',tag:'medium',heart:'medium',note:'medium',photo:'medium',cam:'medium'};
function made(kind,key,title,value,ns,o={}){
  if(S.asked) return null;
  const nn=[].concat(ns);
  const r={id:'r'+S.recs.length,kind,key,title,value,t:now(),copies:0,lines:nn.map(cl),src:o.src||null,px:o.px||null,exportable:o.exportable!==undefined?o.exportable:kind!=='inferred',origin:o.origin||kind,plat:o.plat||null,delOK:o.delOK!==undefined?o.delOK:(kind!=='inferred'&&o.origin!=='found'&&key!=='cam'),sens:o.sens||SENSDEF[key]||'low'};
  const want=Math.min(8,4+Math.floor((S.recs.length+1)/6)); if(want>ROOMN()){ S.N=want; drawRoomSvg(); log(`The room grew to ${want} × ${want}`,null,false); growPulse(); }
  r.cell=freeCell(kind==='observed'?'wall':'floor',o.near); if(r.cell) S.cells[ckey(r.cell)]=r.id;
  S.recs.push(r); S.log.push({t:r.t,type:'made',rec:r}); S.fresh=r.id;
  log(`${r.origin==='found'?`Found on ${r.plat}`:kind==='inferred'?'Guessed':kind==='provided'?'Received':'Collected'}: ${title}${value&&r.origin!=='found'?` (${value})`:''}`,nn[0],kind==='inferred');
  drawAll(); return r;
}
async function collect(){
  const v=S.visit, step=async()=>{ await wait(700); if(!S||S.visit!==v||S.asked) throw 'stop'; };
  try{
    if(S.name){ await step(); made('provided','card','Name',S.name,[10,12],{sens:'medium'}); }
    if(S.user){ await step(); made('provided','tag','Username','@'+S.user,[10,12],{sens:'medium'}); }
    if(S.city){ await step(); made('provided','pin','City',S.city,[10,12],{sens:'medium'}); }
    if(S.face){ await step(); S.obs.face=made('observed','cam','Face scan',`${S.face.simulated?'simulated · ':S.face.found?'':'no face found · '}80 × 80 dots + 128 numbers, kept in this tab`,4,{px:S.face.px,sens:'high'}); }
    if(S.face&&S.extra.faces){ await step(); made('provided','photo','Possible photos',`${S.extra.faces} images`,[4,13],{origin:'found',plat:'image search',exportable:false,sens:'high',src:S.obs.face.id}); }
    if(S.city&&S.extra.addr){ await step(); made('provided','pin','Possible home addresses',`${S.extra.addr} near ${S.city}`,[3,13],{origin:'found',plat:'people-search sites',exportable:false,sens:'medium'}); }
    if(S.extra&&S.extra.archive&&agreed(13)){ await step(); made('provided','folder','Old profile pages',`${S.extra.archive} archived`,13,{origin:'found',plat:'web archives',exportable:false,sens:'medium',delOK:true}); }
    for(const p of (S.found||[]).slice(0,6)){ const f=FOUNDMAP[p]; if(!f) continue; await step(); made('provided',f[0],`${f[1]} · ${p}`,`on ${p}`,13,{origin:'found',exportable:false,sens:f[2],plat:p}); }
    await step(); S.obs.terms=made('observed','scroll','Time on the terms',`${Math.round(S.tAccept)}s · ${S.readOne} of 13 read one by one`,2);
    const touch=matchMedia('(pointer:coarse)').matches;
    await step(); S.obs.device=made('observed','device','Device',`${screen.width}×${screen.height} · ${navigator.hardwareConcurrency||'?'} cores · ${touch?'touch':'mouse'}`,1);
    await step(); S.obs.lang=made('observed','message','Language',(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language]).slice(0,3).join(', '),1);
    const tz=(Intl.DateTimeFormat().resolvedOptions().timeZone)||'unknown', hh=new Date().getHours();
    if(agreed(3)){ await step(); S.obs.tz=made('observed','clock','Time zone',`${tz} · ${new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}`,3); }
    if(!agreed(3)){ await step(); const r=made('observed','pin','Rough location',`${tz.includes('/')?tz.split('/')[0]:'somewhere'} · from the device time zone`,3,{sens:'medium'}); Object.assign(r,{status:'derived',prov:`Device time zone (${tz}), not the city typed`,rule:'Term 3 refused → time zone still turned into a region'}); r.refused=true; S.obs.rough=r; log('Term 3 refused. Region derived from the time zone.',3,true); }
    if(!agreed(13)){ await step(); const r=made('provided','people','In other people’s contacts','uploaded by contacts',13,{origin:'found',plat:'other people',exportable:false,sens:'medium'}); r.refused=true; log('Term 13 refused. Contacts uploaded by others still arrive.',13,true); }
    await step(); S.obs.mode=made('observed','moon','Screen theme',matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light',1);
    await step(); S.obs.path=made('observed','trail','Pointer path','0',2);
    await step(); S.obs.clicks=made('observed','mouse','Clicks','0',2);
    await step(); S.obs.pause=made('observed','hourglass','Longest idle','0s',2);
    const city=tz.includes('/')?tz.split('/').pop().replace(/_/g,' '):tz;
    if(agreed(3)){ await step(); made('inferred','house',tz.includes('/')?`Lives near ${city}`:'Location unclear',`from the time zone`,5,{src:S.obs.tz.id}); }
    const hr=hh>=22||hh<5?['moon','Night owl']:hh<11?['sun','Early riser']:['sun','Daytime person'];
    await step(); S.obs.day=made('inferred',hr[0],hr[1],`awake at ${String(hh).padStart(2,'0')}:00`,5,{src:(S.obs.tz||S.obs.rough||S.obs.mode).id}); Object.assign(S.obs.day,{prov:`Local time ${String(hh).padStart(2,'0')}:00, one reading`,rule:'Term 5 → one reading becomes a guess'});
    const need=TERM_WORDS/250*60, skim=S.tAccept<need*.5;
    await step(); made('inferred','scroll',skim?'Skims the terms':'Reads the terms',`${Math.round(S.tAccept)}s on ${TERM_WORDS} words`,5,{src:S.obs.terms.id});
    await step(); made('inferred','device',touch?'Phone user':screen.width>1700?'Desktop user':'Laptop user',`from the device`,5,{src:S.obs.device.id});
    S.collected=true; $('ask').disabled=false; maybeProfile(); reportDemo(6);

  }catch(e){ if(e!=='stop') console.error(e); }
}
function maybeProfile(){
  if(S.profile||S.asked||!agreed(6)) return; const inf=S.recs.filter(r=>r.kind==='inferred');
  if(inf.length<5) return;
  const p=made('inferred','face','Profile',inf.map(r=>r.title.toLowerCase()).slice(0,4).join(' · '),[6,7],{src:inf[inf.length-1].id});
  S.profile=p; p.shared=1; S.log.push({t:now(),type:'share',rec:p,because:cl(7),sim:1});
}
function like(id){
  const r=recById(id); if(!r||r.liked||r.kind==='inferred'||S.likes>=3||S.asked||!agreed(6)) return;
  r.liked=true; S.likes++;
  made('inferred','heart',`Interested in: ${r.title.toLowerCase()}`,`pointer rested ${(S.dwell[id]/1000).toFixed(1)}s on it`,6,{src:r.id,near:r.cell,px:r.px});
  maybeProfile();
}
$('roomSvg').addEventListener('pointerover',e=>{ const o=e.target.closest&&e.target.closest('.obj'); S.hoverId=o?o.dataset.id:null; });
$('roomSvg').addEventListener('pointerleave',()=>{ S.hoverId=null; });
setInterval(()=>{ if(!S||!S.hoverId||!tracking()||S.screen!=='room') return; const id=S.hoverId; S.dwell[id]=(S.dwell[id]||0)+250; if(S.dwell[id]>=2500) like(id); },250);
$('roomSvg').addEventListener('pointerup',e=>{ const o=e.target.closest('.obj'); if(o) openSlip(o.dataset.id); });

/* ---------- giving: a sentence, a photo, the camera ---------- */
const POS=/\b(good|great|happy|love|loved|like|fun|nice|glad|excited|calm|lovely|enjoy|best|beautiful|amazing|sunny|relaxed|fine|thanks|cozy|free|yay)\b/gi, NEG=/\b(bad|sad|tired|angry|hate|stress|stressed|awful|worst|sick|lonely|bored|annoyed|busy|anxious|worried|rain|exhausted|late|hard|ugh)\b/gi;
$('gTextB').onclick=()=>{
  const t=$('gText').value.trim(); if(!t||S.asked) return; $('gText').value=''; $('gText').disabled=$('gTextB').disabled=true;
  const r=made('provided','note','Sentence',`“${short(t,40)}”`,[10,12]); S.sentence=t;
  const p=(t.match(POS)||[]).length, n=(t.match(NEG)||[]).length;
  const vis=S.visit; setTimeout(()=>{ if(S.visit!==vis) return; made('inferred','heart',p>n?'In a good mood':n>p?'Feeling low':'Hard to read',p+n?`from “${(t.match(p>=n?POS:NEG)||[''])[0]}”`:'no mood words found',6,{src:r.id}); maybeProfile(); },900);
};
$('gText').addEventListener('keydown',e=>{ if(e.key==='Enter') $('gTextB').click(); });
$('gPhoto').onchange=async e=>{
  const f=e.target.files[0]; if(!f||S.asked) return;
  try{ const img=await createImageBitmap(f), c=document.createElement('canvas'); c.width=c.height=8; const g=c.getContext('2d'); g.drawImage(img,0,0,8,8); if(img.close) img.close();
    const d=g.getImageData(0,0,8,8).data, px=[]; for(let j=0;j<8;j++){ px.push([]); for(let i=0;i<8;i++){ const k=(j*8+i)*4; px[j].push([d[k],d[k+1],d[k+2]]); } }
    e.target.value=''; e.target.disabled=true;
    const r=made('provided','photo','Photo','8 × 8 pixels',[10,12],{px}); S.photo=px;
    const all=px.flat(), avg=all.reduce((a,p)=>[a[0]+p[0],a[1]+p[1],a[2]+p[2]],[0,0,0]).map(v=>v/64), warm=avg[0]>avg[2];
    const sat=p=>Math.max(...p)-Math.min(...p), byS=all.slice().sort((a,b)=>sat(b)-sat(a)), mix=(p,w)=>`rgb(${p.map(v=>Math.round(v*(1-w)+255*w)).join(',')})`;
    const vis=S.visit; setTimeout(()=>{ if(S.visit!==vis||S.asked) return; S.walls={L:mix(byS[0],.45),R:mix(byS[Math.min(12,63)],.7)}; made('inferred','heart',warm?'Likes warm colors':'Likes cool colors','from the photo; walls repainted',6,{src:r.id}); maybeProfile(); },900);
  }catch(err){ $('gNote').textContent='That file could not be read as a picture.'; }
};
$('gCam').onclick=()=>{ if(S.asked) return; const l=cl(4);
  $('consB').innerHTML=`<div class="mono" style="margin-bottom:.6em">Clause 4, accepted:</div><ul class="lines"><li>${iconSvg(IC.face)}<div><b>${l.n}. ${l.h}</b><q>${esc(l.q)}</q></div></li></ul><div class="mono" style="margin-top:.6em">Browser permission follows. 5 seconds: brightness and movement. No picture kept or sent.</div>`;
  openW('wConsent'); };
$('cNo').onclick=()=>{ closeW('wConsent'); $('gCam').disabled=true; made('observed','cam','Refused the camera','',2); };
$('cYes').onclick=async()=>{
  closeW('wConsent'); $('gCam').disabled=true;
  let st=null;
  try{ st=await navigator.mediaDevices.getUserMedia({video:{width:160,height:120},audio:false});
    const v=document.createElement('video'); v.muted=true; v.playsInline=true; v.srcObject=st; await v.play();
    const c=document.createElement('canvas'); c.width=32; c.height=24; const g=c.getContext('2d',{willReadFrequently:true});
    let prev=null, mot=0, bri=0, n=0, f=0; const t0=now(); log('Camera on for 5 seconds.',4);
    while(now()-t0<5000){ g.drawImage(v,0,0,32,24); const d=g.getImageData(0,0,32,24).data, cur=new Float32Array(768); let b=0,m=0;
      for(let k=0;k<768;k++){ const l=(d[k*4]+d[k*4+1]+d[k*4+2])/3; cur[k]=l; b+=l; if(prev) m+=Math.abs(l-prev[k]); }
      if(prev){ mot+=m/768; n++; } prev=cur; bri+=b/768; f++; await wait(200); }
    st.getTracks().forEach(t=>t.stop()); st=null; log('Camera off. No picture was kept.',4);
    const motion=n?mot/n:0, light=f?bri/f:0;
    const r=made('observed','cam','Movement on camera',`${motion.toFixed(1)} change per frame · light ${Math.round(light/2.55)}%`,4);
    if(!r) return; const vis=S.visit; setTimeout(()=>{ if(S.visit!==vis||S.asked) return; made('inferred','guess',motion>5?'Restless':'Sits still',`from 5 seconds of camera`,5,{src:r.id}); if(light<60) made('inferred','moon','In a dim room',`light ${Math.round(light/2.55)}%`,5,{src:r.id}); maybeProfile(); },800);
  }catch(err){ if(st) st.getTracks().forEach(t=>t.stop()); $('gNote').textContent='The camera isn’t available in this view (try the file in Chrome). Nothing was recorded.'; log('Camera not available here. Nothing recorded.',4); }
};
$('tGive').onclick=()=>{ isOpen('wGive')?closeW('wGive'):openW('wGive'); };

/* ---------- sides and details ---------- */
const STLEG=()=>['pro','mea','der','ext'].map(k=>`<span><i class="sw" style="background:${STC[k]}"></i>${STN[k]}</span>`).join('');
function rowLi(r){
  const live=!S.asked;
  const meta=live?[r.refused?'✗ refused':'',`clause ${r.lines.map(l=>l.n).join(', ')}`]:[r.refused?'✗ refused':'',r.origin==='found'?`from ${r.plat}`:'',`clause ${r.lines.map(l=>l.n).join(', ')}`,r.sens==='high'?'HIGH sensitivity':'',r.copies?`×${r.copies+1} copies`:'',r.shared?'shared':'',r.disputed?'disputed':'',r.deleted?'deleted':'',S.deleted&&!r.delOK?'stays':''];
  const icon=r.px?pxIcon(r.px,!live&&r.exportable):(!live&&r.exportable?`<svg viewBox="0 0 8 8" aria-hidden="true">${bm(glyph(r),0,0,1,MONO)}</svg>`:iconSvg(glyph(r)));
  return `<li style="border-left:.55cqw solid ${STC[stOf(r)]}" class="${live?'live':r.exportable?'ex':'kept'} ${r.deleted?'gone':''} ${r.kind==='inferred'&&r.origin!=='found'?'inf':''} ${r.disputed?'disp':''}" data-id="${r.id}" tabindex="0">${icon}<div><b>${esc(r.title)}</b>${r.value?`<span>${esc(short(r.value,48))}</span><br>`:''}<small>${meta.filter(Boolean).join(' · ')}</small></div></li>`;
}
function drawSides(quiet){
  if(!S.asked){
    $('gaveH').textContent='In the room'; $('gaveN').textContent=S.recs.length; $('gaveList').innerHTML=S.recs.slice().reverse().map(rowLi).join('');
    $('madeH').textContent='Consents'; $('madeN').textContent=S.lines.length?`${S.lines.filter(l=>l.agreed).length}/${S.lines.length}`:'';
    $('madeList').innerHTML=S.lines.map(l=>`<li class="cons ${l.agreed?'':'no'}" data-cl="${l.n}" tabindex="0" role="button"><b class="ck">${l.agreed?'✓':'✗'}</b><div><b>${l.n}. ${esc(l.h)}</b><small>${l.agreed?(S.consent[l.n]==='all'?'agreed to all':'agreed'):'refused'} · ${OPTIONAL.has(l.n)?'optional':'required'}</small></div></li>`).join('');
  } else {
    const A=S.recs.filter(r=>r.exportable).reverse(), B=S.recs.filter(r=>!r.exportable).reverse();
    $('gaveH').textContent='Copy returned'; $('madeH').textContent='Not returned';
    $('gaveN').textContent=A.length; $('madeN').textContent=B.length;
    $('gaveList').innerHTML=A.map(rowLi).join(''); $('madeList').innerHTML=B.map(rowLi).join('');
  }
  if(quiet) document.querySelectorAll('.side li').forEach(li=>li.style.animation='none');
  $('held').textContent=`Held by ${S.holder}`;
}
function openClause(n){ const l=cl(n); if(!l) return; const g=document.getElementById('provG'); if(g) g.remove(); markRows(null);
  $('slipT').firstChild.textContent=`Term ${l.n} · ${l.h}`;
  const srcs=(l.mine.length?l.mine:[l]);
  $('slipB').innerHTML=`<table class="props"><tr><th>Answer</th><td>${l.agreed?(S.consent[l.n]==='all'?'agreed to all':'agreed'):'refused'} · ${OPTIONAL.has(l.n)?'optional':'required'}</td></tr><tr><th>Does</th><td>${esc(l.does)}</td></tr></table><ul class="lines">${srcs.map(x=>`<li class="cl"><div><q>${esc(x.q)}</q>${srcTag(x)}</div></li>`).join('')}</ul>`;
  openW('wSlip'); }
['gaveList','madeList'].forEach(id=>{ const u=$(id); u.addEventListener('pointerup',e=>{ const li=e.target.closest('li[data-id]'); if(li) openSlip(li.dataset.id); else { const c=e.target.closest('li[data-cl]'); if(c) openClause(+c.dataset.cl); } }); u.addEventListener('keydown',e=>{ if(e.key==='Enter'){ const li=e.target.closest('li[data-id]'); if(li) openSlip(li.dataset.id);} }); });
const recById=id=>S.recs.find(r=>r.id===id);
const STATN=r=>r.status==='derived'||r.kind==='inferred'?['derived','DERIVED','worked out by rules']:r.origin==='found'?['sim','SIMULATED','acted out']:r.kind==='observed'?['meas','MEASURED','from this browser']:['prov','PROVIDED','typed in'];
const HOLDN=r=>r.origin==='found'?`${esc(r.plat)} and My Room`:r.kind==='inferred'?`${esc(S.holder)} only`:`${esc(S.holder)}`;
const KINDN={provided:'Provided',observed:'Measured',inferred:'Derived',found:'External · simulated'};
const ORIGN=r=>r.status==='derived'?'Derived from browser readings':r.origin==='found'?`Found on ${r.plat}`:{provided:'Provided',observed:'Measured',inferred:'Derived'}[r.kind];
const FATEN=r=>!r.exportable?(r.deleted?'No copy · deleted, a backup may stay':S.deleted?'Not returned · stays after deletion request':'Not returned · kept'):r.exportable?(r.deleted?'Copy returned · then deleted, a backup may stay':S.deleted&&!r.delOK?'Copy returned · stays after deletion request':'Copy returned · original kept'):'Not exported · kept';
const lineLi=l=>`<li>${iconSvg(IC[l.cat]||IC.unknown)}<div><b>${l.n}. ${l.h}</b><q>${esc(l.q)}</q>${l.updates.length?`<span class="tag" style="background:var(--coral)">${S.asked&&l.updNote?esc(l.updNote):'updated during the visit'}</span> `:''}${S.asked?`<span class="tag" style="background:${authC(l.p)}">${l.p} privacy policy, ${fmtDate(l.d)}${l.orig!==l.q?' · name changed':''}</span>`:''}</div></li>`;
const EVN={copy:'A copy was made',share:'Shared with a partner',transfer:'A new owner took over'};
function openSlip(id){
  const r=recById(id); if(!r) return; provLine(r);
  $('slipT').firstChild.textContent=`${r.no?r.no+' · ':''}${short(r.title,30)} · ${r.status==='derived'?'Derived':KINDN[r.origin==='found'?'found':r.kind]}`;
  let b=r.value?`<div class="val">${esc(r.value)}</div>`:'';
  const from=r.src&&recById(r.src);
  const st=STATN(r), mf=r.prov||(from?`“${esc(from.title)}”`:ORIGN(r)), filed=r.origin==='found'?'found elsewhere → no copy':r.kind==='inferred'?'a guess → no copy':r.kind==='observed'?'observed → copy':'given → copy';
  b+=`<table class="props"><tr><th>Status</th><td><span class="stc ${st[0]}">${st[1]}</span> ${st[2]}</td></tr><tr><th>Made from</th><td>${mf}</td></tr>${r.rule?`<tr><th>Rule</th><td>${esc(r.rule)}</td></tr>`:''}<tr><th>Filed as</th><td>${filed}${r.status==='derived'?' · <b>worked out, but filed as observed</b>':''}</td></tr><tr><th>Terms</th><td>${r.lines.map(l=>l?l.n:'').filter(Boolean).join(', ')||'—'}</td></tr><tr><th>Sensitivity</th><td class="s-${r.sens}">${SENSN[r.sens]}</td></tr><tr><th>Held by</th><td>${HOLDN(r)}</td></tr>${S.asked?`<tr><th>After asking</th><td class="src3"><span class="y">✓ seen</span><span class="${r.exportable?'y':'n'}">${r.exportable?'✓':'✗'} copied</span><span class="${r.delOK?'y':'n'}">${r.delOK?'✓':'✗'} removable</span></td></tr>`:''}</table>`;
  if(S.asked&&r.origin==='found') b+=`<div class="mono" style="margin:.2em 0 .7em">Found on ${r.plat} (term 13). Not in this export; only ${r.plat} can return it.</div>`;
  b+=`<ul class="lines">${r.lines.map(lineLi).join('')}</ul>`;
  const ev=S.log.filter(e=>e.sim&&(e.rec===r||e.type==='transfer'&&S.asked));
  if(ev.length) b+=`<ul class="evts">${ev.map(e=>`<li>${EVN[e.type]}${e.because?` — clause ${e.because.n}: “${esc(short(e.because.q,90))}”`:''}</li>`).join('')}</ul>`;
  if(r.mark) b+=`<div class="mono" style="margin-top:.6em;border:2px dashed var(--ink);padding:.6em">Outcome: ${OUTN[r.mark]}${r.back?'; copy returned':'; not returned'}.${r.because?` Clause ${r.because.n}: “${esc(short(r.because.q,110))}”`:''}</div>`;
  if(r.kind==='inferred') b+= r.disputed?`<div class="mono" style="margin-top:.5em">Disputed. The guess is kept, with the dispute attached.</div>`:`<button class="dispute" id="disp">Dispute</button>`;
  $('slipB').innerHTML=b; openW('wSlip');
  const d=$('disp'); if(d) d.onclick=()=>{ r.disputed=true; if(S.obs.day&&r.id===S.obs.day.id)reportDemo(2); S.log.push({t:now(),type:'dispute',rec:r}); log(`Disputed: “${r.title}”. Kept, with a note.`); drawSides(true); drawObjs(); openSlip(id); if(S.screen==='record') $('recSvg').innerHTML=S.side==='front'?buildFront():buildBack(); };
}
function drawTermsW(){
  const up=S.lines.reduce((a,l)=>a+l.updates.length,0);
  $('termsT').firstChild.textContent=`Terms · ${S.lines.length} clauses${up?` · ${up} updates`:''}`;
  $('termsL').innerHTML=S.lines.map(lineLi).join('')||'<li class="mono">No lines yet.</li>';
}
function pxRects(px,x,y,p,mono,lossy){ let s=''; const P0=p; p=p*8/px.length; px.forEach((row,j)=>row.forEach((c,i)=>{ if(lossy&&(i+j)%2) return; let f;
  if(mono){ const l=.3*c[0]+.59*c[1]+.11*c[2], v=Math.round(150+l*.4); f=`rgb(${v},${v-3},${v+5})`; } else f=`rgb(${c.join(',')})`;
  s+=`<rect x="${x+i*p}" y="${y+j*p}" width="${p+.3}" height="${p+.3}" fill="${f}"/>`; })); return s+`<rect x="${x}" y="${y}" width="${8*P0}" height="${8*P0}" fill="none" stroke="var(--ink)" stroke-width="${Math.max(.3,P0*.25)}"/>`; }
const pxIcon=(px,mono)=>`<svg viewBox="0 0 8 8" aria-hidden="true">${pxRects(px,0,0,1,mono)}</svg>`;
function applyWalls(){ const s=$('roomSvg').style; if(S.walls){ s.setProperty('--wallL',S.walls.L); s.setProperty('--wallR',S.walls.R); } else { s.removeProperty('--wallL'); s.removeProperty('--wallR'); } }
function syncView(){ const t=$('viewTag');
  if(S.expOn){ t.textContent='Export · copy'; t.className='viewtag'; }
  else if(!S.asked){ t.textContent='The room · live'; t.className='viewtag'; $('legend').innerHTML=STLEG(); }
  else { t.textContent=`The room’s copy · held by ${S.holder}`; t.className='viewtag';
    $('legend').innerHTML=STLEG()+`<span><i class="sw g"></i>copy · returned</span><span><i class="sw r"></i>! · high sensitivity</span>${S.deleted?`<span><i class="sw d"></i>deleted · a backup may stay</span><span><i class="sw l"></i>lock · not deletable</span>`:''}`; }
}
function drawAll(){ drawObjs(); drawSides(); if(isOpen('wTerms')) drawTermsW(); applyWalls(); syncView(); }
function liveObs(){
  const o=S.obs; let ch=false; const set=(r,v)=>{ if(r&&r.value!==v){ r.value=v; ch=true; } };
  set(o.path,`${(S.dist*10).toFixed(1)} screens`); set(o.clicks,`${S.clicks.length}`);
  { const lp=Math.max(S.maxPause,...S.pauses.map(p=>p.d),0); set(o.pause,lp>=120?`${Math.round(lp/60)} min`:`${Math.round(lp)}s`); }
  if(ch && S.screen==='room') drawSides(true);
}

function drawSee(){
  const c=$('see'); if(!isOpen('wSee')) return; const r=c.getBoundingClientRect(); if(!r.width) return;
  const dpr=devicePixelRatio||1; c.width=Math.round(r.width*dpr); c.height=Math.round(r.height*dpr);
  const g=c.getContext('2d'), W=c.width, H=c.height, cs=getComputedStyle(document.documentElement), v=k=>cs.getPropertyValue(k).trim();
  g.fillStyle=v('--win2'); g.fillRect(0,0,W,H); g.strokeStyle=v('--grid'); g.lineWidth=dpr;
  [[0,.042,1,.06],[0,.102,.15,.768],[.85,.102,.15,.768],[0,.87,1,.13]].forEach(([x,y,w,h])=>g.strokeRect(x*W,y*H,w*W,h*H));
  if(S.trace.length>1){ g.strokeStyle=v('--violet'); g.lineWidth=1.3*dpr; g.beginPath(); S.trace.forEach((p,i)=>i?g.lineTo(p.x*W,p.y*H):g.moveTo(p.x*W,p.y*H)); g.stroke(); }
  g.fillStyle=v('--coral'); S.clicks.forEach(p=>g.fillRect(p.x*W-3*dpr,p.y*H-3*dpr,6*dpr,6*dpr));
  g.fillStyle=v('--ink'); g.font=`${11*dpr}px 'EAS VHS','Pixelify Sans',sans-serif`; g.fillText(`${S.events} events`,6*dpr,H-6*dpr);
}

/* ---------- custody, quietly: every event needs a clause that allows it ---------- */
function quietly(force){
  if(S.screen!=='room'||S.asked||!S.recs.length) return;
  const t=now(), opts=['copy','copy','share'], upd=S.lines.filter(l=>!l.updates.length&&lastAdd(l.p));
  if(upd.length) opts.push('update','update');
  const type=force==="update"&&upd.length?"update":pick(opts);
  if(type==='copy'){ const r=pick(S.recs); r.copies++; S.log.push({t,type,rec:r,because:cl(8),sim:1}); }
  if(type==='share'){ const r=pick(S.recs); r.shared=(r.shared||0)+1; S.log.push({t,type,rec:r,because:cl(7),sim:1}); }
  if(type==='update'){ const l=pick(upd), a=lastAdd(l.p); l.updates.push(t); l.updNote=`${l.p} added ${a.n} sentence${a.n>1?'s':''} to its policy in ${monthName(a.m)}`; S.log.push({t,type,line:l,sim:1}); }
  if(type==='transfer'){ S.transferred=t; S.log.push({t,type,because:cl(9),sim:1}); }
  drawSides(true); syncView(); if(isOpen('wTerms')) drawTermsW();
}

/* ---------- asking for your data ---------- */
OUTN.kept='kept by the room'; OUTN.buyer='held by the new owner'; OUTN.deleted='deleted on request; backup may stay';
function decide(){ S.recs.forEach(r=>{ r.back=r.exportable; r.mark=r.deleted?'deleted':S.transferred?'buyer':'kept'; r.because=r.deleted?cl(11):r.exportable?cl(10):r.origin==='found'?cl(13):cl(S.deleted?12:10); }); }
function showRecord(){ decide(); ['wHelp','wDash','wOthers','wTerms','wSee','wSlip','wConsent','wGive','wExport','wFour'].forEach(closeW); S.screen='record'; $('room').classList.add('hidden'); $('record').classList.remove('hidden'); $('recSvg').innerHTML=S.side==='front'?buildFront():buildBack(); if(S.deleted){const total=S.recs.length,copied=S.recs.filter(r=>r.back).length,deleted=S.recs.filter(r=>r.deleted).length;reportDemo(5,{total,copied,deleted,retained:total-deleted});} }
$('ask').onclick=async()=>{
  if(S.asked){ await document.fonts.ready; showRecord(); return; }
  if(!S.collected) return;
  const longest=Math.max(S.maxPause,...S.pauses.map(p=>p.d),0);
  made('inferred','hourglass',longest>8?'Hesitant':'Decisive',`longest idle ${Math.round(longest)}s`,5,{src:S.obs.pause.id});
  S.tEnd=now(); S.asked=true; clearInterval(loop); $('recLamp').hidden=true; $('ask').disabled=true;
  S.recs.forEach((r,i)=>r.no=i+1); decide();
  ['wTerms','wSee','wSlip','wConsent','wGive'].forEach(closeW);
  const ex=S.recs.filter(r=>r.exportable), no=S.recs.length-ex.length;
  log('Copy requested. Export in preparation.',10); closeW('wHelp'); drawAll();
  $('tGive').classList.add('hidden'); await setExport(true,true);
  $('tView').classList.remove('hidden'); $('tDel').classList.remove('hidden');
  $('ask').textContent='Record →'; $('ask').disabled=false;
  log(`${ex.length} copies returned · ${no} with no copy · nothing left the room`,10); copyReady=true;reportDemo(3);
};
async function buildExportWin(anim){
  const svg=$('expSvg'); svg.innerHTML=$('roomSvg').innerHTML; svg.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
  const g=svg.querySelector('g.px:nth-of-type(3)')||svg.lastElementChild, objs=document.createElementNS('http://www.w3.org/2000/svg','g'); svg.appendChild(objs);
  svg.querySelectorAll('.obj').forEach(n=>n.remove());
  const rank=r=>r.cell.s==='f'?100+r.cell.i+r.cell.j:r.cell.j, all=S.recs.filter(r=>r.cell).sort((x,y)=>rank(x)-rank(y));
  objs.innerHTML=all.filter(r=>!r.exportable).map(r=>`<polygon points="${cellPolyS(r.cell)}" fill="none" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="5 4" opacity=".45"/>`).join('');
  for(const r of all.filter(r=>r.exportable)){ objs.insertAdjacentHTML('beforeend',`<g class="${anim?'pop':''}">${objSvg(r,{copy:true})}</g>`); if(anim) await wait(110); }
}
async function setExport(on,anim){ S.expOn=on; S.expAnim=on; $('tView').classList.toggle('on',on); $('tView').textContent=on?'Exit export':'Export'; drawObjs(); S.expAnim=false; syncView(); }
$('tView').onclick=()=>setExport(!S.expOn,false);
$('tDel').onclick=()=>{
  if(S.deleted) return; S.deleted=now(); const del=S.recs.filter(r=>r.delOK), stay=S.recs.filter(r=>!r.delOK);
  del.forEach(r=>r.deleted=true); S.log.push({t:S.deleted,type:'delete'}); decide(); drawAll();
  $('tDel').textContent='Deletion requested'; $('tDel').disabled=true;
  log(`Deleted ${del.length} things. Backups may stay.`,11); log(`${stay.length} things stay: its guesses, what it found elsewhere, and the face scan.`,12,true);
  buildFour(); openW('wFour'); reportDemo(4);
};
function buildFour(){
  const q=(c,d)=>S.recs.filter(r=>!!r.exportable===c&&!!r.delOK===d);
  const cell=(t,sub,L)=>`<div class="q4"><h3>${t}</h3><p class="q4s">${sub}</p><ul>${L.map(r=>`<li>${esc(r.title)}</li>`).join('')||'<li class="none">nothing</li>'}</ul></div>`;
  $('fourB').innerHTML=`<div class="four"><div></div><div class="q4h">Deleted</div><div class="q4h">Retained</div>
   <div class="q4v">Copy returned</div>${cell(`${q(true,true).length}`,'deleted · backups may remain',q(true,true))}${cell(`${q(true,false).length}`,'copy returned · retained',q(true,false))}
   <div class="q4v">No copy</div>${cell(`${q(false,true).length}`,'never returned · deleted',q(false,true))}${cell(`${q(false,false).length}`,'never returned · retained',q(false,false))}</div>`;
}
$('rPrev').onclick=()=>{ $('record').classList.add('hidden'); $('room').classList.remove('hidden'); S.screen='roomview'; drawAll(); };
$('flip').onclick=()=>{ S.side=S.side==='front'?'back':'front'; $('flip').textContent=S.side==='front'?'Turn over':'Turn back'; $('recSvg').innerHTML=S.side==='front'?buildFront():buildBack(); };

/* ---------- the custody record ---------- */
const e2=s=>esc(String(s));
function shape(kind,x,y,s,col,id,dash){
  const st=`stroke="${PAL.ink}" stroke-width="2" ${dash?'stroke-dasharray="3 2"':''}`, d=id?`data-r="${id}"`:'';
  if(kind==='provided') return `<circle ${d} cx="${x}" cy="${y}" r="${s}" fill="${col}" ${st}/>`;
  if(kind==='observed') return `<g ${d}><circle cx="${x}" cy="${y}" r="${s}" fill="${PAL.paper}" ${st}/><circle cx="${x}" cy="${y}" r="${s*.42}" fill="${PAL.ink}"/></g>`;
  return `<polygon ${d} points="${x},${y-s} ${x+s},${y+s*.8} ${x-s},${y+s*.8}" fill="${col}" ${st}/>`;
}
function panel(x,y,w,h,title,sub){ const two=title.length*10.5+sub.length*7.4>w-34; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${PAL.paper}" stroke="${PAL.ink}" stroke-width="2"/><text x="${x+14}" y="${y+26}" font-size="20" font-weight="600" fill="${PAL.ink}">${title}</text><text x="${two?x+14:x+w-14}" y="${two?y+46:y+26}" font-size="13" text-anchor="${two?'start':'end'}" fill="${PAL.muted}" font-family="DotGothic16,monospace">${sub}</text>`; }
const head=()=>`<rect width="1600" height="1000" fill="${PAL.paper2}"/><style>text{font-family:'EAS VHS','Pixelify Sans',sans-serif}</style>`;
function buildFront(){
  const recs=allRecs(), t0=S.t0+S.tAccept*1000, t1=S.tEnd, dur=Math.round((t1-S.t0)/1000);
  let s=head();
  s+=`<text x="24" y="40" font-size="30" font-weight="600" fill="${PAL.ink}">Custody record</text>`;
  s+=`<text x="24" y="66" font-size="14" fill="${PAL.muted}" font-family="DotGothic16,monospace">${TODAY}</text>`;
  // A
  const AX=20,AY=82,AW=1560,AH=354, X0=230, X1=1470, tx=t=>X0+Math.max(0,Math.min(1,(t-t0)/(t1-t0)))*(X1-X0);
  s+=panel(AX,AY,AW,AH,'A · When it happened','');
  const ls=[...S.lines].reverse(), gap=Math.min(4,48/Math.max(1,ls.length)), sy=AY+44;
  s+=`<text x="${X0-12}" y="${sy+8}" font-size="12" text-anchor="end" fill="${PAL.muted}">terms</text>`;
  ls.forEach((l,i)=>{ const y=sy+i*gap; s+=`<line data-r="${l.owner}" x1="${tx(l.t)}" y1="${y}" x2="${X1}" y2="${y}" stroke="${l.p==='This room'?PAL.ink:CATP[l.cat]}" stroke-width="${Math.max(2,gap-1.5)}"/>`;
    l.updates.forEach(u=>{ s+=`<rect data-r="${l.owner}" x="${tx(u)-5}" y="${y-5}" width="10" height="10" transform="rotate(45 ${tx(u)} ${y})" fill="${PAL.coral}" stroke="${PAL.ink}" stroke-width="1.5" stroke-dasharray="3 2"/>`; }); });
  const LY0=sy+ls.length*gap+22, area=AY+AH-46-LY0, LH=Math.max(8,Math.min(18,area/Math.max(1,recs.length))), fs=LH<11?9:LH<13?10:12;
  recs.forEach((r,i)=>{ r.ly=LY0+i*LH+LH/2; });
  recs.filter(r=>r.kind==='inferred'&&r.src).forEach(r=>{ const src=recById(r.src); if(src) s+=`<line data-r="${r.id}" x1="${tx(r.t)}" y1="${src.ly}" x2="${tx(r.t)}" y2="${r.ly}" stroke="${PAL.rose}" stroke-width="2" stroke-dasharray="5 4"/>`; });
  recs.forEach(r=>{
    const x=tx(r.t), xT=S.transferred&&S.transferred>r.t?tx(S.transferred):null, col=KCOL[r.origin==='found'?'found':r.kind], w=Math.max(3,LH-7);
    s+=`<text data-r="${r.id}" x="${X0-12}" y="${r.ly+4}" font-size="${fs}" text-anchor="end" fill="${PAL.ink}">${r.no} · ${e2(r.title)}</text>`;
    s+=`<line data-r="${r.id}" x1="${x}" y1="${r.ly}" x2="${xT||X1}" y2="${r.ly}" stroke="${col}" stroke-width="${w}"/>`;
    if(xT) s+=`<line data-r="${r.id}" x1="${xT}" y1="${r.ly}" x2="${X1}" y2="${r.ly}" stroke="${PAL.coral}" stroke-width="${w}" stroke-dasharray="6 3"/>`;
    s+=shape(r.kind,x,r.ly,Math.min(6.5,LH/2-1),col,r.id);
    s+=`<rect data-r="${r.id}" x="${X1+14}" y="${r.ly-4.5}" width="22" height="9" fill="${OUTP[r.mark]}" stroke="${PAL.ink}" stroke-width="1.3" stroke-dasharray="3 2"/>`;
    if(r.back) s+=`<rect data-r="${r.id}" x="${X1+40}" y="${r.ly-4.5}" width="22" height="9" fill="${OUTP.back}" stroke="${PAL.ink}" stroke-width="1.3"/>`;
  });
  S.log.forEach(e=>{ if(!e.rec||e.rec.ly==null) return; const x=tx(e.t), y=e.rec.ly, id=e.rec.id;
    if(e.type==='copy') s+=`<g data-r="${id}"><rect x="${x-5}" y="${y-11}" width="9" height="9" fill="${PAL.paper}" stroke="${PAL.ink}" stroke-width="1.4" stroke-dasharray="2 1.5"/><rect x="${x-2}" y="${y-14}" width="9" height="9" fill="none" stroke="${PAL.ink}" stroke-width="1.4" stroke-dasharray="2 1.5"/></g>`;
    if(e.type==='share') s+=`<path data-r="${id}" d="M${x} ${y} q8 -16 20 -12" fill="none" stroke="${PAL.teal}" stroke-width="2.2" stroke-dasharray="3 2"/>`;
    if(e.type==='dispute') s+=`<path data-r="${id}" d="M${x-6} ${y-6} l12 12 M${x+6} ${y-6} l-12 12" stroke="${PAL.ink}" stroke-width="2.5"/>`; });
  if(S.transferred){ const x=tx(S.transferred); s+=`<line x1="${x}" y1="${AY+38}" x2="${x}" y2="${AY+AH-34}" stroke="${PAL.coral}" stroke-width="2" stroke-dasharray="4 5"/><text x="${x+6}" y="${AY+AH-38}" font-size="12" fill="${PAL.coral}">new owner</text>`; }
  const FY=AY+AH-20; s+=`<text x="${X0-12}" y="${FY+4}" font-size="12" text-anchor="end" fill="${PAL.muted}">clicks · pauses</text>`;
  S.pauses.forEach(p=>{ for(let k=1;k<=Math.min(4,Math.ceil(p.d/1.5));k++) s+=`<circle cx="${tx(p.t)}" cy="${FY}" r="${k*3.5}" fill="none" stroke="${PAL.sky}" stroke-width="1.5"/>`; });
  S.clicks.forEach(c=>{ s+=`<line x1="${tx(c.t)}" y1="${FY-7}" x2="${tx(c.t)}" y2="${FY+7}" stroke="${PAL.ink}" stroke-width="1.5"/>`; });
  // B · where your attention went: one row per part of the program, time left to right
  const BX=20,BY=452,BW=500,BH=528;
  s+=panel(BX,BY,BW,BH,'B · Attention','');
  const REG=[['Room',PAL.blue],['Can come back',PAL.sky],['Room keeps',PAL.butter],['Toolbar',PAL.sand],['Give / find',PAL.teal],['Camera request',PAL.coral],['Terms',PAL.lilac],['What it sees',PAL.violet],['Record details',PAL.peach],['System log',PAL.lime],['Re-reading terms',PAL.pink],['Leave','#B9AFCB'],['Outside','#CFC7DA']];
  const tot={}, runs=[], tr=S.trace;
  for(let i=1;i<tr.length;i++){ const a=tr[i-1], dt=Math.min(1200,tr[i].t-a.t), reg=a.reg||'Outside'; tot[reg]=(tot[reg]||0)+dt;
    const last=runs[runs.length-1]; if(last&&last.reg===reg&&a.t-last.t1<1300) last.t1=tr[i].t; else runs.push({reg,t0:a.t,t1:tr[i].t}); }
  S.pauses.forEach(p=>{ const reg=p.reg||'Outside'; tot[reg]=(tot[reg]||0)+p.d*1000; runs.push({reg,t0:p.t,t1:p.t+p.d*1000}); });
  const rows=REG.filter(([r])=>tot[r]); const totalMs=Object.values(tot).reduce((a,b)=>a+b,0)||1, maxMs=Math.max(1,...Object.values(tot));
  const RX0=BX+138, RX1=BX+392, rt=t=>RX0+Math.max(0,Math.min(1,(t-t0)/(t1-t0)))*(RX1-RX0), RY0=BY+70, RH=Math.min(30,(BH-170)/Math.max(1,rows.length));
  s+=`<text x="${RX0}" y="${RY0-12}" font-size="11" fill="${PAL.muted}">visit →</text><text x="${BX+404}" y="${RY0-12}" font-size="11" fill="${PAL.muted}">total time</text>`;
  rows.forEach(([reg,col],i)=>{ const y=RY0+i*RH, h=RH-8;
    s+=`<text x="${RX0-10}" y="${y+h/2+4}" font-size="12" text-anchor="end" fill="${PAL.ink}">${reg}</text>`;
    s+=`<rect x="${RX0}" y="${y}" width="${RX1-RX0}" height="${h}" fill="${PAL.paper2}" stroke="${PAL.grid}" stroke-width="1"/>`;
    runs.filter(r=>r.reg===reg).forEach(r=>{ const x0=rt(r.t0), x1=Math.max(x0+1.5,rt(r.t1)); s+=`<rect x="${x0}" y="${y}" width="${x1-x0}" height="${h}" fill="${col}"/>`; });
    S.clicks.filter(c=>(c.reg||'Outside')===reg).forEach(c=>{ const x=rt(c.t); s+=`<line x1="${x}" y1="${y-3}" x2="${x}" y2="${y+h+3}" stroke="${PAL.ink}" stroke-width="1.6"/>`; });
    S.pauses.filter(p=>(p.reg||'Outside')===reg&&p.d>2).forEach(p=>{ const x=rt(p.t+p.d*500); s+=`<circle cx="${x}" cy="${y+h/2}" r="${Math.min(h/2+4,3+p.d*.8)}" fill="none" stroke="${PAL.ink}" stroke-width="1.6"/>`; });
    const bw=Math.max(2,(tot[reg]/maxMs)*60); s+=`<rect x="${BX+404}" y="${y}" width="${bw}" height="${h}" fill="${col}" stroke="${PAL.ink}" stroke-width="1"/><text x="${BX+404+bw+4}" y="${y+h/2+4}" font-size="11" fill="${PAL.ink}">${Math.round(tot[reg]/1000)}s</text>`; });
  const ly=RY0+rows.length*RH+18, top=rows.slice().sort((a,b)=>tot[b[0]]-tot[a[0]])[0];
  s+=`<rect x="${BX+20}" y="${ly-9}" width="18" height="11" fill="${PAL.blue}"/><text x="${BX+44}" y="${ly}" font-size="12" fill="${PAL.ink}">pointer there</text>`;
  s+=`<line x1="${BX+150}" y1="${ly-11}" x2="${BX+150}" y2="${ly+3}" stroke="${PAL.ink}" stroke-width="1.6"/><text x="${BX+158}" y="${ly}" font-size="12" fill="${PAL.ink}">click</text>`;
  s+=`<circle cx="${BX+214}" cy="${ly-4}" r="6" fill="none" stroke="${PAL.ink}" stroke-width="1.6"/><text x="${BX+226}" y="${ly}" font-size="12" fill="${PAL.ink}">pause over 2s (size = length)</text>`;
  // C · provenance
  const CX=540,CY=452,CW=520,CH=528, owned=[]; recs.forEach(r=>r.lines.forEach(l=>owned.push({l,r}))); const unused=S.lines.filter(l=>!recs.some(r=>r.lines.includes(l))); unused.forEach(l=>owned.push({l,r:{id:'room',kind:'room'}}));
  const authors={}; owned.forEach(o=>{ authors[o.l.p]=(authors[o.l.p]||0)+1; }); const alist=Object.entries(authors).sort((a,b)=>b[1]-a[1]);
  s+=panel(CX,CY,CW,CH,'C · Who wrote the terms','');
  const bw=Math.min(16,(CW-40)/owned.length), bx0=CX+20, by0=CY+78, abY=CY+CH-150, aw=(CW-40-(alist.length-1)*4)/owned.length, apos={};
  let ax=CX+20; alist.forEach(([p,n])=>{ apos[p]={x:ax,w:n*aw,used:0}; ax+=n*aw+4; });
  owned.forEach((o,i)=>{ const x=bx0+i*bw+bw/2, A=apos[o.l.p], x2=A.x+(A.used+.5)*aw; A.used++; const col=o.l.p==='This room'?PAL.ink:CATP[o.l.cat];
    s+=`<path data-r="${o.r.id}" d="M${x} ${by0+40} C${x} ${CY+300} ${x2} ${abY-80} ${x2} ${abY}" fill="none" stroke="${col}" stroke-width="2.2"/>`;
    s+=`<rect data-r="${o.r.id}" x="${bx0+i*bw+1}" y="${by0}" width="${bw-2}" height="40" fill="${col}" stroke="${PAL.ink}" stroke-width="1"/>`; });
  let gx=bx0; recs.concat([{id:'room',lines:unused,kind:'room'}]).forEach(r=>{ const n=r.lines.length; if(!n) return; const cx2=gx+n*bw/2;
    if(r.kind!=='room'){ s+=shape(r.kind,cx2,by0-26,6,KCOL[r.origin==='found'?'found':r.kind],r.id); s+=`<text data-r="${r.id}" x="${cx2}" y="${by0-6}" font-size="10" text-anchor="middle" fill="${PAL.ink}">${r.no}</text>`; }
    else s+=`<text x="${cx2}" y="${by0-6}" font-size="10" text-anchor="middle" fill="${PAL.ink}">unused</text>`; gx+=n*bw; });
  alist.forEach(([p,n])=>{ const A=apos[p]; s+=`<rect x="${A.x}" y="${abY}" width="${A.w}" height="20" fill="${p==='This room'?PAL.ink:authC2(p)}" stroke="${PAL.ink}" stroke-width="1.5"/>`;
    if(A.w>18) s+=`<text x="${A.x+A.w/2}" y="${abY+14}" font-size="10" text-anchor="middle" fill="${p==='This room'?PAL.paper:PAL.ink}">${n}</text>`;
    s+=`<text x="${A.x+A.w/2+4}" y="${abY+34}" font-size="11" text-anchor="end" transform="rotate(-55 ${A.x+A.w/2+4} ${abY+34})" fill="${PAL.ink}">${e2(p)}</text>`; });
  // D · inventory
  const DX=1080,DY=452,DW=500,DH=528, backN=recs.filter(r=>r.back).length, heldN=recs.reduce((a,r)=>a+1+r.copies,0);
  s+=panel(DX,DY,DW,DH,'D · Returned / kept','');
  const base=DY+DH-34, mU=Math.max(...recs.map(r=>1+r.copies*.55+recs.filter(m=>m.src===r.id).length*.55+(r.back?.8:0)),1), unit=Math.min(84,(base-DY-90)/mU), gp=recs.length>20?3:6, cw2=Math.min(30,(DW-48)/recs.length-gp);
  recs.forEach((r,i)=>{ const x=DX+24+i*(cw2+gp); const derived=recs.filter(m=>m.src===r.id).length; let y=base;
    const seg=(h,col,dash,hatch)=>{ y-=h; s+=`<rect data-r="${r.id}" x="${x}" y="${y}" width="${cw2}" height="${h}" fill="${col}" stroke="${PAL.ink}" stroke-width="1.2" ${dash?'stroke-dasharray="3 2"':''}/>`; if(hatch) s+=`<path data-r="${r.id}" d="M${x} ${y+h} L${x+cw2} ${y}" stroke="${PAL.ink}" stroke-width="1"/>`; };
    seg(unit,r.mark==='deleted'?PAL.paper:OUTP[r.mark],true,r.mark==='deleted');
    for(let c=0;c<r.copies;c++) seg(unit*.55,S.transferred?OUTP.buyer:OUTP.kept,true);
    for(let d=0;d<derived;d++) seg(unit*.55,PAL.rose,false);
    if(r.back){ y-=5; seg(unit*.6,OUTP.back,false); }
    s+=`<text data-r="${r.id}" x="${x+cw2/2}" y="${base+18}" font-size="${cw2<14?10:12}" text-anchor="middle" fill="${PAL.ink}"><title>${e2(r.no+' '+r.title)}</title>${r.no}</text>`; });

  return s;
}
const AUTHP=[PAL.pink,PAL.sky,PAL.mint,PAL.butter,PAL.peach,PAL.lime,PAL.lilac,PAL.sand,'#9AD0F5','#F7C6DA','#C6E6A0','#E5D3FA'];
const authC2=p=>AUTHP[hash(p)%AUTHP.length];
function wrapT(str,x,y,max,lh,attr){ const words=String(str).split(' '); let line='',out='',n=0; const push=()=>{ out+=`<tspan x="${x}" dy="${n?lh:0}">${e2(line)}</tspan>`; n++; };
  words.forEach(w=>{ const t=line?line+' '+w:w; if(t.length>max&&line){ push(); line=w; } else line=t; }); if(line) push(); return {svg:`<text x="${x}" y="${y}" ${attr}>${out}</text>`,h:n*lh}; }
function exportStamp(cx,cy,recs){ // rubber-stamp mark: certifies what came back, and only that
  const back=recs.filter(r=>r.back).length, ink='#D63A6E', R1=80, R2=56, id='stp'+Math.round(Math.random()*1e6);
  const d=new Date(), MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'], date=`${String(d.getDate()).padStart(2,'0')} ${MON[d.getMonth()]} ${d.getFullYear()}`;
  let rq=(back*7919+recs.length*104729)%233280; const rnd=()=>(rq=(rq*9301+49297)%233280)/233280; let holes='';
  for(let k=0;k<80;k++){ const a=rnd()*Math.PI*2, r=rnd()*R1, w=.7+rnd()*2.2; holes+=`<circle cx="${(Math.cos(a)*r).toFixed(1)}" cy="${(Math.sin(a)*r).toFixed(1)}" r="${w.toFixed(1)}" fill="#000"/>`; }
  let eye=''; BM.eye.forEach((row,j)=>[...row].forEach((c,i)=>{ if(c!=='.') eye+=`<rect x="${-16+i*4}" y="${-44+j*4}" width="4" height="4" fill="${c==='k'?ink:'#fff'}" ${c==='k'?'':`stroke="${ink}" stroke-width=".6"`}/>`; }));
  const font='font-family="EAS VHS,Pixelify Sans,monospace"', rt=62, rb=75;
  return `<defs><path id="${id}t" d="M${-rt} 0 A${rt} ${rt} 0 0 1 ${rt} 0"/><path id="${id}b" d="M${-rb} 0 A${rb} ${rb} 0 0 0 ${rb} 0"/>
    <mask id="${id}m"><rect x="${-R1-12}" y="${-R1-12}" width="${2*R1+24}" height="${2*R1+24}" fill="#fff"/>${holes}</mask></defs>
  <g transform="translate(${cx} ${cy}) rotate(-12)" opacity=".92"><g mask="url(#${id}m)">
    <circle r="${R1}" fill="none" stroke="${ink}" stroke-width="4"/><circle r="${R2}" fill="none" stroke="${ink}" stroke-width="1.6"/>
    <text ${font} font-size="14" letter-spacing="1" fill="${ink}"><textPath href="#${id}t" startOffset="50%" text-anchor="middle">MY ROOM · EXPORT ISSUED</textPath></text>
    <text ${font} font-size="14" letter-spacing="1" fill="${ink}"><textPath href="#${id}b" startOffset="50%" text-anchor="middle">CLAUSE 10 · COPY ONLY</textPath></text>
    ${eye}
    <rect x="${-R1-8}" y="-6" width="${2*R1+16}" height="26" fill="#fff" stroke="${ink}" stroke-width="3"/>
    <text ${font} y="13" font-size="17" text-anchor="middle" letter-spacing="1" fill="${ink}">${back} / ${recs.length} RETURNED</text>
    <text ${font} y="38" font-size="12" text-anchor="middle" letter-spacing="1" fill="${ink}">${date}</text>
  </g></g>`; }
function buildBack(){
  const recs=S.recs; let s=head();
  const M=`font-family="DotGothic16,monospace" font-size="14" fill="${PAL.ink}"`, H=(x,y,t)=>`<text x="${x}" y="${y}" font-size="20" font-weight="600" fill="${PAL.ink}">${t}</text>`;
  s+=`<rect x="20" y="20" width="1560" height="960" fill="${PAL.paper}" stroke="${PAL.ink}" stroke-width="2"/>`;
  s+=`<text x="48" y="66" font-size="30" font-weight="600" fill="${PAL.ink}">How to decode</text>`;
  let y=106; const L=48, para=(t,mx=94)=>{ const w=wrapT(t,L,y,mx,19,M); s+=w.svg; y+=w.h+8; };
  s+=H(L,y,'The four views'); y+=24;
  para('A · When it happened. Left to right: the visit after acceptance. The thin lines at the top are the twelve clauses, colored by what they govern. Below, each record is a lane that starts when the room made it; the boxes at the right end show its outcome.');
  para('B · Attention. One row for each part of the program. Filled while the pointer was there. Ticks are clicks, rings are pauses; the bar on the right is the total time.');
  para('C · Who wrote the terms. Each bar is one use of a clause by a record. Each thread runs to the company whose privacy policy the clause was quoted from.');
  para('D · Returned / kept. One column per record: the original at the bottom, then copies and guesses made from it. A green box on top means a copy was returned.');
  y+=2; s+=H(L,y,'Marks'); y+=28;
  const items=[
    [(x,yy)=>shape('provided',x+10,yy,7,KCOL.provided),'provided'],[(x,yy)=>shape('observed',x+10,yy,7,KCOL.observed),'measured'],
    [(x,yy)=>shape('inferred',x+10,yy,7,KCOL.inferred),'derived'],[(x,yy)=>`<rect x="${x+2}" y="${yy-5}" width="10" height="10" transform="rotate(45 ${x+7} ${yy})" fill="${PAL.coral}" stroke="${PAL.ink}" stroke-width="1.5" stroke-dasharray="3 2"/>`,'a clause changed during the visit'],
    [(x,yy)=>`<rect x="${x+2}" y="${yy-4}" width="9" height="9" fill="none" stroke="${PAL.ink}" stroke-width="1.4" stroke-dasharray="2 1.5"/><rect x="${x+5}" y="${yy-7}" width="9" height="9" fill="none" stroke="${PAL.ink}" stroke-width="1.4" stroke-dasharray="2 1.5"/>`,'a copy was made'],[(x,yy)=>`<path d="M${x} ${yy+4} q8 -16 20 -12" fill="none" stroke="${PAL.teal}" stroke-width="2.2" stroke-dasharray="3 2"/>`,'shared with a partner'],
    [(x,yy)=>`<path d="M${x+4} ${yy-6} l12 12 M${x+16} ${yy-6} l-12 12" stroke="${PAL.ink}" stroke-width="2.5"/>`,'disputed guess'],
    [(x,yy)=>`<rect x="${x}" y="${yy-6}" width="22" height="12" fill="${OUTP.back}" stroke="${PAL.ink}" stroke-width="1.3"/>`,'returned as a copy'],[(x,yy)=>`<rect x="${x}" y="${yy-6}" width="22" height="12" fill="${OUTP.kept}" stroke="${PAL.ink}" stroke-width="1.3" stroke-dasharray="3 2"/>`,'kept by the room'],
    [(x,yy)=>`<rect x="${x}" y="${yy-6}" width="22" height="12" fill="${PAL.paper}" stroke="${PAL.ink}" stroke-width="1.3" stroke-dasharray="3 2"/><path d="M${x} ${yy+6} L${x+22} ${yy-6}" stroke="${PAL.ink}"/>`,'deleted; a backup may stay'],
  ];
  items.forEach((it,i)=>{ const x=i%2?L+400:L, yy=y+Math.floor(i/2)*26; s+=it[0](x,yy); s+=`<text x="${x+30}" y="${yy+5}" ${M}>${it[1]}</text>`; });
  y+=Math.ceil(items.length/2)*26+8;
  const cats=['collect','usage','location','face','infer','interests','sharing','retention','buyer','copy','erase','kept','sources'];
  cats.forEach((c,i)=>{ const x=L+(i%4)*200, yy=y+Math.floor(i/4)*22; s+=`<rect x="${x}" y="${yy-8}" width="22" height="6" fill="${CATP[c]}"/><text x="${x+28}" y="${yy}" font-family="DotGothic16,monospace" font-size="12" fill="${PAL.ink}">${c==='collect'?'what it collects':e2(CATN[c].toLowerCase())}</text>`; });
  y+=94; s+=H(L,y,'Gray and color'); y+=24;
  para('Gray is what this room’s export gives back: provided and measured data. Color is what it made from those: guesses, a profile, inferred interests. This follows the outline of the right to data portability in UK and EU law, which covers provided data and data observed from activity, but not data a company creates from it. Guesses can sometimes still be reached with a separate access request; the room leaves that out.');
  para('Solid outlines are measured on this screen. Dashed marks are simulated: copies, shares and outcomes the room performs because a clause allows them. The clauses are real sentences; when and how the room applies them is this installation’s fiction.');
  // right column
  const R=900; s+=`<line x1="${R-36}" y1="96" x2="${R-36}" y2="950" stroke="${PAL.ink}" stroke-width="2"/>`;
  s+=`<text x="${R}" y="110" font-size="18" font-weight="600" fill="${PAL.ink}">From:</text><text x="${R+70}" y="110" ${M}>My Room</text>`;
  s+=`<text x="${R}" y="140" font-size="18" font-weight="600" fill="${PAL.ink}">To:</text><text x="${R+70}" y="140" ${M}>Visitor</text>`;
  s+=exportStamp(1462,168,recs);
  let ry=226; const rp=(t,mx=72,fs=14)=>{ const w=wrapT(t,R,ry,mx,fs+5,`font-family="DotGothic16,monospace" font-size="${fs}" fill="${PAL.ink}"`); s+=w.svg; ry+=w.h+5; };
  const need=Math.round(TERM_WORDS/250*60), nP=recs.filter(r=>r.kind==='provided').length, nO=recs.filter(r=>r.kind==='observed').length, nI=recs.filter(r=>r.kind==='inferred').length;
  s+=H(R,ry,'Visit'); ry+=24;
  rp(`${Math.round(S.tAccept)} seconds on the terms, read ${S.readOne} of 13 one by one${S.allAt?` and agreed to the rest at once`:''}. Reading every word at 250 words a minute takes about ${need} seconds.`);
  rp(`${nP} provided, ${nO} measured, ${nI} derived. ${S.log.filter(e=>e.type==='copy').length} copies, ${S.log.filter(e=>e.type==='share').length} shares and ${S.log.filter(e=>e.type==='update').length} clause changes happened without notice.`);
  if(S.pred&&Object.values(S.pred).some(Boolean)){
    ry+=6; s+=H(R,ry,'Expected vs happened'); ry+=22;
    const did={move:true,guess:nI>0,all:false,del:false,pass:!!S.transferred||S.log.some(e=>e.type==='share')};
    PRED.forEach(([k,t])=>{ const ok=!!S.pred[k]===did[k]; s+=`<text x="${R}" y="${ry}" font-family="DotGothic16,monospace" font-size="13" fill="${ok?PAL.ink:PAL.coral}">${S.pred[k]?'☑':'☐'} ${e2(t)} — ${did[k]?'it did':k==='del'&&!S.deleted?'it would not':'it did not'}</text>`; ry+=19; });
  }
  ry+=8; s+=H(R,ry,'Returned / kept'); ry+=22;
  const backN=recs.filter(r=>r.back).length; rp(`${backN} of ${recs.length} records returned. ${recs.length-backN} stayed with ${S.holder}${S.deleted?'; after the deletion request, the guesses stayed':''}.`,72,13);
  { const all=allRecs(), rows=Math.ceil(all.length/2), cut=t=>t.length>30?t.slice(0,29)+'…':t;
    all.forEach((r,i)=>{ const x=R+(i<rows?0:330), yy=ry+(i%rows)*17; s+=`<rect x="${x}" y="${yy-9}" width="10" height="10" fill="${KCOL[r.origin==='found'?'found':r.kind]}" stroke="${PAL.ink}" stroke-width="1"/><text data-r="${r.id}" x="${x+16}" y="${yy}" font-family="DotGothic16,monospace" font-size="12" fill="${r.back?PAL.ink:PAL.rose}">${r.no} ${e2(cut(r.title))}${r.back?' · returned':''}</text>`; });
    ry+=rows*17+4; }
  ry+=12; s+=H(R,ry,'Who wrote the terms'); ry+=22;
  const w=wrapT(S.lines.map(l=>`${l.n} ${l.p}`).join(' · ')+'. Company names were changed to My Room.',R,ry,78,18,`font-family="DotGothic16,monospace" font-size="13" fill="${PAL.ink}"`); s+=w.svg;
  return s;
}
$('recSvg').addEventListener('pointerover',e=>{ const el=e.target.closest('[data-r]'); const svg=$('recSvg'); svg.querySelectorAll('.on').forEach(n=>n.classList.remove('on'));
  if(!el||!el.dataset.r){ svg.classList.remove('dim'); return; } svg.classList.add('dim'); svg.querySelectorAll(`[data-r="${el.dataset.r}"]`).forEach(n=>n.classList.add('on')); });
$('recSvg').addEventListener('pointerleave',()=>{ $('recSvg').classList.remove('dim'); });
$('recSvg').addEventListener('click',e=>{ const el=e.target.closest('[data-r]'); if(el&&el.dataset.r&&el.dataset.r!=='room') openSlip(el.dataset.r); });

/* ---------- export ---------- */
const svgDoc=(inner,w=1600,h=1000)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${inner}</svg>`;
function svgPng(inner,w=1600,h=1000){ return new Promise((res,rej)=>{ const img=new Image(); img.onload=()=>{ const c=document.createElement('canvas'); c.width=w*2; c.height=h*2; c.getContext('2d').drawImage(img,0,0,w*2,h*2); c.toBlob(b=>res(b),'image/png'); }; img.onerror=rej; img.src='data:image/svg+xml;base64,'+btoa(unescape(encodeURIComponent(svgDoc(inner,w,h)))); }); }
function pxPng(px){ return new Promise(res=>{ const c=document.createElement('canvas'), p=32; c.width=c.height=8*p; const g=c.getContext('2d'); px.forEach((row,j)=>row.forEach((v,i)=>{ g.fillStyle=`rgb(${v.join(',')})`; g.fillRect(i*p,j*p,p,p); })); c.toBlob(b=>res(b),'image/png'); }); }
async function saveFile(filename,data){
  const dl=window.claude&&window.claude.use?await window.claude.use('downloads').catch(()=>null):null;
  if(dl){ await dl.save({filename,data}); return; }
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([data])); a.download=filename; document.body.appendChild(a); a.click(); a.remove();
}
async function buildZip(){
  decide();
  const zip=new JSZip(), F=buildFront(), B=buildBack(), ex=zip.folder('export_from_my_room');
  const recs=S.recs, back=recs.filter(r=>r.back), kept=recs.filter(r=>!r.back);
  const item=r=>({title:r.title,value:r.value||'',clause:r.lines.map(l=>l.n)});
  ex.file('your_information.json',JSON.stringify({exported_by:'My Room',note:'Copy under clause 10: provided and measured data.',exported_at:new Date().toISOString(),you_gave:back.filter(r=>r.kind==='provided').map(item),activity:back.filter(r=>r.kind==='observed').map(item)},null,2));
  if(S.sentence) ex.file('your_sentence.txt',S.sentence+'\n');
  if(S.photo) ex.file('your_photo_8x8.png',await pxPng(S.photo));
  ex.file('README.txt',`MY ROOM — DATA EXPORT\n\nThis folder is what My Room returns on a copy request (clause 10: "${cl(10).q}").\nIt holds ${back.length} records: provided and measured.\n`);
  zip.file('custody_record_front.png', await svgPng(F)); zip.file('custody_record_back.png', await svgPng(B));
  zip.file('custody_record_front.svg', svgDoc(F)); zip.file('custody_record_back.svg', svgDoc(B));
  const sims=S.log.filter(e=>e.sim).map(e=>`- ${e.type==='update'?e.line.updNote:`${EVN[e.type]}${e.rec?` (${e.rec.no}. ${e.rec.title})`:''}`}${e.because?` — clause ${e.because.n}`:''}`);
  const pred=S.pred&&Object.values(S.pred).some(Boolean)?`\nEXPECTED AT ACCEPTANCE\n${PRED.map(([k,t])=>`- [${S.pred[k]?'x':' '}] ${t}`).join('\n')}\n`:'';
  zip.file('README.txt',`MY ROOM — RETURNED / KEPT\n\nThis zip has two parts.\n\n1. export_from_my_room/ is what the room itself returns: ${back.length} records, provided and measured data.\n2. The two custody_record images are made by the artwork, not by My Room. They show everything, including what the export leaves out.\n\nNOT IN YOUR EXPORT (${kept.length})\n${kept.map(r=>`- ${r.no}. ${r.title}${r.value?` — ${r.value}`:''} (clause ${r.lines.map(l=>l.n).join(', ')})${r.disputed?' — disputed; kept with a note':''}`).join('\n')||'- none'}\n\nSTILL HELD BY ${S.holder.toUpperCase()}\n- Everything above, plus ${recs.reduce((a,r)=>a+r.copies,0)} copies made during the visit${S.deleted?'\n- Deletion requested. Provided and measured data deleted; backups may stay (clause 12). The guesses stayed.':''}\n\nSIMULATED EVENTS AND THE CLAUSES THAT ALLOWED THEM\n${sims.join('\n')||'- none'}\n${pred}\nTHE TERMS YOU AGREED TO, AND WHO WROTE THEM\n${S.lines.map(l=>`${l.n}. ${l.h}\n   "${l.orig}"\n   ${l.p} privacy policy, version of ${fmtDate(l.d)}${l.orig!==l.q?' (company name changed to My Room in the room)':''}`).join('\n')}\n\nThe clauses are quoted from real privacy policies. When and how the room applies them is the installation's fiction.\nNothing from this visit was sent anywhere or stored outside this browser tab.\n`);
  return zip.generateAsync({type:'uint8array'});
}
$('save').onclick=async()=>{
  const note=$('saveNote');
  try{ if(!window.JSZip) throw {code:'nozip'}; const data=await buildZip(); await saveFile('my_room_export.zip',data);
    note.textContent='Saved: export and record.';
  }catch(e){ note.textContent = e&&e.code==='declined' ? 'Not saved.' : 'Saving isn’t available in this view.'; }
};
function reset(archive=true){
  if(archive!==false)archiveVisit(); fresh();closeAsk(); $('fGo').disabled=false; $('record').classList.add('hidden'); $('room').classList.remove('hidden'); $('enter').classList.remove('up');
  FOUND=[]; ['fName','fUser','fCity'].forEach(id=>$(id).value=''); $('fRes').innerHTML=''; $('fFace').disabled=false; $('fNext').disabled=true; $('faceCv').getContext('2d').clearRect(0,0,80,80); FIT=null; $('scanV').classList.add('hidden'); $('faceMesh').innerHTML=''; $('faceRead').textContent=''; startTerms();
  ['tView','tDel'].forEach(id=>$(id).classList.add('hidden')); $('tGive').classList.remove('hidden'); $('tDel').disabled=false; $('tDel').textContent='Request deletion';
  $('ask').textContent='Request copy →'; $('ask').disabled=true; $('flip').textContent='Turn over'; $('recLamp').hidden=true;
  $('gText').disabled=$('gTextB').disabled=$('gPhoto').disabled=$('gCam').disabled=false; $('gNote').textContent='';
  ['wHelp','wDash','wOthers','wTerms','wSee','wSlip','wConsent','wGive','wExport','wFour','wLeave'].forEach(closeW); S.expOn=false; $('expSvg').classList.add('hidden'); $('stage').classList.remove('exp'); $('tView').classList.remove('on'); $('tView').textContent='Export'; drawRoomSvg(); drawAll(); renderLog(); refreshArch();
}
$('again').onclick=reset;

function sizeTag(){ const t=$('sizeTag'); if(!t||!S) return; const n=ROOMN(); t.innerHTML=`<b>ROOM ${n} × ${n}</b>${S.recs.length} things`; }
function growPulse(){ if(checkpointBuilding)return; const st=$('stage'); st.classList.remove('grow'); void st.offsetWidth; st.classList.add('grow'); }
function dash(){ const b=$('dashB'); if(!b||!S) return;
  const c=k=>S.recs.filter(r=>(r.origin==='found'?'found':r.kind)===k).length, sec=Math.round((now()-S.t0)/1000), hi=S.recs.filter(r=>r.sens==='high').length;
  const own=new Set(S.recs.map(r=>r.origin==='found'?r.plat:S.holder)).size, n=ROOMN();
  const row=(k,v,cls='')=>`<div class="dr ${cls}"><span>${k}</span><b>${v}</b></div>`;
  b.innerHTML=`<div class="dh">LIVE COLLECTION</div>`+row('Session time',`${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`)+row('Pointer traveled',`${(S.dist*10).toFixed(1)} screens`)+row('Clicks',S.clicks.length)+row('Pauses',S.pauses.length)
   +`<div class="dh">RECORDS</div>`+row('Provided',c('provided'))+row('Measured',c('observed'))+row('Derived',c('inferred'),'g')+row('External',c('found'),'g')+row('High sensitivity',hi,hi?'h':'')+row('Holders',own)
   ;
  sizeTag(); }
setInterval(()=>{ if(S&&S.screen==='room'&&isOpen('wDash')) dash(); },1000);
$('tDash').onclick=()=>isOpen('wDash')?closeW('wDash'):(dash(),openW('wDash'));

/* other rooms: synthetic visitors run through the same counting rule as yours */
const VIS=[{n:'Visitor A',gave:3,loc:1,face:1,int:1,srch:5,note:'agreed to everything'},{n:'Visitor B',gave:1,loc:0,face:0,int:0,srch:0,note:'refused all four optional terms'},
 {n:'Visitor C',gave:2,loc:1,face:0,int:1,srch:3,note:'no face scan'},{n:'Visitor D',gave:3,loc:0,face:1,int:0,srch:6,note:'no location, no interests'},
 {n:'Visitor E',gave:1,loc:1,face:0,int:0,srch:1,note:'gave only a name'},{n:'Visitor F',gave:2,loc:1,face:1,int:1,srch:2,note:'agreed, read every term'}];
function visComp(v){ if(v.quit){ const c=visCount(v); return {pro:0,mea:c-1,der:1,ext:0}; } return {pro:v.gave,mea:9+(v.face?1:0),der:(v.loc?2:1)+3+(v.int?3:0)+(v.face?1:0),ext:v.srch?v.srch:1}; }
function visCount(v){ if(v.quit) return 2+Math.round(v.quit*.75); return v.gave+(v.face?2:0)+(v.srch?v.srch:1)+9+(v.loc?2:1)+3+(v.int?3:0); }
function miniCubes(Pf,x,y,n,comp,seed,t,sw){ let q=seed; const rnd=()=>(q=(q*9301+49297)%233280)/233280, used=new Set(), bag=[];
  ['ext','der','mea','pro'].forEach(k=>{ for(let i=0;i<(comp[k]||0);i++) bag.push(k); });
  for(let i=bag.length-1;i>0;i--){ const j=rnd()*(i+1)|0; [bag[i],bag[j]]=[bag[j],bag[i]]; }
  const cells=[]; for(const k of bag.slice(0,n*n-1)){ let i,j,tr=0; do{ i=rnd()*n|0; j=rnd()*n|0; tr++; }while(used.has(i+','+j)&&tr<40); if(used.has(i+','+j)) continue; used.add(i+','+j); cells.push([i,j,k]); }
  cells.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1]));
  const pt=a=>a.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' '), h=t*.62; let g='';
  cells.forEach(([i,j,k])=>{ const u0=x+i+.18,u1=x+i+.82,v0=y+j+.18,v1=y+j+.82, A=Pf(u0,v0),B=Pf(u1,v0),C=Pf(u1,v1),D=Pf(u0,v1), up=p=>[p[0],p[1]-h], c=STC[k];
    g+=`<polygon points="${pt([D,C,up(C),up(D)])}" fill="${mix(c,.16)}" stroke="${PAL.ink}" stroke-width="${sw}"/><polygon points="${pt([B,C,up(C),up(B)])}" fill="${mix(c,.32)}" stroke="${PAL.ink}" stroke-width="${sw}"/><polygon points="${pt([A,B,C,D].map(up))}" fill="${c}" stroke="${PAL.ink}" stroke-width="${sw}"/>`; });
  return g; }
function miniRoom(n,things,seed,me,comp,k){ const t=9, WH=1, r={x:0,y:0,n,c:things,comp:comp||{mea:things},seed,me,name:'',loc:1,k};
  const ox=8*t+4, oy=WH*8*t+6+(8-n)*t/2, H=WH*8*t+8*t+14;
  return `<svg viewBox="0 0 ${16*t+8} ${H}" class="mroom">${isoRooms([r],t,ox,oy,WH,true)}</svg>`; }
const LAND={w:180,h:71,lat0:84,step:2.0,rows:[[51,5,67,11],[42,2,47,3,51,6,58,25,117,1,120,1,122,1,137,1],[38,1,43,4,48,4,56,24,96,4,138,4],[30,2,42,1,46,4,54,27,98,1,141,3],[32,1,34,1,36,1,42,1,44,6,61,19,118,2,134,12,159,3,164,1],[28,3,32,1,36,1,40,4,45,7,62,15,78,1,117,1,129,21,152,2],[0,1,11,2,31,7,42,2,45,10,64,13,78,1,117,1,123,3,127,4,132,23,156,10,167,2,179,1],[8,13,22,1,24,7,33,3,37,2,40,2,43,3,48,1,50,1,52,4,64,13,99,9,114,1,119,4,124,2,129,51],[0,3,9,40,54,4,63,10,97,14,112,1,114,12,127,53],[2,2,7,39,47,1,51,6,64,5,79,4,96,5,103,4,108,1,110,70],[8,37,54,2,57,1,65,4,94,5,101,79],[7,7,15,28,51,4,66,3,94,5,101,67,170,1,172,4],[9,4,21,22,51,4,57,1,88,1,93,2,96,3,102,59,170,1],[11,1,22,1,24,21,52,7,87,2,96,2,101,58,168,3],[23,1,25,24,51,10,86,3,94,1,101,58,168,3],[25,25,51,11,85,2,88,2,93,67,161,1,168,1],[26,36,88,72,161,1],[29,29,61,2,89,71],[28,30,63,1,89,20,110,49,161,1],[28,28,57,2,89,7,97,8,107,1,109,49],[28,27,85,7,95,2,99,5,110,47,160,2],[28,25,86,4,94,1,97,2,100,4,105,50],[28,24,85,5,98,1,101,1,103,46,153,1,160,1],[29,23,87,2,94,2,97,1,101,1,103,48,153,2,158,2],[30,22,87,8,102,1,106,1,108,42,153,1,156,4],[31,19,86,10,108,42,155,2],[32,17,85,14,100,4,105,46],[34,8,49,1,85,21,107,7,115,36],[33,1,35,6,49,1,83,24,108,7,117,33],[34,1,36,5,83,24,109,7,123,26],[37,4,48,2,82,26,109,11,124,24,150,1],[37,4,45,2,51,1,82,27,110,9,125,8,136,8],[38,4,44,2,54,2,82,27,111,8,127,5,137,6,144,1],[40,6,82,28,111,6,127,4,137,1,139,5,150,1],[44,4,81,29,111,4,127,3,139,5,150,1],[46,2,82,29,112,1,127,3,139,6,150,1],[47,1,53,3,82,30,114,2,128,2,139,1,142,2,152,1],[48,1,50,1,52,8,83,32,128,1,139,1,142,1],[51,10,84,31,130,1,152,1],[51,13,85,2,93,21,138,1,140,2,147,2],[51,14,95,18,139,1,141,1,146,3],[50,15,95,17,139,3,144,5,150,1],[50,17,94,17,140,2,145,4,155,2],[50,20,95,15,141,2,145,3,149,1,154,1,156,1,158,3],[49,23,96,14,142,1,159,4],[50,23,96,14,143,4,159,5,168,1],[51,21,96,14,148,1,152,1,160,2,163,1,170,1],[51,20,97,13],[52,19,96,14,114,1,155,3,161,1],[52,18,96,14,114,1,153,5,161,2,173,1],[54,16,96,13,112,3,151,12],[55,15,96,12,112,3,151,12],[55,15,97,11,112,2,148,17,172,1],[55,13,97,11,112,2,147,18],[55,11,97,10,112,2,147,19],[55,11,98,8,147,20],[54,11,98,8,147,20],[54,10,99,6,148,19],[54,10,99,5,148,4,157,9],[54,7,148,1,158,7],[53,9,160,5,177,1],[53,6,177,2],[53,4,58,1,162,2,176,2],[54,4,163,1,175,2],[53,4,174,2],[53,4],[52,4,124,1],[53,2],[54,2],[],[]]};
const CITY=[['New York',40.7,-74,'America/New_York'],['Los Angeles',34,-118.2,'America/Los_Angeles'],['Chicago',41.9,-87.6,'America/Chicago'],['Toronto',43.7,-79.4,'America/Toronto'],['Mexico City',19.4,-99.1,'America/Mexico_City'],['Bogotá',4.7,-74.1,'America/Bogota'],['São Paulo',-23.5,-46.6,'America/Sao_Paulo'],['Buenos Aires',-34.6,-58.4,'America/Argentina/Buenos_Aires'],['London',51.5,-.1,'Europe/London'],['Paris',48.9,2.3,'Europe/Paris'],['Berlin',52.5,13.4,'Europe/Berlin'],['Istanbul',41,29,'Europe/Istanbul'],['Lagos',6.5,3.4,'Africa/Lagos'],['Cairo',30,31.2,'Africa/Cairo'],['Nairobi',-1.3,36.8,'Africa/Nairobi'],['Johannesburg',-26.2,28,'Africa/Johannesburg'],['Dubai',25.2,55.3,'Asia/Dubai'],['Mumbai',19.1,72.9,'Asia/Kolkata'],['Bangkok',13.8,100.5,'Asia/Bangkok'],['Singapore',1.35,103.8,'Asia/Singapore'],['Jakarta',-6.2,106.8,'Asia/Jakarta'],['Manila',14.6,121,'Asia/Manila'],['Shanghai',31.2,121.5,'Asia/Shanghai'],['Seoul',37.6,127,'Asia/Seoul'],['Tokyo',35.7,139.7,'Asia/Tokyo'],['Sydney',-33.9,151.2,'Australia/Sydney']];
const SIZEC={};
const VISCITY=['Seoul','London','New York','Mumbai','São Paulo','Tokyo'];
const CWEIGHT=[5,3,2,2,2,1,2,1,4,3,3,2,2,1,1,1,2,3,2,2,2,1,3,4,3,2], CWTOT=CWEIGHT.reduce((a,b)=>a+b,0);
const ARCH=[]; let ARCHN=0;
function genVisitor(R){ ARCHN++; const v={n:`Visitor ${String(ARCHN).padStart(2,'0')}`,gave:1+(R()*3|0),loc:R()<.72?1:0,face:R()<.6?1:0,int:R()<.68?1:0,srch:R()<.7?1+(R()*6|0):0,seed:11+Math.floor(R()*90000)}; if(R()<.32) v.quit=2+(R()*11|0);
  let x=R()*CWTOT,i=0; while((x-=CWEIGHT[i])>0) i++; v.city=CITY[i][0];
  const no=[!v.loc&&'location',!v.face&&'face scan',!v.int&&'interests',!v.srch&&'search'].filter(Boolean); v.note=v.quit?`left at term ${v.quit}`:no.length?'no '+no.join(', no '):'agreed to everything'; if(v.quit){ v.loc=v.quit>3?v.loc:0; }
  return v; }
function addVisitors(n,seed){ const R=seed?seeded(seed):Math.random; for(let k=0;k<n;k++) ARCH.push(genVisitor(R)); refreshArch(); }
function clearVisitors(){ ARCH.length=0; ARCHN=0; refreshArch(); }
function refreshArch(){ if(typeof drawOthers==='function'&&isOpen('wOthers')) drawOthers(); const c=$('oCount'); if(c) c.textContent=ARCH.length; try{ if(parent!==window) parent.postMessage({myroom:'count',n:ARCH.length,run:DEMO_RUN},'*'); }catch(e){} }
function archiveVisit(){ if(!S||!S.recs.length) return; const sc=sessionCity(), comp={pro:0,mea:0,der:0,ext:0}; S.recs.forEach(r=>comp[stOf(r)]++);
  ARCH.push({n:S.name||`Visit ${ARCH.filter(v=>v.real).length+1}`,real:1,comp,c:S.recs.length,size:ROOMN(),note:S.presentationSample?'earlier sample · this tab':'earlier visit · this tab',city:sc.name,lat:sc.lat,lon:sc.lon,loc:S.consent&&S.consent[3]==='no'?0:1,seed:11+Math.floor(Math.random()*90000)}); }
{ const m=location.href.match(/[?&#]records=(\d+)/), pre=m?+m[1]:(DEMO?48:0); if(pre) addVisitors(Math.min(200,pre),'my-room-crowd'); }
window.addEventListener('message',e=>{ const d=e.data; if(e.source!==parent||!d||typeof d!=='object'||!d.myroom) return;
  if(d.myroom==='simulate') addVisitors(Math.max(1,Math.min(100,+d.n||1)));
  else if(d.myroom==='prebuilt') addVisitors(Math.max(1,Math.min(200,+d.n||48)),'my-room-crowd');
  else if(d.myroom==='clear') clearVisitors();
  else if(d.myroom==='open'){ drawOthers(); openW('wOthers'); }
  else if(d.myroom==='count') refreshArch(); });
function sessionCity(){ let tz=''; try{ tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''; }catch(e){}
  const c=CITY.find(c=>c[3]===tz); if(c) return {name:c[0],lat:c[1],lon:c[2]}; const off=new Date().getTimezoneOffset(); return {name:tz.split('/').pop().replace(/_/g,' ')||'Unknown',lat:30,lon:-off/4}; }
function allRooms(){ const mine=S.recs.length, mn=ROOMN(), sc=sessionCity();
  const sComp={pro:0,mea:0,der:0,ext:0}; S.recs.forEach(r=>sComp[stOf(r)]++);
  const list=[{name:S.name||'Current visit',n:mn,c:mine,comp:sComp,tz:-new Date().getTimezoneOffset()/60,note:'current visit',me:1,seed:3,lat:sc.lat,lon:sc.lon,city:sc.name,loc:S.consent&&S.consent[3]==='no'?0:1}];
  ARCH.forEach(v=>{ if(v.real){ list.push({name:v.n,n:v.size,c:v.c,comp:v.comp,tz:-new Date().getTimezoneOffset()/60,note:v.note,seed:v.seed,lat:v.lat,lon:v.lon,city:v.city,loc:v.loc,real:1}); return; }
    const c=visCount(v), n=Math.min(8,4+Math.floor(c/6)), ci=CITY.find(x=>x[0]===v.city)||CITY[0];
    list.push({name:v.n,n,c,comp:visComp(v),tz:Math.round(ci[2]/15),note:v.note,seed:v.seed,lat:ci[1],lon:ci[2],city:ci[0],loc:v.loc}); });
  list.forEach((r,k)=>r.k=k); return list; }
const OT={tab:'rooms',size:0,map:'cluster'};
function packRooms(list){ // tight square packing on a grid, big rooms first, nearest the center
  const occ=new Set(), out=[], cand={}, Rr=40;
  const free=(x,y,n)=>{ for(let i=0;i<n;i++) for(let j=0;j<n;j++) if(occ.has((x+i)+','+(y+j))) return false; return true; };
  list.slice().sort((a,b)=>b.n-a.n).forEach(r=>{ const n=r.n;
    if(!cand[n]){ const c=[]; for(let x=-Rr;x<=Rr;x++) for(let y=-Rr;y<=Rr;y++){ const cx=x+n/2, cy=y+n/2; c.push([x,y,cx*cx+cy*cy+Math.abs(cx-cy)*.01]); } cand[n]=c.sort((a,b)=>a[2]-b[2]); }
    for(const [x,y] of cand[n]) if(free(x,y,n)){ for(let i=0;i<n;i++) for(let j=0;j<n;j++) occ.add((x+i)+','+(y+j)); out.push(Object.assign({x,y},r)); break; } });
  return out; }
function packHex(list){ // each room is a cube corner; its outline is a hexagon; hexagons are packed edge to edge
  const out=[], cand={}, Rr=46, hit=(p,q)=>{ const ov=(a0,a1,b0,b1)=>a0<b1-1e-9&&b0<a1-1e-9;
    return ov(p.x-p.n,p.x+p.n,q.x-q.n,q.x+q.n)&&ov(p.y-p.n,p.y+p.n,q.y-q.n,q.y+q.n)&&ov(p.x-p.y-p.n,p.x-p.y+p.n,q.x-q.y-q.n,q.x-q.y+q.n); };
  list.slice().sort((a,b)=>b.n-a.n).forEach(r=>{ const n=r.n;
    if(!cand.all){ const c=[]; for(let x=-Rr;x<=Rr;x++) for(let y=-Rr;y<=Rr;y++){ const sx=x-y, sy=(x+y)/2; c.push([x,y,sx*sx+sy*sy*2.2+Math.abs(sx)*.01]); } cand.all=c.sort((a,b)=>a[2]-b[2]); }
    for(const [x,y] of cand.all){ const p={x,y,n}; if(!out.some(q=>hit(p,q))){ out.push(Object.assign({x,y},r)); break; } } });
  return out; }
function hexBounds(pl){ let a=1e9,b=-1e9,c=1e9,d=-1e9; pl.forEach(r=>{ a=Math.min(a,r.x-r.y-r.n); b=Math.max(b,r.x-r.y+r.n); c=Math.min(c,(r.x+r.y)/2-r.n); d=Math.max(d,(r.x+r.y)/2+r.n); }); return {a,b,c,d}; }
function isoRooms(placed,t,ox,oy,WH,noTitle){ // draw packed rooms isometrically; back walls only
  const P=(u,v)=>[ox+(u-v)*t,oy+(u+v)*t/2], pt=a=>a.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
  const cols=[PAL.pink,PAL.butter,PAL.sky,PAL.lilac,PAL.mint,PAL.coral]; let g='';
  placed.slice().sort((a,b)=>(a.x+a.y+a.n)-(b.x+b.y+b.n)).forEach(r=>{ const {x,y,n}=r, Hr=WH*n, dash='', op='', sw=Math.max(.6,t*.14);
    const up=p=>[p[0],p[1]-Hr*t];
    let s=`<polygon points="${pt([P(x,y),P(x,y+n),up(P(x,y+n)),up(P(x,y))])}" fill="${r.me?'#F9D6E5':PAL.paper2}" stroke="${PAL.ink}" stroke-width="${sw}"${dash}/>`;
    s+=`<polygon points="${pt([P(x,y),P(x+n,y),up(P(x+n,y)),up(P(x,y))])}" fill="${r.me?'#fde3ee':PAL.paper}" stroke="${PAL.ink}" stroke-width="${sw}"${dash}/>`;
    s+=`<polygon points="${pt([P(x,y),P(x+n,y),P(x+n,y+n),P(x,y+n)])}" fill="${PAL.paper}" stroke="${PAL.ink}" stroke-width="${sw}"${dash}/>`;
    s+=miniCubes(P,x,y,n,r.comp||{mea:r.c},r.seed,t,sw*.8);
    if(r.loc===0){ const c=up(P(x,y)), m=Math.max(9,t*1.5); s+=`<rect x="${(c[0]-m/2).toFixed(1)}" y="${(c[1]-m-3).toFixed(1)}" width="${m}" height="${m}" fill="#fff" stroke="#D63A6E" stroke-width="${Math.max(1.4,m*.13)}"/><path d="M${(c[0]-m*.25).toFixed(1)} ${(c[1]-m*.75-3).toFixed(1)}l${m*.5} ${m*.5}m0 ${-m*.5}l${-m*.5} ${m*.5}" stroke="#D63A6E" stroke-width="${Math.max(1.6,m*.16)}"/>`; }
    g+=`<g class="rm" data-k="${r.k}"${op}>${noTitle?'':'<title>'}${esc(r.name)} · ${n} × ${n} · ${r.c} things${r.city?' · '+esc(r.city)+(r.me?' (from the time zone)':r.loc===0?' (time zone only)':''):''}${noTitle?'':'</title>'}${s}</g>`; });
  return g; }
function bounds(placed){ let a=1e9,b=-1e9,c=1e9,d=-1e9; placed.forEach(r=>{ [[r.x,r.y],[r.x+r.n,r.y],[r.x,r.y+r.n],[r.x+r.n,r.y+r.n]].forEach(([u,v])=>{ a=Math.min(a,u-v); b=Math.max(b,u-v); c=Math.min(c,u+v); d=Math.max(d,u+v); }); }); return {a,b,c,d}; }
function drawOthers(){ const b=$('othB'); if(!b||!S) return; const list=allRooms(); const od=$('oDet'); if(od) od.remove();
  document.querySelectorAll('#oTabs>button').forEach(x=>x.classList.toggle('on',x.dataset.t===OT.tab));
  const sub=$('oSub'), sizes=[...new Set(list.map(r=>r.n))].sort((a,b)=>a-b);
  if(OT.tab==='rooms'){
    sub.innerHTML=[`<button data-s="0" class="${OT.size?'':'on'}">All ${list.length}</button>`].concat(sizes.map(n=>`<button data-s="${n}" class="${OT.size===n?'on':''}">${n} × ${n} · ${list.filter(r=>r.n===n).length}</button>`)).join('');
    const show=OT.size?list.filter(r=>r.n===OT.size):list;
    $('oCount').textContent=ARCH.length;
    b.innerHTML=`<div class="ogrid">${show.map(r=>`<div class="oc${r.me?' me':''}" data-k="${r.k}" tabindex="0" role="button">${miniRoom(r.n,r.c,r.seed,r.me,r.comp,r.k)}<b>${esc(r.name)}</b><span>${r.n} × ${r.n} · ${r.c} things</span><em>${esc(r.note)}</em></div>`).join('')}${list.length<2?'<div class="oc empty" id="oEmpty">No other records yet.<br>Simulate a visit to add one.</div>':''}</div>`;
    const em=$('oEmpty'); if(em) em.onclick=e=>{ e.stopPropagation(); addVisitors(1); };
  } else {
    sub.innerHTML=`<button data-m="cluster" class="${OT.map==='cluster'?'on':''}">Cluster</button><button data-m="geo" class="${OT.map==='geo'?'on':''}">Geography</button>`;
    if(OT.map==='cluster'){ const pl=packHex(list), bb=hexBounds(pl), t=10, H=1, ox=-bb.a*t+20, oy=-bb.c*t+20, W=(bb.b-bb.a)*t+40, Hh=(bb.d-bb.c)*t+40;
      b.innerHTML=`<svg class="omap" viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="xMidYMid meet" aria-label="All rooms packed together">${isoRooms(pl,t,ox,oy,H)}</svg>`; }
    else { const k=10, X=lon=>(lon+180)/LAND.step*k, Y=lat=>(LAND.lat0-lat)/LAND.step*k, Rr=17, x0=X(-136), y0=Y(66), top=y0, bot=Y(-44);
      const isLand=(lon,lat)=>{ const j=Math.floor((LAND.lat0-lat)/LAND.step), i=Math.floor((lon+180)/LAND.step), row=LAND.rows[j]; if(!row) return false; for(let q=0;q<row.length;q+=2) if(i>=row[q]&&i<row[q]+row[q+1]) return true; return false; };
      const cols=Math.ceil((X(160)-x0)/(2*Rr))+1, rowsMap=Math.ceil((bot-y0)/(1.5*Rr)), rowsAll=rowsMap+5;
      const C=(q,r)=>({x:x0+q*2*Rr+(r&1?Rr:0), y:y0+r*1.5*Rr});
      const hexPts=(c,R)=>[[0,-R],[R,-R/2],[R,R/2],[0,R],[-R,R/2],[-R,-R/2]].map(([dx,dy])=>`${(c.x+dx).toFixed(1)},${(c.y+dy).toFixed(1)}`).join(' ');
      let tiles=''; for(let r=0;r<rowsMap;r++) for(let q=0;q<cols;q++){ const c=C(q,r), lon=(c.x/k)*LAND.step-180, lat=LAND.lat0-(c.y/k)*LAND.step; if(isLand(lon,lat)) tiles+=`<polygon points="${hexPts(c,Rr)}" fill="#E6DEF2" stroke="#fff" stroke-width="2"/>`; }
      const used=new Set(), cells=[]; for(let r=0;r<rowsAll;r++) for(let q=0;q<cols;q++) cells.push([q,r]);
      const place=(px,py,minR,maxR)=>{ let best=null,bd=1e18; for(const [q,r] of cells){ if(r<minR||r>maxR||used.has(q+','+r)) continue; const c=C(q,r), d=(c.x-px)**2+(c.y-py)**2; if(d<bd){ bd=d; best=[q,r]; } } if(best) used.add(best.join(',')); return best&&C(...best); };
      const room=(r,c)=>isoRooms([Object.assign({},r,{x:0,y:0})],Rr/r.n*.98,c.x,c.y,1);
      let towns='';
      list.filter(r=>r.loc!==0).sort((a,b)=>b.n-a.n).forEach(r=>{ const c=place(X(r.lon),Y(r.lat),0,rowsMap-1); if(c) towns+=room(r,c); });
      const ref=list.filter(r=>r.loc===0), bands={}; ref.forEach(r=>{ const z=Math.round(r.tz); (bands[z]=bands[z]||[]).push(r); });
      const sy=C(0,rowsMap+2).y; let bandS='', strip='', zl='';
      Object.entries(bands).forEach(([z,rs])=>{ const xa=X(z*15-7.5), xb=X(z*15+7.5), cx=(xa+xb)/2;
        bandS+=`<rect x="${xa}" y="${top-Rr}" width="${xb-xa}" height="${sy-top+Rr}" fill="#D63A6E" opacity=".08"/><line x1="${xa}" y1="${top-Rr}" x2="${xa}" y2="${sy}" stroke="#D63A6E" stroke-width="1.5" stroke-dasharray="4 4" opacity=".55"/><line x1="${xb}" y1="${top-Rr}" x2="${xb}" y2="${sy}" stroke="#D63A6E" stroke-width="1.5" stroke-dasharray="4 4" opacity=".55"/>`;
        let lowest=sy; rs.forEach(r=>{ const c=place(cx,sy,rowsMap+1,rowsAll-1); if(c){ strip+=room(r,c); lowest=Math.max(lowest,c.y); } });
        zl+=`<text x="${cx}" y="${lowest+Rr+20}" text-anchor="middle" font-family="DotGothic16,monospace" font-size="15" fill="#D63A6E">UTC${z>=0?'+':'−'}${Math.abs(z)}</text>`; });
      const H=C(0,rowsAll).y+Rr-top+40;
      b.innerHTML=`<svg class="omap" viewBox="${x0-Rr*2} ${top-Rr*2} ${X(160)-x0+Rr*4} ${H}" preserveAspectRatio="xMidYMid meet" aria-label="Rooms placed by region; refused location placed by time zone">${tiles}${bandS}${towns}<line x1="${x0}" y1="${C(0,rowsMap).y}" x2="${X(160)}" y2="${C(0,rowsMap).y}" stroke="${PAL.ink}" stroke-width="1" stroke-dasharray="2 4"/>${strip}${zl}<text x="${X(160)}" y="${C(0,rowsAll).y+Rr+30}" text-anchor="end" font-family="EAS VHS,Pixelify Sans,monospace" font-size="17" fill="#D63A6E">Location refused · time zone only</text></svg>`; } }
  sub.querySelectorAll('button').forEach(x=>x.onclick=()=>{ if(x.dataset.s!==undefined) OT.size=+x.dataset.s; if(x.dataset.m) OT.map=x.dataset.m; drawOthers(); }); }
document.querySelectorAll('#oTabs>button').forEach(x=>x.onclick=()=>{ OT.tab=x.dataset.t; drawOthers(); });
document.querySelectorAll('.orun button').forEach(x=>x.onclick=()=>{ const n=+x.dataset.run; if(n) addVisitors(n); else clearVisitors(); });
function roomDetail(k){ const r=allRooms()[k]; if(!r) return; let d=$('oDet'); if(!d){ d=document.createElement('div'); d.id='oDet'; d.className='odet'; $('wOthers').appendChild(d); }
  const t=14, WH=1, big=isoRooms([Object.assign({},r,{x:0,y:0})],t,8*t+4,WH*8*t+6+(8-r.n)*t/2,WH,true);
  const where=r.loc!==0&&r.me?`${esc(r.city)} · from the time zone`:r.loc===0?`Location refused · time zone UTC${r.tz>=0?'+':'−'}${Math.abs(Math.round(r.tz))}`:esc(r.city);
  d.innerHTML=`<button class="x" aria-label="Close">×</button><h3>${esc(r.name)}</h3><div class="meta">${r.n} × ${r.n} · ${r.c} things</div><div class="meta">${esc(r.note)}</div><div class="meta">${where}</div>
    <svg viewBox="0 0 ${16*t+8} ${WH*8*t+8*t+14}">${big}</svg>
    <dl>${['pro','mea','der','ext'].map(q=>`<dt style="background:${STC[q]}"></dt><dd>${STN[q]}</dd><dd class="n">${(r.comp&&r.comp[q])||0}</dd>`).join('')}</dl>`;
  d.querySelector('.x').onclick=()=>d.remove(); }
$('othB').addEventListener('click',e=>{ const el=e.target.closest('[data-k]'); if(el) roomDetail(+el.dataset.k); });
$('othB').addEventListener('keydown',e=>{ if(e.key==='Enter'){ const el=e.target.closest('[data-k]'); if(el) roomDetail(+el.dataset.k); } });
$('tOth').onclick=()=>isOpen('wOthers')?closeW('wOthers'):(drawOthers(),openW('wOthers'));

function recPt(r){ const c=r&&r.cell; if(!c) return null; if(c.s==='f'){ const m=cellMid(c); return {x:m.x,y:m.y-30}; } const m=cellMid(c); return {x:m.x,y:m.y}; }
function provLine(r){ const old=document.getElementById('provG'); if(old) old.remove(); const src=r.src&&recById(r.src); const a=recPt(r), b=recPt(src); if(!a||!b) return;
  const g=document.createElementNS('http://www.w3.org/2000/svg','g'); g.id='provG';
  g.innerHTML=`<path d="M${a.x} ${a.y} L${b.x} ${b.y}" stroke="#D63A6E" stroke-width="4" stroke-dasharray="10 7" fill="none"/><circle cx="${b.x}" cy="${b.y}" r="9" fill="#fff" stroke="#D63A6E" stroke-width="3"/><circle cx="${a.x}" cy="${a.y}" r="9" fill="#D63A6E" stroke="var(--ink)" stroke-width="2"/>`;
  $('roomSvg').appendChild(g); markRows(r,src); }
function markRows(r,src){ document.querySelectorAll('.side li.srcOn,.side li.selOn').forEach(e=>e.classList.remove('srcOn','selOn')); if(!r) return; const q=id=>document.querySelector(`.side li[data-id="${id}"]`); const a=q(r.id); if(a) a.classList.add('selOn'); const b=src&&q(src.id); if(b){ b.classList.add('srcOn'); b.scrollIntoView({block:'nearest'}); } }


// Presentation walkthrough. Commands invoke the original interaction handlers.
// All checkpoints keep ARCH intact; only the currently demonstrated visit is reset.
let tourTargets=[], tourFocus=true;
function applyTourFocus(){
 document.querySelectorAll('.walk-focus').forEach(el=>el.classList.remove('walk-focus'));
 if(tourFocus)tourTargets.forEach(el=>{if(el?.isConnected)el.classList.add('walk-focus')});
}
function focusTour(...els){tourTargets=els.flat().filter(Boolean);applyTourFocus();}
function closeWalkWindows(){['wHelp','wDash','wOthers','wTerms','wSee','wSlip','wConsent','wGive','wExport','wFour','wLeave'].forEach(closeW);}
const currentPop=()=>$('pops').lastElementChild;
function clickPop(a){const b=currentPop()?.querySelector('[data-a="'+a+'"]');if(!b)throw Error('Missing consent action '+a);b.click();}
function reportWalkCue(cue){
 if(DEMO&&!phaseJumping&&parent!==window)parent.postMessage({type:'myroom:walkcue',cue,run:DEMO_RUN},'*');
}
function completeSampleConsent(from){
 for(const c of CL)if(S.consent[c.n]===undefined)S.consent[c.n]='all';
 S.allAt=from;
 finishTerms(true);
 $('fName').value='Sample Visitor';$('fCity').value='Seoul';
 focusTour($('find'));
}
function showConsent(cue){
 reset(false);
 if(cue==='opening'){
   // Presentation launch screen precedes the original consent flow.
   $('pops').innerHTML='';
   const w=popWin('My Room.exe','<h1>My Room</h1><button class="go" data-a="enter">Enter →</button>','', 'walk-landing');
   w.querySelector('[data-a=enter]').onclick=()=>{startTerms();sampleMode=true;S.presentationSample=true;focusTour(currentPop());reportWalkCue('intro');};
   focusTour(w);return;
 }
 sampleMode=true;S.presentationSample=true;
 if(cue==='intro'){focusTour(currentPop());return;}
 if(cue==='required'||cue==='refusal'){
   clickPop('start');
   if(cue==='required'){focusTour(currentPop());return;}
   clickPop('no');focusTour($('cardSvg'));return;
 }
 // Jump directly to a single optional example; no other clause windows are opened.
 S.pred={};S.consent[1]='yes';S.consent[2]='all';S.readOne=1;
 if(cue==='optional'){
   stamp(currentPop(),'opened');clauseWin(CL.findIndex(c=>c.n===3));focusTour(currentPop());return;
 }
 // Canonical prepared visit: only precise location is refused.
 S.consent[3]='no';S.readOne=2;S.t0=now()-12000;
 completeSampleConsent(3);
}
async function prepareSearch(){
 if(activeFaceScan)throw Error('Finish the face scan first');
 $('scanV').classList.add('hidden');closeAsk();
 if(S.screen!=='find'||!S.presentationSample)showConsent('conditions');
 sampleMode=true;S.presentationSample=true;
 if(!$('fName').value.trim())$('fName').value='Sample Visitor';
 if(!S.found||!$('fRes').children.length){
   const wasFast=checkpointBuilding;
   await $('fGo').onclick();
   checkpointBuilding=wasFast;
 }
}
async function prepareSample(){
 // All presenter checkpoints use immediate collection, but preserve the same
 // search/collection handlers and data. Public/manual entry retains animation.
 await prepareSearch();
 checkpointBuilding=true;
 $('app').classList.add('walk-instant');
 try{
   const generation=$('fNext').onclick();
   closeWalkWindows();focusTour($('stage'));
   await generation;
   if(!S.collected)throw new Error('Sample generation did not finish');
   $('stage').classList.remove('grow');
   $('objs').querySelectorAll('.pop').forEach(el=>el.classList.remove('pop'));
   // Commit the completed frame before restoring ordinary live animations.
   void $('app').offsetWidth;
 }finally{
   $('app').classList.remove('walk-instant');
 }
}
function returnToRoom(){
 if(S.screen==='record')$('rPrev').click();
}
async function ensureRoom(){
 if(!S.collected||S.asked)await prepareSample();
 returnToRoom();closeWalkWindows();
}
async function ensureCopy(){
 if(!S.collected||S.asked&&!copyReady)await prepareSample();
 returnToRoom();closeWalkWindows();
 if(!S.asked){await $('ask').onclick();}
 closeWalkWindows();
}
async function ensureResult(){
 await ensureCopy();await setExport(false,false);
 if(!S.deleted)$('tDel').click();
 closeWalkWindows();
}
async function goToCue(cue,focus){
 if(phaseJumping||activeFaceScan)return;
 phaseJumping=true;checkpointBuilding=true;tourFocus=focus!==false;focusTour();
 try{
   if(['opening','intro','required','refusal','optional','conditions'].includes(cue)){
     showConsent(cue);
   }else if(cue==='searchResults'){
     await prepareSearch();focusTour($('fRes'));
   }else if(cue==='generate'){
     await ensureRoom();focusTour($('stage'));
   }else if(['tracking','log','activity','terms','give','sides','rough','guess','contest'].includes(cue)){
     await ensureRoom();
     if(cue==='tracking'){openW('wDash');dash();focusTour($('wDash'));}
     if(cue==='log'){openW('wHelp');renderLog();focusTour($('wHelp'));}
     if(cue==='activity'){openW('wSee');drawSee();focusTour($('wSee'));}
     if(cue==='terms'){
       if(!S.lines.some(l=>l.updates.length))quietly('update');
       openW('wTerms');drawTermsW();
       const updated=S.lines.findIndex(l=>l.updates.length);
       if(updated>=0)$('termsL').children[updated]?.scrollIntoView({block:'nearest'});
       focusTour($('wTerms'));
     }
     if(cue==='give'){openW('wGive');focusTour($('wGive'));}
     if(cue==='sides'){focusTour($('gaveSide'),$('madeSide'));}
     if(cue==='rough'||cue==='guess'||cue==='contest'){
       const r=cue==='rough'?(S.obs.rough||S.obs.tz):S.obs.day;
       if(r){openSlip(r.id);if(cue==='contest'&&!r.disputed)$('disp')?.click();focusTour($('wSlip'));}
       else focusTour($('gaveSide'));
     }
   }else if(['copy','export','original','delete'].includes(cue)){
     // Backward from deletion to a pre-deletion state requires a prepared visit.
     if(S.deleted&&cue!=='delete')await prepareSample();
     await ensureCopy();
     await setExport(cue==='export',false);
     if(cue==='delete'){
       if(!S.deleted)$('tDel').click();else{buildFour();openW('wFour');}
       focusTour($('wFour'));
     }else if(cue==='copy')focusTour($('gaveSide'),$('madeSide'));
     else focusTour($('stage'));
   }else if(cue==='front'||cue==='back'){
     await ensureResult();S.side=cue;showRecord();
     $('flip').textContent=cue==='front'?'Turn over':'Turn back';focusTour($('recSvg'));
   }else if(['rooms','cluster','geography'].includes(cue)){
     closeWalkWindows();OT.tab=cue==='rooms'?'rooms':'map';OT.map=cue==='geography'?'geo':'cluster';OT.size=0;
     openW('wOthers');drawOthers();focusTour($('wOthers'));
   }else throw Error('Unknown cue '+cue);
   reportDemo(7);
 }catch(e){console.error('Walkthrough checkpoint failed',cue,e);reportDemo(8);}
 finally{checkpointBuilding=false;phaseJumping=false;}
}
if(DEMO){
 addEventListener('message',e=>{
   if(e.source!==parent||e.data?.type!=='myroom:command')return;
   const {name,cue,focus,on}=e.data;
   if(name==='cancel-scan'){cancelFaceScan();$('scanV').classList.add('hidden');$('fFace').disabled=!agreed(4);return;}
   if(name==='walk'){goToCue(cue,focus);return;}
   if(name==='highlight'){tourFocus=on!==false;applyTourFocus();return;}
   if(name==='close'){closeW('wSlip');return;}
   if(name==='record'){if(S.asked&&S.deleted)showRecord();return;}
   if(!S.collected)return;
   const r=name==='rough'?S.obs.rough:name==='guess'?S.obs.day:null;if(r)openSlip(r.id);
 });
 addEventListener('keydown',e=>{
   if(['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName)||e.target?.isContentEditable)return;
   if(parent!==window&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(!e.repeat&&!activeFaceScan)parent.postMessage({type:'myroom:key',key:e.key,run:DEMO_RUN},'*');}
 });
}

buildCols(); fresh(); buildCL(ALLP.slice()); drawRoomSvg(); drawAll(); startTerms();refreshArch();reportDemo(7);
