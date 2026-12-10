/* Presentation navigation preserves the live prototype's own state. The title is unnumbered; 14 numbered slides follow it. */
let cur=-1, seen=-1, liveLoaded=false, studLoaded=false, studReady=false, wantStudy='input', opening=false, bootTimer=null;
const complete=new Set(); let collected=false, t0=null,tick=null, renderedDemoStep=null, resultSummary=null, liveRun=0, checkpointPhase=0, pendingPhase=0, roomReady=false, archiveCount=null;
let liveEntryCue=null,studyEntryEdge=null,scanBusy=false;
function stopDemoScan(){if(liveLoaded){$('live').contentWindow?.postMessage({type:'myroom:command',name:'cancel-scan'},'*');}scanBusy=false;}
let walkStep=0,walkFocus=true,walkError=false,endOpen=false,endPausedAt=null;
const CHAPTERS=[{i:1,l:'Problem',k:0},{i:4,l:'Method',k:2},{i:10,l:'Prototype',k:4},{i:12,l:'Proposal',k:8}];
const startIcon=TEMPLATE_START_ICON;
$('icons').innerHTML='<button class="ic on" data-i="-1" aria-label="Open presentation">'+startIcon+'<span>Presentation</span></button>'+
 CHAPTERS.map(c=>'<button class="ic'+(c.l==='Prototype'?' fic':'')+'" data-i="'+c.i+'" aria-label="Open '+c.l+' chapter">'+TEMPLATE_SCENE_ICONS[c.k]+'<span>'+c.l+'</span></button>').join('');
let lastAct='';
$('ixb').innerHTML=S.map((s,i)=>{let h='';if(s.act&&s.act!==lastAct){h='<div class="act">'+s.act+'</div>';lastAct=s.act}return h+'<button class="ix'+(i===0?' index-title':'')+'" data-i="'+i+'" title="'+s.ix+'">'+s.ix+'</button>'}).join('');
document.querySelectorAll('.ix').forEach(b=>b.onclick=()=>show(+b.dataset.i));
document.querySelectorAll('.ic').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(i<0){if(cur===-1)start();else if(cur!==0)show(0)}else show(i)});
function matrix(){
 const M=MX;
 let h='<colgroup><col style="width:28%">'+M.plats.map(()=>'<col style="width:2.83%">').join('')+'<col style="width:4%"></colgroup><tr><th></th>'+M.plats.map(p=>'<th><span>'+p+'</span></th>').join('')+'<th class="match-total" scope="col" title="Number of platforms with a reported keyword match">Total</th></tr>';
 M.terms.forEach(t=>{h+='<tr><td class="h" title="'+t.h+'">'+String(t.n).padStart(2,'0')+' '+t.h+'</td>'+M.plats.map((p,k)=>'<td class="'+(t.on.includes(k)?'on':'')+'" title="'+p+' · '+t.h+': '+(t.on.includes(k)?'keyword match':'no reported match')+'"></td>').join('')+'<td class="n" title="'+t.f+' of '+M.plats.length+' platforms with a reported keyword match">'+t.f+'</td></tr>'});
 $('mx').innerHTML=h;
 const groups=[['Collection and sources',[1,2,3,4,13]],['Interpretation',[5,6]],['Circulation and custody',[7,8,9]],['Retrieval and persistence',[10,11,12]]];
 $('termGroups').innerHTML=groups.map(([g,ns])=>'<section class="term-group"><h2>'+g+'</h2>'+ns.map(n=>{const t=M.terms.find(z=>z.n===n);return '<div class="term-row'+(n===3||n===5?' focus':'')+'"><span class="term-num">'+String(t.n).padStart(2,'0')+'</span><span class="term-text">'+t.h+'</span><span class="term-count">'+t.f+'/24</span><div class="term-bar"><em style="width:'+(t.f/24*100)+'%"></em></div></div>'}).join('')+'</section>').join('');
}
matrix();
function loadLive(){
 if(liveLoaded)return;
 liveLoaded=true;roomReady=false;complete.clear();collected=false;resultSummary=null;renderedDemoStep=null;
 checkpointPhase=0;pendingPhase=1;archiveCount=null;walkStep=0;walkError=false;liveRun++;
 $('loadMsg').textContent='Loading My Room…';$('loadMsg').hidden=false;
 const roomURL=new URL(PROJECT_LINKS.myRoom,document.baseURI);roomURL.searchParams.set('demo','1');roomURL.searchParams.set('run',String(liveRun));$('live').src=roomURL.href;
 updateAttempts();
}
$('walkChapters').innerHTML=WALK.map((c,i)=>'<button type="button" class="at" data-a="'+(i+1)+'" aria-pressed="false" title="Jump directly to '+c.name+'"><b>'+String(i+1).padStart(2,'0')+' · '+c.name+'</b></button>').join('');
function jumpWalk(i){
 if(cur<0||!S[cur].live||!roomReady||pendingPhase||scanBusy||i<0||i>=WALK_STEPS.length)return;
 const q=WALK_STEPS[i];showGuide(false);walkStep=i;walkError=false;pendingPhase=1;updateAttempts();
 $('live').contentWindow.postMessage({type:'myroom:command',name:'walk',cue:q.key,focus:walkFocus},'*');
}
document.querySelectorAll('.at').forEach((b,i)=>b.onclick=()=>jumpWalk(WALK_STEPS.findIndex(q=>q.chapter===i)));
$('walkPrev').onclick=()=>jumpWalk(walkStep-1);$('walkNext').onclick=()=>jumpWalk(walkStep+1);
$('walkHighlight').onclick=()=>{walkFocus=!walkFocus;$('walkHighlight').textContent=walkFocus?'FOCUS ON':'FOCUS OFF';$('walkHighlight').setAttribute('aria-pressed',String(walkFocus));if(roomReady)$('live').contentWindow.postMessage({type:'myroom:command',name:'highlight',on:walkFocus},'*')};
function recordsCommand(name,n){
 if(!roomReady||pendingPhase)return;
 const f=$('live').contentWindow;
 f.postMessage({myroom:'open'},'*');
 f.postMessage({myroom:name,...(n?{n}:{})},'*');
}
$('recordsAdd').onclick=()=>recordsCommand('simulate',10);
$('recordsPrebuilt').onclick=()=>recordsCommand('prebuilt',48);
$('recordsClear').onclick=()=>recordsCommand('clear');
function updateRecordControls(){
 $('recordCount').textContent=archiveCount===null?'—':String(archiveCount);
 for(const id of ['recordsAdd','recordsPrebuilt','recordsClear'])$(id).disabled=!roomReady||!!pendingPhase;
}
function sendStudy(){const edge=studyEntryEdge;studyEntryEdge=null;$('stud').contentWindow.postMessage({study:wantStudy,type:'myroom:study',edge},'*')}
function loadStud(study,edge=null){wantStudy=study;studyEntryEdge=edge;const f=$('stud');if(!studLoaded){studLoaded=true;f.addEventListener('load',()=>{studReady=true;sendStudy()},{once:true});const u=new URL(PROJECT_LINKS.springProposal,document.baseURI);u.hash=study;f.src=u.href}else if(studReady)sendStudy()}
function updateAttempts(){
 const q=WALK_STEPS[walkStep], s=cur>=0?S[cur]:{};
 document.querySelectorAll('.at').forEach((a,i)=>{
   a.classList.toggle('cur',i===q.chapter);a.setAttribute('aria-pressed',String(i===q.chapter));
   a.disabled=!roomReady||!!pendingPhase||scanBusy;
 });
 $('walkPosition').textContent=(q.sub+1)+' / '+q.total;
 $('walkPosition').title='Step '+(walkStep+1)+' of '+WALK_STEPS.length+' · '+q.label;
 $('walkPrev').disabled=!roomReady||!!pendingPhase||scanBusy||walkStep===0;
 $('walkNext').disabled=!roomReady||!!pendingPhase||scanBusy||walkStep===WALK_STEPS.length-1;
 $('recordsTools').hidden=q.chapter!==6;
 updateRecordControls();
 if(!s.live)return;
 $('exeK').textContent=checkpointPhase?'SAMPLE':'LIVE';
 $('exeH').textContent=q.label;
 $('exeS').textContent=walkError?'Unable to open this step. Select the chapter to retry.':q.cue;
 $('walkHighlight').disabled=!roomReady;
 $('nT').textContent=S.find(q=>q.live).ix+' — '+q.label;
}
function stageState(state){for(const q of ['desktop','loading','title','presentation','end'])$('stage').classList.toggle(q+'-state',q===state)}
function closeMenu(){$('desktopMenu').hidden=true;$('desktopBtn').setAttribute('aria-expanded','false')}
function hideWindows(){endOpen=false;$('endSystem').hidden=true;['research','exe','studies','index','attempts'].forEach(id=>$(id).style.display='none');$('boot').hidden=true;$('titleScreen').hidden=true}
function task(pos,label){$('tCur').textContent=label;$('tPos').textContent=String(pos).padStart(2,'0')+' / '+(S.length-1);$('tBar').style.width=(pos/(S.length-1)*100)+'%'}
function iconState(){const ch=CHAPTERS.filter(c=>c.i<=cur).at(-1);
 document.querySelectorAll('.ic').forEach(c=>{const k=+c.dataset.i;c.classList.toggle('on',k<0||k<=seen);c.classList.toggle('cur',k>=0&&ch?.i===k)})}
function demoNotes(){
 return {ix:S.find(q=>q.live).ix,cue:'Use the seven chapter shortcuts or the sequence arrows or Left / Right keys. A prepared visit is labeled SAMPLE; the archive is preserved. Do not read every step. Choose the evidence that advances the argument.',say:WALK.map((c,i)=>String(i+1).padStart(2,'0')+' · '+c.name+'\n'+c.steps.map(s=>'[ACTION: '+s[1]+'] '+s[2]).join('\n')).join('\n\n')};
}
function setNotes(s){$('nT').textContent=s.ix+(s.time?' · '+s.time:'');$('nCue').textContent=s.cue?'CUE · '+s.cue:'';$('nB').textContent=s.say||''}
function indexState(){document.querySelectorAll('.ix').forEach(b=>{const k=+b.dataset.i;b.classList.toggle('cur',k===cur);b.classList.toggle('seen',k<=seen)});
 const b=$('ixb').querySelector('.ix.cur');if(b){const view=$('ixb'),y=b.offsetTop-view.offsetTop;if(y<view.scrollTop)view.scrollTop=y;else if(y+b.offsetHeight>view.scrollTop+view.clientHeight)view.scrollTop=y+b.offsetHeight-view.clientHeight}}
function hash(s){try{history.replaceState(null,'','#s'+s.id)}catch(e){}}
function cancelBoot(){if(bootTimer){clearTimeout(bootTimer);bootTimer=null}opening=false}
function title(){
 stopDemoScan();
 if(endOpen)resetTimer();
 cancelBoot();cur=0;seen=Math.max(seen,0);hideWindows();stageState('title');$('stage').classList.remove('live-mode');$('research').style.display='flex';$('titleScreen').hidden=false;$('slideAddress').hidden=true;$('rTitle').textContent='Presentation';
 document.querySelectorAll('.page').forEach(p=>p.classList.remove('on'));
 $('notes').hidden=true;iconState();task(0,'Presentation');setNotes(S[0]);closeMenu();hash(S[0]);
}
function show(i,edge=null){
 if(cur>=0&&S[cur].live&&!S[Math.min(S.length-1,Math.max(0,i))].live)stopDemoScan();
 if(endOpen){endOpen=false;$('endSystem').hidden=true;resumeEndTimer()}
 cancelBoot();i=Math.min(S.length-1,Math.max(0,i));if(i===0){title();return}
 cur=i;seen=Math.max(seen,cur);const s=S[cur];closeMenu();$('titleScreen').hidden=true;$('slideAddress').hidden=false;stageState('presentation');$('stage').classList.toggle('live-mode',!!s.live);
 $('research').style.display='flex';$('exe').style.display=s.live?'flex':'none';$('studies').style.display=s.study?'flex':'none';
 $('index').style.display='flex';$('attempts').style.display=s.live?'flex':'none';$('boot').hidden=true;
 const backdrop=s.live?S.find(q=>q.id==='11'):s;
 document.querySelectorAll('.page').forEach(p=>p.classList.toggle('on',p.dataset.s===backdrop.id));
 $('rTitle').textContent=backdrop.t;$('rAddr').textContent='https://terms-of-occupancy.com/'+backdrop.ix.replace(/^\d+\s+/,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 if(s.live){if(edge)liveEntryCue=edge==='last'?WALK_STEPS.length-1:0;loadLive();showGuide(false);renderedDemoStep=null;if(roomReady&&!pendingPhase&&liveEntryCue!==null){const target=liveEntryCue;liveEntryCue=null;if(target!==walkStep||target===0)jumpWalk(target)}}
 if(s.win==='studies')loadStud(s.study,edge);
 iconState();indexState();task(cur,s.t);setNotes(s.live?demoNotes():s);updateAttempts();hash(s);
}
function resetTimer(){if(tick)clearInterval(tick);tick=null;t0=null;endPausedAt=null;$('clock').textContent=$('nClock').textContent='0:00';$('clock').style.color=''}
function renderElapsed(){const q=Math.floor((Date.now()-t0)/1000),m=Math.floor(q/60)+':'+String(q%60).padStart(2,'0');$('clock').textContent=$('nClock').textContent=m;$('clock').style.color=q>300?'var(--red)':''}
function startTimer(){resetTimer();t0=Date.now();tick=setInterval(renderElapsed,250)}
function pauseEndTimer(){if(tick){renderElapsed();clearInterval(tick);tick=null;endPausedAt=Date.now()}}
function resumeEndTimer(){if(endPausedAt!==null&&t0!==null){t0+=Date.now()-endPausedAt;endPausedAt=null;tick=setInterval(renderElapsed,250)}}
function resetDemo(){scanBusy=false;liveEntryCue=null;studyEntryEdge=null;liveRun++;roomReady=false;archiveCount=null;checkpointPhase=0;pendingPhase=0;complete.clear();collected=false;resultSummary=null;renderedDemoStep=null;liveLoaded=false;studLoaded=false;studReady=false;wantStudy='input';$('live').src='about:blank';$('stud').src='about:blank';$('loadMsg').hidden=false;updateAttempts();if(cur>=0){if(S[cur].live)setTimeout(loadLive,60);if(S[cur].study)setTimeout(()=>loadStud(S[cur].study),60)}}
function desktop(reset=false){stopDemoScan();cancelBoot();closeMenu();$('stage').classList.remove('live-mode');cur=-1;seen=-1;stageState('desktop');hideWindows();$('notes').hidden=true;iconState();task(0,'');resetTimer();if(reset)resetDemo();try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
function start(){if(opening||cur!==-1)return;opening=true;closeMenu();stageState('loading');task(0,'Presentation');$('boot').hidden=false;const bar=$('boot').querySelector('.boot-track i');bar.style.animation='none';void bar.offsetWidth;bar.style.animation='';bootTimer=setTimeout(()=>{bootTimer=null;opening=false;title()},matchMedia('(prefers-reduced-motion: reduce)').matches?300:1860)}
function present(){if(cur!==0)return;show(1);if(!tick)startTimer()}
$('startPresentation').onclick=present;
$('startSimulation').onclick=()=>show(S.findIndex(s=>s.live));
$('closeSimulation').onclick=()=>show(S.findIndex(s=>s.id==='11'));
addEventListener('message',e=>{
 if(e.source===$('stud').contentWindow){
 if(cur<0||!S[cur].study||endOpen)return;
 if(e.data?.type==='myroom:key'&&['ArrowLeft','ArrowRight'].includes(e.data.key))keyStep(e.data.key==='ArrowRight'?1:-1);
 if(e.data?.type==='myroom:study-boundary'&&e.data.study===S[cur].study&&[1,-1].includes(e.data.dir))keyboardSlide(e.data.dir);
 return;
 }
 if(e.source!==$('live').contentWindow||!e.data||typeof e.data!=='object')return;
 const d=e.data;if(d.type==='myroom:scan-busy'){if(d.run===String(liveRun)&&cur>=0&&S[cur].live){scanBusy=d.busy===true;updateAttempts();}return;}if(d.myroom==='count'){
   if(d.run!==String(liveRun)||!Number.isSafeInteger(d.n)||d.n<0)return;
   archiveCount=d.n;updateRecordControls();return;
 }
 if(d.type==='myroom:progress'){
   if(d.run!==String(liveRun))return;
   checkpointPhase=d.sample?1:0;
   if(d.step===7){const initial=!roomReady;roomReady=true;pendingPhase=0;$('loadMsg').hidden=true;updateAttempts();if(cur>=0&&S[cur].live&&(initial||liveEntryCue!==null)){const target=liveEntryCue??0;liveEntryCue=null;jumpWalk(target)}return;}
   if(d.step===8){walkError=true;pendingPhase=0;roomReady=true;$('loadMsg').hidden=true;updateAttempts();return;}
   if(d.step===0){complete.clear();collected=false;resultSummary=null}
   else if(d.step===6){collected=true}
   else if([1,2,3,4].includes(d.step)){complete.add(d.step)}
   else if(d.step===5&&complete.has(4)){
     const q=d.result;
     if(q&&['total','copied','deleted','retained'].every(k=>Number.isSafeInteger(q[k])&&q[k]>=0)&&q.copied<=q.total&&q.deleted+q.retained===q.total){resultSummary=q;complete.add(5)}
   }
   updateAttempts();
 }else if(d.type==='myroom:walkcue'){
   if(d.run!==String(liveRun)||pendingPhase||cur<0||!S[cur].live)return;
   const i=WALK_STEPS.findIndex(q=>q.key===d.cue);
   if(i>=0){walkStep=i;walkError=false;updateAttempts();}
 }else if(d.type==='myroom:key'&&d.run===String(liveRun)&&cur>=0&&S[cur].live&&['ArrowLeft','ArrowRight'].includes(d.key)){keyStep(d.key==='ArrowRight'?1:-1)}
});
function showEnd(){
 stopDemoScan();
 if(endOpen)return;
 closeMenu();hideWindows();endOpen=true;cur=S.length-1;seen=Math.max(seen,cur);
 stageState('end');$('stage').classList.remove('live-mode');$('notes').hidden=true;
 task(cur,'Presentation complete');pauseEndTimer();$('endSystem').hidden=false;
 try{history.replaceState(null,'','#end')}catch(e){}
 $('endYes').focus({preventScroll:true});
}
function previousFromEnd(){if(!endOpen)return;show(S.length-1)}
$('endYes').onclick=()=>{desktop(true);start()};
$('endNo').onclick=()=>desktop(true);
$('endPrevious').onclick=previousFromEnd;
$('endClose').onclick=previousFromEnd;
function next(){if(endOpen)return;if(cur<0)start();else if(cur===0)present();else if(cur===S.length-1)showEnd();else show(cur+1)}
function prev(){if(endOpen){previousFromEnd();return}if(cur<=0)desktop(true);else show(cur-1)}
$('bPrev').onclick=prev;$('bNext').onclick=next;
$('addrPrev').onclick=prev;$('addrNext').onclick=next;
function toggleNotes(){closeMenu();$('notes').hidden=!$('notes').hidden}
async function toggleFullscreen(){closeMenu();if(!document.fullscreenEnabled||typeof document.documentElement.requestFullscreen!=='function')return;try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){}}
function toggleTimer(){closeMenu();tick?resetTimer():startTimer()}
$('desktopBtn').onclick=()=>{const on=$('desktopMenu').hidden;$('desktopMenu').hidden=!on;$('desktopBtn').setAttribute('aria-expanded',String(on))};
$('menuOpen').onclick=()=>{closeMenu();if(cur<0)start();else title()};
$('menuDesktop').onclick=()=>desktop(true);
// Presentation-only continuous keyboard navigation.
function keyboardSlide(dir){
 // Reclaim focus when moving between slides after a click inside an iframe.
 if(!endOpen){document.body.tabIndex=-1;document.body.focus({preventScroll:true});}
 if(endOpen){if(dir<0)show(S.length-1,'last');return;}
 if(opening)return;
 if(cur<0){if(dir>0)start();return;}
 if(cur===0){if(dir>0)present();else desktop(true);return;}
 if(dir>0&&cur===S.length-1){showEnd();return;}
 show(cur+dir,dir>0?'first':'last');
}
function keyStep(dir){
 if(endOpen||cur<0||opening){keyboardSlide(dir);return;}
 const s=S[cur];
 if(s.live){if(!roomReady||pendingPhase||scanBusy)return;const target=walkStep+dir;if(target>=0&&target<WALK_STEPS.length)jumpWalk(target);else keyboardSlide(dir);}
 else if(s.study){if(studReady)$('stud').contentWindow.postMessage({type:'myroom:study-step',study:s.study,dir},'*');}
 else keyboardSlide(dir);
}
function nav(key){if(endOpen){if(['ArrowLeft','PageUp','Escape'].includes(key))previousFromEnd();return}if(['ArrowRight','PageDown',' '].includes(key))next();else if(['ArrowLeft','PageUp'].includes(key)){if(cur>=0)prev()}else if(key==='n'||key==='N')toggleNotes();else if(key==='t'||key==='T')toggleTimer();else if(key==='f'||key==='F')toggleFullscreen();else if(key==='Escape'){$('notes').hidden=true;closeMenu()}}
addEventListener('keydown',e=>{
 if(['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName)||e.target?.isContentEditable)return;
 if(['ArrowLeft','ArrowRight'].includes(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();if(!e.repeat)keyStep(e.key==='ArrowRight'?1:-1);return;}
 if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
 if(e.target instanceof HTMLButtonElement&&(e.key===' '||e.key==='Enter'))return;if(['ArrowRight','ArrowLeft','PageDown','PageUp',' ','n','N','t','T','f','F','Escape'].includes(e.key)){e.preventDefault();nav(e.key)}});
document.querySelectorAll('.cap,.tb').forEach(c=>c.addEventListener('click',()=>{document.activeElement?.blur();window.focus()}));
/* Keep the presentation canvas at 1600 × 900. The desktop skin and taskbar
   use the surplus viewport space without changing window or slide geometry. */
function fit(){
 const wrap=$('wrap'),stage=$('stage');
 const w=wrap.clientWidth,h=wrap.clientHeight;
 const sc=Math.min(w/1600,h/900);
 if(!Number.isFinite(sc)||sc<=0)return;
 const gx=Math.max(0,(w/sc-1600)/2),gy=Math.max(0,(h/sc-900)/2);
 stage.style.setProperty('--desktop-gutter-x',gx+'px');
 stage.style.setProperty('--desktop-gutter-y',gy+'px');
 stage.style.transform='translate(-50%,-50%) scale('+sc+')';
}
addEventListener('resize',fit);fit();
function wallClock(){$('wallClock').textContent=new Intl.DateTimeFormat(undefined,{hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date())}
wallClock();setInterval(wallClock,15000);
const k=S.findIndex(s=>s.id===location.hash.replace('#s',''));if(location.hash==='#end')showEnd();else if(k>=0)show(k);else desktop(false);
