{
const INK='#2e2547',MUTE='#6b5f86',PINK='#b24f86',PINKL='#f0d3e2',BLUE='#5873ad',VIO='#7b55c7',LAV='#efe6f3',LAV2='#e2d5ee',LAV3='#cbb8e0',LAV4='#a98dc6',GREY='#9a93a8',BG='#f7f3ee',B_COL='#4e7d8c';
const $=id=>document.getElementById(id);
const f=n=>Math.round(n*10)/10;
const pts=a=>a.map(p=>f(p[0])+','+f(p[1])).join(' ');
const poly=(a,fill,st=INK,sw=2,x='')=>`<polygon points="${pts(a)}" fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round" ${x}/>`;
const line=(a,b,st=INK,sw=2,x='')=>`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${st}" stroke-width="${sw}" ${x}/>`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const T=(x,y,s,o={})=>`<text x="${f(x)}" y="${f(y)}" font-family="${o.px?'EAS VHS, IBM Plex Mono, monospace':'IBM Plex Mono'}" font-size="${o.sz||16}" font-weight="${o.w||600}" fill="${o.c||INK}" text-anchor="${o.a||'start'}" ${o.ls?`letter-spacing="${o.ls}"`:''} ${o.x||''}>${esc(s)}</text>`;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let instantStudy=false,routeShown=0;
const fastStudy=()=>reduce||instantStudy;

/* ---------- the little room, drawn once, reused everywhere ---------- */
function room(id,C){
  const Q=(u,v,w)=>[100+(u-v)*10,65+(u+v)*5-w*10];
  const box=(u0,u1,v0,v1,h0,h1,top,fl,fr,sw=1.4)=>
    poly([Q(u0,v1,h0),Q(u1,v1,h0),Q(u1,v1,h1),Q(u0,v1,h1)],fl,C.line,sw)+
    poly([Q(u1,v0,h0),Q(u1,v1,h0),Q(u1,v1,h1),Q(u1,v0,h1)],fr,C.line,sw)+
    poly([Q(u0,v0,h1),Q(u1,v0,h1),Q(u1,v1,h1),Q(u0,v1,h1)],top,C.line,sw);
  let g='';
  g+=poly([Q(0,0,0),Q(8,0,0),Q(8,8,0),Q(0,8,0)],C.floor,C.line,1.6);
  for(let i=1;i<8;i++) g+=line(Q(i,0,0),Q(i,8,0),C.grid,.6)+line(Q(0,i,0),Q(8,i,0),C.grid,.6);
  g+=poly([Q(0,0,0),Q(0,8,0),Q(0,8,5.5),Q(0,0,5.5)],C.wl,C.line,1.6);
  g+=poly([Q(0,0,0),Q(8,0,0),Q(8,0,5.5),Q(0,0,5.5)],C.wr,C.line,1.6);
  if(C.full){
    g+=poly([Q(3.6,0,2.3),Q(6.8,0,2.3),Q(6.8,0,4.7),Q(3.6,0,4.7)],C.win,C.line,1.4)+line(Q(5.2,0,2.3),Q(5.2,0,4.7),C.line,1);
    g+=poly([Q(0,3.2,2.8),Q(0,4.7,2.8),Q(0,4.7,4.1),Q(0,3.2,4.1)],C.frame,C.line,1.2);
    g+=poly([Q(3.4,4.2,0),Q(6.4,4.2,0),Q(6.4,7,0),Q(3.4,7,0)],C.rug,C.line,.8);
    g+=box(0,1.2,.8,2.8,0,4,C.shT,C.shL,C.shR);
    for(const w of [1,2,3]) g+=line(Q(1.2,.8,w),Q(1.2,2.8,w),C.line,1);
    g+=box(.3,.9,1.4,2,4,4.5,C.pot,C.pot,C.pot,1)+`<circle cx="${f(Q(.6,1.7,5.3)[0])}" cy="${f(Q(.6,1.7,5.3)[1])}" r="5" fill="${C.leaf}" stroke="${C.line}" stroke-width="1"/>`;
  }
  g+=box(4.6,7.4,0,1.6,0,1.5,C.dT,C.dL,C.dR);
  if(C.full){
    g+=box(5.4,6.6,.2,.45,1.5,2.7,C.mon,C.mon,C.mon,1.1);
    g+=box(5.3,6.3,2.4,3.3,0,.9,C.dT,C.dL,C.dR,1.1)+box(6.1,6.3,2.4,3.3,.9,2,C.dT,C.dL,C.dR,1.1);
    g+=line(Q(3.4,3.4,0),Q(3.4,3.4,2.4),C.line,1.2)+box(3.1,3.7,3.1,3.7,2.4,2.9,C.lamp,C.lamp,C.lamp,1);
  }
  g+=box(0,3.2,4.6,7.6,0,1,C.bT,C.bL,C.bR);
  g+=box(.15,3.05,4.75,7.45,1,1.35,C.mT,C.mL,C.mR,1.1);
  if(C.full) g+=box(.25,1.2,5,7.2,1.35,1.7,'#fff','#f3eef7','#f3eef7',1);
  return `<symbol id="${id}" viewBox="0 0 200 150">${g}</symbol>`;
}
const DEFS=`<defs>
${room('rFull',{full:1,line:INK,grid:'#dccbe3',floor:'#f6edf6',wl:'#f0cfe0',wr:'#d9cdf0',win:'#cfe8f5',frame:'#f6d8e6',rug:'#ddd0f0',shT:'#d9a1c4',shL:'#c584ad',shR:'#b8739f',pot:'#c79a75',leaf:'#7fbf8a',dT:'#f3d9e8',dL:'#e3bdd3',dR:'#d6aac6',mon:'#a9c9e8',lamp:'#f4dc8a',bT:'#f2c4da',bL:'#df9fc0',bR:'#cf8db1',mT:'#fbe6f0',mL:'#efc9dc',mR:'#e6b8cf'})}
${room('rCopy',{full:0,line:'#8c8698',grid:'#e2e0e6',floor:'#f2f1f4',wl:'#e7e5eb',wr:'#dddae3',dT:'#ecebef',dL:'#dedbe4',dR:'#d3d0da',bT:'#ecebef',bL:'#dedbe4',bR:'#d3d0da',mT:'#f6f5f8',mL:'#e6e4ea',mR:'#dcd9e1'})}
${room('rTile',{full:1,line:'#6b5f86',grid:'#e3d9ec',floor:'#f1eaf6',wl:'#e3d6ee',wr:'#d6c8e8',win:'#e8e2f1',frame:'#e3d6ee',rug:'#ddd0ec',shT:'#cdbfe0',shL:'#bcaad5',shR:'#ae9bcb',pot:'#c8bad9',leaf:'#b9a8d2',dT:'#e8def1',dL:'#d6c8e8',dR:'#cbbbe0',mon:'#e1d7ee',lamp:'#e8def1',bT:'#ddd0ec',bL:'#cbbbe0',bR:'#bcaad5',mT:'#f1eaf6',mL:'#e1d7ee',mR:'#d6c8e8'})}
<pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#e9dff1"/><line x1="0" y1="0" x2="0" y2="9" stroke="#a98dc6" stroke-width="2"/></pattern>
<pattern id="sysh" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#ddd0ea"/><line x1="0" y1="0" x2="0" y2="12" stroke="#cdbde0" stroke-width="2"/></pattern>
<pattern id="earth" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="14" stroke="#cfc6d8" stroke-width="1.5"/></pattern>
</defs>`;
const person=(x,y,c=INK,id='',k=1)=>`<g ${id?`id="${id}"`:''} transform="translate(${f(x)},${f(y)})"><g transform="scale(${k})"><ellipse cx="0" cy="0" rx="20" ry="6" fill="#2e254722"/><circle cx="0" cy="-74" r="11" fill="${c}"/><path d="M-11 -60 Q0 -64 11 -60 L12 -28 L-12 -28 Z" fill="${c}"/><path d="M-8 -30 L-9 0 M8 -30 L9 0" stroke="${c}" stroke-width="8" stroke-linecap="round"/><path d="M11 -56 L22 -36" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path d="M-11 -56 L-18 -34" stroke="${c}" stroke-width="6" stroke-linecap="round"/></g></g>`;
const header=(l,r)=>T(64,52,l,{sz:19,w:700,c:'#6a4f93',ls:1.5})+T(1856,52,r,{sz:19,w:700,c:'#6a4f93',ls:1.5,a:'end'})+line([64,70],[1856,70],'#b9a9cc',2);
function walker(el,path,toXY,ms,done,onstep){
  const P=path.map(toXY),L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const tot=L[L.length-1],dur=fastStudy()?0:ms*tot/600;let t0=null;
  const at=d=>{let i=1;while(i<L.length-1&&L[i]<d)i++;const k=(d-L[i-1])/((L[i]-L[i-1])||1);onstep&&onstep([path[i-1][0]+(path[i][0]-path[i-1][0])*k,path[i-1][1]+(path[i][1]-path[i-1][1])*k]);return[P[i-1][0]+(P[i][0]-P[i-1][0])*k,P[i-1][1]+(P[i][1]-P[i-1][1])*k];};
  const step=ts=>{if(t0===null)t0=ts;const k=dur?Math.min(1,(ts-t0)/dur):1;const p=at(k*tot);el.setAttribute('transform',`translate(${f(p[0])},${f(p[1])})`);if(k<1)requestAnimationFrame(step);else done&&done();};
  requestAnimationFrame(step);
}

/* =================== SHEET A · one room, from the sketch =================== */
const S=50,OX=280,OY=614,a1=.966*S,a2=.259*S,b1=.5*S,b2=-.38*S,L=15,W=9,H=5.4;
const P=(x,y,z=0)=>[OX+x*a1+y*b1,OY+x*a2+y*b2-z*S];
const onWall=(x0,y,z1,w,h)=>{const o=P(x0,y,z1);return `matrix(${f(w/200*a1*100)/100},${f(w/200*a2*100)/100},0,${f(S*h/150*100)/100},${f(o[0])},${f(o[1])})`;};
const quad=(x0,x1,y0,y1,z=0)=>[P(x0,y0,z),P(x1,y0,z),P(x1,y1,z),P(x0,y1,z)];
const wallQ=(x0,x1,y,z0,z1)=>[P(x0,y,z0),P(x1,y,z0),P(x1,y,z1),P(x0,y,z1)];
const sideQ=(x,y0,y1,z0,z1)=>[P(x,y0,z0),P(x,y1,z0),P(x,y1,z1),P(x,y0,z1)];
const fpath=(a,st,sw,dash,x='')=>`<polyline points="${pts(a.map(p=>P(p[0],p[1])))}" fill="none" stroke="${st}" stroke-width="${sw}" stroke-dasharray="${dash}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const PATH={door:[[-.9,2],[.3,2]],exit:[[12.9,1.6],[14.2,2.3],[15,2.6],[16.8,2.6]]};
/* route 1: scan → observe the generated room → export view → other records → record → exit */
const R1=[[[.3,2],[1.4,2.4],[2.1,3.4],[2.6,5.2]],[[2.6,5.2],[3.4,6.6],[4.6,7.3],[6.8,7.5]],[[6.8,7.5],[9.6,7.4],[10.7,6.3],[10.6,4.6],[8.8,3.9],[7.2,3.9]],[[7.2,3.9],[10.2,4.4],[12.4,5]],[[12.4,5],[13,3.4],[12.9,1.6]]];
/* route 2: bypass → straight to the record → leave */
const R2=[[[.3,2],[1.8,1.2],[6,.9],[10.5,1.1],[12.9,1.6]]];
const ST=[[2.6,5.2,'1'],[6.8,7.5,'2'],[7.2,3.9,'3'],[12.4,5,'4'],[12.9,1.6,'5']];
/* records map: a dot world map, rooms grouped by city (as in the My Room prototype) */
const WORLD=["....XXXXXXX.......XX..XXXXXXXXXXXX..","..XXXXXXXXXX.....XXXXXXXXXXXXXXXXXX.","...XXXXXXXX.....XXXXXXXXXXXXXXXXXX..","....XXXXXXX.....XXXXXXXXXXXXXXXXX...",".....XXXXX......XXXXXXXXXXXXXXXXX...","......XXX.......XXXXXXXXXXXXXXXX....",".......XX......XXXXXXX..XXXXXXX.....","........X......XXXXXXX...XXX.XX.....",".........XXX....XXXXX.....X...X.....","..........XXXX..XXXXX.......XX......","..........XXXX...XXX.......XXXX.....","...........XXX...XXX.......XXXXX....","...........XX.....X.........XXX.....","...........X...................X...."];
const G=(c,r)=>P(11.5+c*.09,8.65-r*.2);
const CITY=[[30,4,4],[32,4,2],[30,5.2,2],[10.6,3.6,3],[9,3.4,2],[6,4.4,2],[18,2.6,3],[19.4,2.4,1]];
const OLD_UNUSED=[[[0,2],[2,1.4],[6,1.6],[7,3.8],[9.6,1.4],[15,3.4]],[[0,2],[2.2,3.4],[3,6.4],[4.2,4],[7.3,3.9],[10.6,6.2],[9.4,7.4],[10.6,4.6],[9.7,1.3],[15,3.6]],[[0,2],[1.6,2.8],[2.6,5],[4.3,3.6],[7,4],[9.7,1.3],[15,3.2]],[[0,2],[3,1.2],[7.2,3.8],[9.8,1.4],[15,3.8]]];
const MOVE='#ee7d2b';
/* v5 look: grey dotted line drawing, one accent for R-01 and everything made from R-01 */
const K='#1f1d2b',ACC='#8467d3',ACCD='#5b3fb0',ACCL='#e4dcf7',G0='#f4f4f2',G1='#ebebe8',G2='#dcdcd8',G3='#b9b9b4',G4='#8f8f8a',MU='#6d6d6a';
const pl_=(a,fill,st=K,sw=1.5,x='')=>`<polygon points="${pts(a)}" fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round" ${x}/>`;
const ln_=(a,b,st=K,sw=1.5,x='')=>`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${st}" stroke-width="${sw}" ${x}/>`;
const tx=(x,y,s,o={})=>T(x,y,s,{c:K,...o});
const dots=(a,id='dotA')=>pl_(a,`url(#${id})`,'none',0);
/* people: limbs as strokes, outlined (others) or solid accent (R-01) */
const POSE={stand:{a:[[-7,-57,-10,-33],[7,-57,10,-33]],l:[[-4,-34,-5,0],[4,-34,5,0]]},
  walk:{a:[[-7,-57,-13,-36],[7,-57,12,-37]],l:[[-4,-34,-10,0],[4,-34,8,-1]]},
  reach:{a:[[-7,-57,-10,-33],[7,-57,17,-74]],l:[[-4,-34,-5,0],[4,-34,5,0]]},
  hold:{a:[[-7,-57,4,-44],[7,-57,10,-44]],l:[[-4,-34,-5,0],[4,-34,5,0]]},
  walk2:{a:[[-7,-57,-12,-37],[7,-57,13,-36]],l:[[-4,-34,-8,-1],[4,-34,10,0]]},
  scan:{a:[[-7,-57,-19,-42],[7,-57,19,-42]],l:[[-4,-34,-7,0],[4,-34,7,0]]}};
function ghost(x,y,n,ps='stand',k=1.3,badge=true){const p=POSE[ps],seg=(w,c)=>[...p.a.map(q=>[q,5]),...p.l.map(q=>[q,6.5])].map(([q,ww])=>`<line x1="${q[0]}" y1="${q[1]}" x2="${q[2]}" y2="${q[3]}" stroke="${c}" stroke-width="${ww+w}" stroke-linecap="round"/>`).join('')+`<line x1="0" y1="-58" x2="0" y2="-35" stroke="${c}" stroke-width="${15+w}" stroke-linecap="round"/><circle cx="0" cy="-72" r="${8+w/2}" fill="${c}"/>`;
  return `<g transform="translate(${f(x)},${f(y)})"><g transform="scale(${k})"><ellipse cx="0" cy="0" rx="17" ry="5" fill="#00000010"/>${seg(2.6,'#c9c9c5')+seg(0,'#f7f7f5')}</g>${badge?'':'<!--'}<g id="st${n}"><circle cx="26" cy="-104" r="10" fill="#fff" stroke="#b9b9b4" stroke-width="1.6"/><text x="26" y="-100" font-family="IBM Plex Mono" font-size="12" font-weight="700" fill="#8f8f8a" text-anchor="middle">${n}</text></g>${badge?'':'-->'}</g>`;}
function walkerFig(x,y,k=1.3,id='walkerA'){const body=pose=>{const p=POSE[pose];return [...p.a.map(q=>[q,5]),...p.l.map(q=>[q,6.5])].map(([q,ww])=>`<line x1="${q[0]}" y1="${q[1]}" x2="${q[2]}" y2="${q[3]}" stroke="${ACC}" stroke-width="${ww}" stroke-linecap="round"/>`).join('')+`<line x1="0" y1="-58" x2="0" y2="-35" stroke="${ACC}" stroke-width="15" stroke-linecap="round"/><circle cx="0" cy="-72" r="8" fill="${ACC}"/>`;};
  return `<g id="${id}" transform="translate(${f(x)},${f(y)})"><g transform="scale(${k})"><ellipse cx="0" cy="0" rx="17" ry="5" fill="#00000018"/>${['walk','walk2','stand','scan','reach','hold'].map(n=>`<g class="pz" data-p="${n}" style="display:${n==='walk'?'':'none'}">${body(n)}</g>`).join('')}</g></g>`;}
function fig(x,y,pose='stand',solid=false,id='',k=1.3){
  const p=POSE[pose],seg=(w,c)=>[...p.a.map(q=>[q,5]),...p.l.map(q=>[q,6.5])].map(([q,ww])=>`<line x1="${q[0]}" y1="${q[1]}" x2="${q[2]}" y2="${q[3]}" stroke="${c}" stroke-width="${ww+w}" stroke-linecap="round"/>`).join('')+`<line x1="0" y1="-58" x2="0" y2="-35" stroke="${c}" stroke-width="${15+w}" stroke-linecap="round"/><circle cx="0" cy="-72" r="${8+w/2}" fill="${c}"/>`;
  const body=solid?seg(0,ACC):seg(3,K)+seg(0,'#fff');
  return `<g ${id?`id="${id}"`:''} transform="translate(${f(x)},${f(y)})"><g transform="scale(${k})"><ellipse cx="0" cy="0" rx="17" ry="5" fill="#00000018"/>${body}</g></g>`;}
/* the generated room, tinted in the accent */
function roomR(){
  const Q=(u,v,w)=>[100+(u-v)*10,65+(u+v)*5-w*10];
  const box=(u0,u1,v0,v1,h0,h1,t,l,r)=>pl_([Q(u0,v1,h0),Q(u1,v1,h0),Q(u1,v1,h1),Q(u0,v1,h1)],l,K,1.2)+pl_([Q(u1,v0,h0),Q(u1,v1,h0),Q(u1,v1,h1),Q(u1,v0,h1)],r,K,1.2)+pl_([Q(u0,v0,h1),Q(u1,v0,h1),Q(u1,v1,h1),Q(u0,v1,h1)],t,K,1.2);
  let g=pl_([Q(0,0,0),Q(8,0,0),Q(8,8,0),Q(0,8,0)],'#f1ecfb',K,1.4)+pl_([Q(0,0,0),Q(0,8,0),Q(0,8,5.5),Q(0,0,5.5)],'#b3a0ea',K,1.4)+pl_([Q(0,0,0),Q(8,0,0),Q(8,0,5.5),Q(0,0,5.5)],'#8467d3',K,1.4);
  g+=pl_([Q(3.6,0,2.3),Q(6.8,0,2.3),Q(6.8,0,4.7),Q(3.6,0,4.7)],'#fff',K,1.2)+pl_([Q(0,3.2,2.8),Q(0,4.7,2.8),Q(0,4.7,4.1),Q(0,3.2,4.1)],'#fff',K,1.1);
  g+=box(0,1.2,.8,2.8,0,4,'#fff','#f1ecfb','#dcd2f5')+box(4.6,7.4,0,1.6,0,1.5,'#fff','#f1ecfb','#dcd2f5')+box(5.4,6.6,.2,.45,1.5,2.7,'#fff','#fff','#fff')+box(5.3,6.3,2.4,3.3,0,.9,'#fff','#f1ecfb','#dcd2f5')+box(0,3.2,4.6,7.6,0,1,'#fff','#f1ecfb','#dcd2f5')+box(.15,3.05,4.75,7.45,1,1.35,'#fff','#fff','#f1ecfb');
  return `<symbol id="rRed" viewBox="0 0 200 150">${g}</symbol>`;}
const DEFS5=`<defs>${roomR()}
<pattern id="dotA" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1.6" cy="1.6" r=".95" fill="#a3a39e"/></pattern>
<pattern id="dotB" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1.2" cy="1.2" r=".9" fill="#8f8f8a"/></pattern>
<pattern id="dotR" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.4" cy="1.4" r="1" fill="#5b3fb0"/></pattern>
<pattern id="cutA" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#9e9e99"/><line x1="0" y1="0" x2="0" y2="6" stroke="#7d7d78" stroke-width="1.4"/></pattern></defs>`;

const DY=20;
function drawA(){
  let g=DEFS+DEFS5+tx(64,52,'PROPOSED / SPATIAL STUDY',{sz:19,w:700,ls:1.5})+tx(1856,52,'SPATIAL EXPERIMENT',{sz:19,w:700,ls:1.5,a:'end'})+ln_([64,70],[1856,70],G3,2)+`<g id="room" transform="translate(0,${DY})">`;
  // outside ground
  g+=pl_(quad(15,18.6,-.9,W),'#e9e8ec','none',0);
  // floor: grey with screentone
  g+=pl_(quad(0,L,0,W),G1,K,1.8)+dots(quad(0,L,0,W));
  g+=pl_(quad(4.4,11.4,5.7,W),G2,'none',0)+dots(quad(4.4,11.4,5.7,W),'dotB')+pl_(quad(4.4,11.4,5.7,W),'none',G4,2,'stroke-dasharray="9 7"');
  // back wall
  g+=pl_(wallQ(0,L,W,0,H),G0,K,1.8);
  // projection: the room the system generates from R-01
  g+=pl_(wallQ(4.85,8.75,W,.8,4.6),'#fff',K,2.5)+pl_(wallQ(4.85,8.75,W,4.25,4.6),ACC,K,1.5);
  g+=`<g transform="${onWall(5.1,W,3.82,3.4,2.5)}"><use href="#rRed" width="200" height="150"/></g>`;
  // records cluster: name cards
  const cw=.64,ch=.66;
  for(let r=0;r<5;r++)for(let c=0;c<4;c++){const x0=11.75+c*.76,z1=4.55-r*.78,me=r===2&&c===1;
    if(me){g+=`<g id="cardSlot">${pl_(wallQ(x0,x0+cw,W,z1-ch,z1),'#fff',G4,1.5,'stroke-dasharray="4 4"')}</g><g id="cardMe" opacity="0">${pl_(wallQ(x0,x0+cw,W,z1-ch,z1),ACC,K,1.5)}${ln_(P(x0+.1,W,z1-.16),P(x0+.5,W,z1-.16),'#fff',3)}${ln_(P(x0+.1,W,z1-.34),P(x0+.42,W,z1-.34),'#fff',1.5)}${ln_(P(x0+.1,W,z1-.46),P(x0+.3,W,z1-.46),'#fff',1.5)}</g>`;continue;}
    g+=pl_(wallQ(x0,x0+cw,W,z1-ch,z1),'#fff',K,1.2)+ln_(P(x0+.1,W,z1-.16),P(x0+.5,W,z1-.16),K,2.2)+ln_(P(x0+.1,W,z1-.34),P(x0+.1+.12*((r*4+c)%3+1),W,z1-.34),G3,1.5)+ln_(P(x0+.1,W,z1-.46),P(x0+.1+.1*((r+c*2)%4+1),W,z1-.46),G3,1.5);}
  // visitor starts outside, behind the left wall
  g+=walkerFig(...P(-.9,2));
  // left wall with an open doorway: entering is consenting
  {const o=sideQ(0,0,W,0,H),d=sideQ(0,1,3,0,3.2);g+=`<path d="M${pts(o).replace(/ /g,' L')} Z M${pts(d).replace(/ /g,' L')} Z" fill="${G1}" fill-rule="evenodd" stroke="${K}" stroke-width="1.8"/>`+`<path d="M${pts(o).replace(/ /g,' L')} Z M${pts(d).replace(/ /g,' L')} Z" fill="url(#dotA)" fill-rule="evenodd" opacity=".55"/>`+pl_(d,'none',ACC,3.5)+ln_(P(0,1),P(0,3),ACC,6);}
  // records map: the rooms, placed by location
  g+=pl_(quad(11.3,14.75,5.75,8.85),'#fff',K,1.6);
  WORLD.forEach((row,r)=>[...row].forEach((ch,c)=>{if(ch!=='X')return;const p=G(c,r);g+=`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="1.9" fill="${G3}"/>`;}));
  CITY.forEach(([c,r,n])=>{for(let i=0;i<n;i++){const p=G(c+(i%2)*.55,r+Math.floor(i/2)*.55);g+=pl_([[p[0]-3,p[1]-1.5],[p[0],p[1]-3],[p[0]+3,p[1]-1.5],[p[0],p[1]]],G4,K,.8);}});
  // scan zone: where R-01 is captured
  g+=`<g id="zone" opacity=".35">`+pl_(quad(1,4.2,3,7.8),ACC,ACCD,1.5)+dots(quad(1,4.2,3,7.8),'dotR')+`</g>`;
  const ln=P(2.6,5.55,4.6);
  g+=pl_([ln,P(1,3),P(4.2,3),P(4.2,7.8)],ACC,'none',0,'opacity=".12" id="cone"');
  const cam=(x0,x1,y0,y1,z0,z1,t,fr,sd)=>pl_(wallQ(x0,x1,y0,z0,z1),fr,K,1.6)+pl_(sideQ(x1,y0,y1,z0,z1),sd,K,1.6)+pl_(quad(x0,x1,y0,y1,z1),t,K,1.6);
  g+=pl_(quad(2.25,2.95,6.2,6.9,H),G2,K,1.3)+ln_(P(2.6,6.55,H),P(2.6,6.55,4.85),K,3);
  g+=cam(2.28,2.92,5.75,7,4.35,4.85,'#fff',G1,G2)+cam(2.2,3,5.55,5.75,4.28,4.92,G1,G2,G3);
  g+=`<circle cx="${f(ln[0])}" cy="${f(ln[1])}" r="10" fill="${K}"/><circle cx="${f(ln[0])}" cy="${f(ln[1])}" r="4.5" fill="#fff"/><circle cx="${f(P(2.9,5.55,4.82)[0]-6)}" cy="${f(P(2.9,5.55,4.82)[1]+3)}" r="2.6" fill="${ACC}"/>`;
  // other visitors (outline) — staged
  g+=ghost(...P(2.6,5.2),'1','scan')+ghost(...P(6.8,7.5),'2','stand');
  // routes: grey until taken; the taken route turns accent
  const fp=(a,id,dash)=>`<polyline id="${id}" points="${pts(a.map(p=>P(p[0],p[1])))}" fill="none" stroke="${G3}" stroke-width="3.5" stroke-dasharray="${dash}" stroke-linecap="round" stroke-linejoin="round"/>`;
  g+=fp([...PATH.door,...R2.flat(),...PATH.exit],'pR2','2 8')+fp([...PATH.door,...R1.flat(),...PATH.exit],'pR1','10 8');
  // partition (fades on the system side) + hidden edge of the projection behind it
  g+='<g id="partG">'+pl_(wallQ(4.4,10,5.4,0,2.9),G1,K,1.8)+dots(wallQ(4.4,10,5.4,0,2.9))+pl_([P(4.4,5.4,2.9),P(10,5.4,2.9),P(10,5.7,2.9),P(4.4,5.7,2.9)],'url(#cutA)',K,1.4)+pl_(sideQ(10,5.4,5.7,0,2.9),G2,K,1.4);
  g+=pl_(wallQ(5,8.6,5.4,.55,2.6),'#fff',K,2.2)+`<g transform="${onWall(5.55,5.4,2.52,2.5,1.85)}"><use href="#rCopy" width="200" height="150"/></g></g>`;
  g+=ghost(...P(7.2,3.9),'3','reach')+ghost(...P(12.4,5),'4','reach');
  g+=ln_(P(10.1,5.55),P(11.4,5.55),G4,3,'stroke-dasharray="4 5" id="gate"');
  g+=ghost(...P(12.9,1.6),'5','hold');
  // record printer by the exit
  const px=13.6,py=.2;
  g+=pl_(wallQ(px,px+.8,py,0,1.4),G2,K,1.6)+dots(wallQ(px,px+.8,py,0,1.4),'dotB')+pl_(sideQ(px+.8,py,py+.8,0,1.4),G3,K,1.6)+pl_(quad(px,px+.8,py,py+.8,1.4),G1,K,1.6);
  g+=pl_([P(px+.2,py+.3,1.4),P(px+.6,py+.3,1.4),P(px+.6,py+.3,2.1),P(px+.2,py+.3,2.1)],'#fff',K,1.3,'id="slip"');
  // right wall: white, translucent, dashed; exit outlined in the accent
  {const o=sideQ(L,0,W,0,H),d=sideQ(L,1.1,4.3,0,3.4);g+=`<path d="M${pts(o).replace(/ /g,' L')} Z M${pts(d).replace(/ /g,' L')} Z" fill="#fff" fill-opacity=".45" fill-rule="evenodd" stroke="${K}" stroke-width="1.6" stroke-dasharray="8 6"/>`+pl_(d,'none',ACC,3.5,'stroke-dasharray="10 7"');}
  // an earlier visitor, outside, holding a slip
  // labels
  // boxed callouts: chip + category + one line, dotted leader to a ring on the element
  const CALL=[
    ['CAMERA','Scanning the visitor',40,150,215,'r',P(2.6,5.55,4.6)],
    ['DOOR','Entering is consenting',40,330,215,'r',P(0,2,2.2)],
    ['SCAN ZONE','Records whoever passes',40,500,215,'r',P(2.4,5.6)],
    ['SYSTEM GENERATES','Room generated from collected data',470,84,320,'b',P(6.8,W,4.6)],
    ['RECORDS CLUSTER','One name card per visitor',820,84,270,'b',P(12.9,W,4.6)],
    ['RECORDS MAP','Rooms placed by location',1120,84,230,'b',P(14,8.1)],
    ['EXPORTABLE VIEW','Parts the visitor may take',40,905,250,'t',P(6.6,5.4,1.1),61],
    ['SYSTEM SIDE','Where the generated room is seen',500,905,300,'t',P(8.6,7.9),138],
    ['RECORD','Printed at the exit',950,905,220,'t',P(14,.5,1.8),110],
    ['EXIT','The room stays inside',1198,905,205,'t',P(L,2.7,1.7),100]];
  let leads='',boxes='';
  CALL.forEach(([cat,t,x,y,w,side,p,ax])=>{const h=60,at=side==='r'?[x+w,y+h/2]:side==='l'?[x,y+h/2]:side==='b'?[x+w/2,y+h]:[x+(ax??w/2),y];
    leads+=`<line x1="${f(at[0])}" y1="${f(at[1])}" x2="${f(p[0])}" y2="${f(p[1])}" stroke="${ACC}" stroke-width="2.2" stroke-dasharray="1.5 5" stroke-linecap="round"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="10" fill="#fff" fill-opacity=".7" stroke="${ACC}" stroke-width="2.5"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="3.5" fill="${ACCD}"/>`;
    boxes+=`<rect x="${x+5}" y="${y+5}" width="${w}" height="${h}" rx="8" fill="${ACCL}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#fff" stroke="${K}" stroke-width="2"/><rect x="${x+14}" y="${y+13}" width="11" height="11" rx="2.5" fill="${ACC}"/>`+tx(x+33,y+23,cat,{sz:12,c:ACCD,w:700,ls:1.6})+tx(x+14,y+45,t,{sz:13.5,w:600});});
  g+=leads+boxes;
  // zone captions, set along the division line
  const CAP=[[0,4.4,'01','ENTRY','Is entering agreeing?','Checkbox → a door'],
             [4.4,10.6,'02','ACCESS','Who sees what is generated?','“Download” → a partition view'],
             [10.6,L,'03','DEPARTURE','What leaves with the visitor?','“Delete account” → a slip']];
  CAP.forEach(([x0,x1,n,name,q,l1])=>{const a=P(x0,0),b=P(x1,0),o=[a[0]+10,a[1]+40];
    g+=ln_([a[0]+4,a[1]+14],[b[0]-4,b[1]+14],K,1.3)+ln_([a[0]+4,a[1]+6],[a[0]+4,a[1]+22],K,1.3)+ln_([b[0]-4,b[1]+6],[b[0]-4,b[1]+22],K,1.3);
    g+=`<g transform="translate(${f(o[0])},${f(o[1])}) rotate(15)"><rect x="0" y="-15" width="26" height="19" rx="3" fill="${K}"/>`+tx(13,0,n,{sz:13,c:'#fff',a:'middle',w:700})+tx(34,1,name,{px:1,sz:21,w:700})+tx(0,22,q,{sz:12.5,c:ACCD,w:700})+tx(0,39,l1,{sz:12,w:500})+`</g>`;});
  g+='</g>'+`<g id="panel"></g>`;
  // right column: title + key
  g+=tx(1452,640,'What changes',{px:1,sz:40,w:700})+tx(1452,683,'when terms become',{px:1,sz:40,w:700})+tx(1452,726,'a room?',{px:1,sz:40,w:700});
  $('svgA').innerHTML=g;
}
const RECS={door:['Entry 14:02 · consented','MEASURED'],dwell:['41 s in the scan zone','MEASURED'],path:['Path through the zone','MEASURED'],pace:['“Hesitant”','INFERRED'],aft:['“Afternoon visitor”','INFERRED'],win:['40 s at the exportable view','MEASURED'],sys:['Viewed the generated room','MEASURED'],others:['Viewed other records','MEASURED'],stay:['6 min in the space','MEASURED']};
let A={recs:[],sys:false,left:false,busy:false};
function panel(){
  const x=1452,y=104,w=404,rows=A.recs.length,h=178+Math.max(rows,1)*30,R=A.left;
  let g='';
  if(R) g+=`<path d="M${x} ${y} H${x+w} V${y+h} ${Array.from({length:16},(_,i)=>`L${f(x+w-(i+.5)*w/16)} ${y+h+(i%2?0:12)}`).join(' ')} L${x} ${y+h} Z" fill="#fff" stroke="${K}" stroke-width="1.8"/>`;
  else g+=pl_([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],'#fff',K,1.8);
  g+=pl_([[x,y],[x+w,y],[x+w,y+42],[x,y+42]],A.sys?G4:R?ACC:K,K,1.8);
  g+=tx(x+16,y+28,'VISITOR RECORD',{sz:15,c:'#fff',w:700,ls:.5});
  g+=tx(x+w-124,y+72,R?'issued':'exportable',{sz:12,c:R?ACCD:MU,a:'middle',w:R?700:500})+tx(x+w-36,y+72,'retained',{sz:12,c:MU,a:'middle',w:500});
  if(!rows) g+=tx(x+16,y+116,'No record yet.',{sz:14,c:MU,w:500});
  A.recs.forEach((k,i)=>{const r=RECS[k],yy=y+100+i*30,inf=r[1]==='INFERRED';
    g+=ln_([x+12,yy+9],[x+w-12,yy+9],G2,1)+tx(x+16,yy,r[0],{sz:14,w:inf?700:500,c:inf?ACC:K});
    g+=tx(x+w-124,yy,inf?(A.sys?'viewed':'—'):'✓',{sz:inf&&A.sys?12:15,c:inf?(A.sys?MU:G3):K,a:'middle',w:700})+tx(x+w-36,yy,'✓',{sz:15,a:'middle',w:700});});
  const ex=A.recs.filter(k=>RECS[k][1]!=='INFERRED').length,yy=y+h-62;
  g+=ln_([x,yy-8],[x+w,yy-8],K,1.4,R?'stroke-dasharray="3 4"':'');
  g+=tx(x+16,yy+18,R?`Issued to the visitor: ${ex} records`:`Generated: ${rows} · exportable: ${ex}`,{sz:15,w:700});
  g+=tx(x+16,yy+40,R?`Retained by the platform: all ${rows}`:'Inferences are not exportable.',{sz:13,c:R?ACC:MU,w:R?700:500});
  $('panel').innerHTML=g;
}
const add=(...k)=>{if(fastStudy()){A.recs.push(...k);panel();return;}k.forEach((x,i)=>setTimeout(()=>{A.recs.push(x);panel();},fastStudy()?0:i*380));};
const wA=()=>$('walkerA');
function mapPt(p){const w=wA();if(p[0]>.25&&w&&w.nextSibling){$('room').appendChild(w);}}
function resetA(){if(A.busy)return;routeShown=0;A={recs:[],sys:false,left:false,busy:false};drawA();panel();$('aIn').disabled=$('aBy').disabled=false;}
const pose=n=>wA().querySelectorAll('.pz').forEach(e=>e.style.display=e.dataset.p===n?'':'none');
const wait=ms=>new Promise(r=>setTimeout(r,fastStudy()?0:ms));
const walkP=(path,end='stand')=>new Promise(r=>{let k=0;pose('walk');const t=fastStudy()?0:setInterval(()=>pose(++k%2?'walk2':'walk'),210);walker(wA(),path,p=>P(p[0],p[1]),1000,()=>{clearInterval(t);pose(end);r();},mapPt);});
const reach=n=>{const e=$('st'+n);if(!e)return;e.querySelector('circle').setAttribute('fill',ACC);e.querySelector('circle').setAttribute('stroke',ACC);e.querySelector('text').setAttribute('fill','#fff');};
const enter=()=>{$('cardSlot').setAttribute('opacity','0');$('cardMe').setAttribute('opacity','1');};
async function route(n){if(A.busy)return;routeShown=n;A.busy=true;$('aIn').disabled=$('aBy').disabled=true;
  $(n===1?'pR2':'pR1').setAttribute('opacity','.25');$(n===1?'pR1':'pR2').setAttribute('stroke',MOVE);$(n===1?'pR1':'pR2').setAttribute('stroke-width','4');
  await walkP(PATH.door);add('door');enter();
  if(n===1){
    await walkP(R1[0],'scan');reach(1);$('zone').setAttribute('opacity','1');$('cone').setAttribute('opacity','.22');add('dwell','path','pace','aft');await wait(1700);
    $('partG').setAttribute('opacity','.28');await walkP(R1[1]);reach(2);A.sys=true;add('sys');await wait(1600);A.sys=false;panel();
    await walkP(R1[2],'reach');$('partG').setAttribute('opacity','1');reach(3);add('win');await wait(1000);
    await walkP(R1[3],'reach');reach(4);add('others');await wait(1000);
    await walkP(R1[4],'hold');
  } else { add('aft'); await walkP(R2[0],'hold'); }
  reach(5);add('stay');await wait(700);A.left=true;panel();$('slip').setAttribute('fill',ACC);
  await walkP(PATH.exit,'walk');A.busy=false;}
$('aIn').onclick=()=>route(1);
$('aBy').onclick=()=>route(2);
$('aR').onclick=resetA;

/* =================== SHEET B · section, in the sheet-1 language =================== */
const GL=670,TH=1110,XS=1180,BX0=64,BXE=1395;
function drawB(){
  let g=DEFS+DEFS5+tx(64,52,'PROPOSED / SPATIAL STUDY',{sz:19,w:700,ls:1.5})+tx(1856,52,'DEPARTURE AND CUSTODY',{sz:19,w:700,ls:1.5,a:'end'})+ln_([64,70],[1856,70],G3,2);
  g+='<g transform="translate(0,62)">';
  // outside ground: solid light grey, no outline
  g+=pl_([[TH,GL],[1420,GL],[1420,GL+30],[TH,GL+30]],'#e9e8ec','none',0);
  // interior elevation: back wall with screentone
  g+=pl_([[64,220],[1080,220],[1080,GL],[64,GL]],G0,'none',0)+dots([[64,220],[1080,220],[1080,GL],[64,GL]]);
  // cut slabs and wall (grey poché)
  g+=pl_([[64,190],[TH,190],[TH,220],[64,220]],'url(#cutA)','none',0)+pl_([[64,GL],[TH,GL],[TH,GL+30],[64,GL+30]],'url(#cutA)','none',0)+`<path d="M64 190 H${TH} V300 H1080 V220 H64 M64 ${GL} H${TH} V${GL+30} H64" fill="none" stroke="${K}" stroke-width="1.8"/>`;
  // projection: room generated from collected data
  g+=pl_([[190,290],[500,290],[500,530],[190,530]],'#fff',K,2.5)+pl_([[190,290],[500,290],[500,312],[190,312]],ACC,K,1.5)+`<use href="#rRed" x="215" y="322" width="260" height="195"/>`;
  // records cluster: name cards; R-01's card in the accent
  for(let r=0;r<5;r++)for(let c=0;c<4;c++){const x=560+c*66,y=300+r*56,me=r===2&&c===1;
    g+=me?`<g id="cardB">${pl_([[x,y],[x+56,y],[x+56,y+46],[x,y+46]],ACC,K,1.5)}${ln_([x+8,y+12],[x+40,y+12],'#fff',3)}${ln_([x+8,y+24],[x+34,y+24],'#fff',1.6)}${ln_([x+8,y+33],[x+26,y+33],'#fff',1.6)}</g>`
      :pl_([[x,y],[x+56,y],[x+56,y+46],[x,y+46]],'#fff',K,1.2,'class="cardB"')+ln_([x+8,y+12],[x+40,y+12],K,2.2)+ln_([x+8,y+24],[x+8+8*((r*4+c)%3+2),y+24],G3,1.6)+ln_([x+8,y+33],[x+8+6*((r+c*2)%4+2),y+33],G3,1.6);}
  // record printer by the exit
  g+=pl_([[900,580],[960,580],[960,GL],[900,GL]],G2,K,1.6)+dots([[900,580],[960,580],[960,GL],[900,GL]],'dotB')+pl_([[892,570],[968,570],[968,582],[892,582]],G1,K,1.6);
  g+=pl_([[915,538],[945,538],[945,570],[915,570]],'#fff',K,1.4,'id="slipB"');
  // threshold wall: white, translucent, dashed; exit outlined in the accent
  g+=pl_([[1080,220],[TH,220],[TH,300],[1080,300]],'url(#cutA)','none',0);
  // threshold line, through the timelines
  // stations: faint figures; the visitor in the accent
  g+=ghost(1000,GL,'b1','hold',2.3,false)+ghost(1300,GL,'b2','hold',2.3,false);
  g+=walkerFig(1000,GL,2.3,'walkerB');
  g+='</g>'+ln_([TH,234],[TH,990],ACC,4,'stroke-dasharray="12 8"');
  // boxed callouts
  const CALL=[['SYSTEM GENERATES','Room generated from collected data',120,104,330,[345,301]],
    ['RECORDS CLUSTER','The visitor’s name card, held by the platform',480,104,400,[654,435]],
    ['RECORD','Printed at the exit',910,104,210,[930,554]],
    ['THRESHOLD','Where the visit ends',1150,104,250,[TH,380]],
    ['VISITOR','Inside the room',1170,330,240,[1018,540]]];
  let leads='',boxes='';
  CALL.forEach(([cat,t,x,y,w,p0],i)=>{const p=[p0[0],p0[1]+62],h=60,at=[Math.min(Math.max(p[0],x+30),x+w-30),y+h];
    leads+=`<line ${i===4?'id="visitorLeadB"':''} x1="${f(at[0])}" y1="${f(at[1])}" x2="${f(p[0])}" y2="${f(p[1])}" stroke="${ACC}" stroke-width="2.2" stroke-dasharray="1.5 5" stroke-linecap="round"/><circle ${i===4?'id="visitorRingB"':''} cx="${f(p[0])}" cy="${f(p[1])}" r="10" fill="#fff" fill-opacity=".7" stroke="${ACC}" stroke-width="2.5"/><circle ${i===4?'id="visitorDotB"':''} cx="${f(p[0])}" cy="${f(p[1])}" r="3.5" fill="${ACCD}"/>`;
    boxes+=`<rect x="${x+5}" y="${y+5}" width="${w}" height="${h}" rx="8" fill="${ACCL}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#fff" stroke="${K}" stroke-width="2"/><rect x="${x+14}" y="${y+13}" width="11" height="11" rx="2.5" fill="${ACC}"/>`+tx(x+33,y+23,cat,{sz:12,c:ACCD,w:700,ls:1.6})+tx(x+14,y+45,t,{sz:13.5,w:600,x:`id="callB${i}"`});});
  g+=leads+boxes;
  // timelines: the threshold line is the moment of leaving
  const L1=862,L2=963,lbl=(x,y,b,m)=>tx(x,y,b,{sz:13,w:700,ls:1})+tx(x+b.length*8.6+10,y,m,{sz:13,c:MU,w:500});
  g+=lbl(BX0,L1-14,'THE VISIT','time the visitor spent inside the room');
  g+=ln_([BX0,L1+11],[BXE+20,L1+11],G2,2)+`<rect id="barYou" x="${BX0}" y="${L1}" width="0" height="22" fill="${MOVE}"/>`;
  g+=`<g id="tLeave" opacity="0">`+tx(TH-10,L1+42,'leaves · 14:08',{sz:13,c:K,w:700,a:'end'})+`</g>`;
  g+=lbl(BX0,L2-14,'THE RECORD','kept after the visitor leaves, with no end date');
  g+=`<rect id="barHeldB" x="${BX0}" y="${L2}" width="${BXE-BX0}" height="22" fill="${ACC}"/>`+tx(BX0+10,L2+16,'HELD BY THE PLATFORM',{sz:12,c:'#fff',w:700,ls:1,x:'id="heldLabelB"'});
  g+=`<g id="segB" opacity="0"><rect x="${XS}" y="${L2}" width="${BXE-XS}" height="22" fill="${ACCD}"/>`+tx(XS+10,L2+16,'NEW OWNER',{sz:12,c:'#fff',w:700,ls:1})+`</g>`+pl_([[BXE,L2-6],[BXE+22,L2+11],[BXE,L2+22]],ACC,'none',0,'id="arrB"');
  g+=`<g id="tSale" opacity="0">`+ln_([XS,L2-30],[XS,L2+22],ACCD,2.5)+tx(XS+10,L2-14,'platform changes hands',{sz:13,c:ACCD,w:700})+`</g>`;
  g+=`<g id="evid" opacity="0"><line x1="${XS+10}" y1="832" x2="${XS}" y2="${L2-30}" stroke="${ACC}" stroke-width="2.2" stroke-dasharray="1.5 5" stroke-linecap="round"/><rect x="1123" y="777" width="290" height="60" rx="8" fill="${ACCL}"/><rect x="1118" y="772" width="290" height="60" rx="8" fill="#fff" stroke="${K}" stroke-width="2"/><rect x="1132" y="785" width="11" height="11" rx="2.5" fill="${ACC}"/>`+tx(1151,795,'TERM 9 · IN 11 OF 24 POLICIES',{sz:12,c:ACCD,w:700,ls:.7})+tx(1132,817,'A sale or merger passes data on',{sz:13.5,w:600})+`</g>`;
  g+=`<g id="panelB"></g>`;
  g+=tx(1452,624,'Does leaving a space',{px:1,sz:34,w:700})+tx(1452,661,'end its custody?',{px:1,sz:34,w:700})+tx(1452,696,'Leaving ends the visit, not the record.',{sz:14,w:700})+tx(1452,716,'The record stays, and can change hands',{sz:13.5,c:MU,w:500})+tx(1452,735,'without the visitor.',{sz:13.5,c:MU,w:500});
  const defs=[...g.matchAll(/<defs>[\s\S]*?<\/defs>/g)].flatMap(m=>[...m[0].matchAll(/id="([^"]+)"/g)].map(v=>v[1]));
  for(const id of new Set(defs)){
    g=g.replaceAll('id="'+id+'"','id="B-'+id+'"').replaceAll('href="#'+id+'"','href="#B-'+id+'"').replaceAll('url(#'+id+')','url(#B-'+id+')');
  }
  $('svgB').innerHTML=g;
}
const RB=['door','dwell','path','pace','aft','sys','win','others','stay'];
let B={left:false,sold:false,busy:false};
function panelB(){
  const x=1452,y=104,w=404,rows=RB.length,h=178+rows*28,R=B.left;
  const S_=B.sold,A1=S_?G4:ACC,A2=S_?G4:ACCD,KK=S_?G4:K;
  let g='';
  if(R) g+=`<path d="M${x} ${y} H${x+w} V${y+h} ${Array.from({length:16},(_,i)=>`L${f(x+w-(i+.5)*w/16)} ${y+h+(i%2?0:12)}`).join(' ')} L${x} ${y+h} Z" fill="#fff" stroke="${KK}" stroke-width="1.8"/>`;
  else g+=pl_([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],'#fff',K,1.8);
  g+=pl_([[x,y],[x+w,y],[x+w,y+42],[x,y+42]],R?A1:K,KK,1.8)+tx(x+16,y+28,'VISITOR RECORD',{sz:15,c:'#fff',w:700,ls:.5});
  g+=tx(x+w-124,y+72,R?'issued':'exportable',{sz:12,c:R?A2:MU,a:'middle',w:R?700:500})+tx(x+w-36,y+72,'retained',{sz:12,c:MU,a:'middle',w:500});
  RB.forEach((k,i)=>{const r=RECS[k],yy=y+100+i*28,inf=r[1]==='INFERRED';
    g+=ln_([x+12,yy+9],[x+w-12,yy+9],G2,1)+tx(x+16,yy,r[0],{sz:14,w:inf?700:500,c:inf?A1:KK})+tx(x+w-124,yy,inf?'—':'✓',{sz:15,c:inf?G3:KK,a:'middle',w:700})+tx(x+w-36,yy,'✓',{sz:15,c:KK,a:'middle',w:700});});
  const yy=y+h-62;
  g+=ln_([x,yy-8],[x+w,yy-8],KK,1.4,R?'stroke-dasharray="3 4"':'');
  g+=tx(x+16,yy+18,R?'Issued to the visitor: 7 records':'Generated: 9 · exportable: 7',{sz:15,c:KK,w:700});
  g+=tx(x+16,yy+40,R?'Retained by the platform: all 9':'Inferences are not exportable.',{sz:13,c:R?A1:MU,w:R?700:500});
  if(S_){g=`<g opacity=".5">${g}</g>`;const cx=x+w/2,cy=y+h/2+4;g+=`<g transform="rotate(-5 ${cx} ${cy})"><rect x="${cx-170}" y="${cy-40}" width="340" height="80" rx="5" fill="#fff" stroke="${ACCD}" stroke-width="3.5"/><rect x="${cx-162}" y="${cy-32}" width="324" height="64" rx="3" fill="none" stroke="${ACCD}" stroke-width="1.2"/>`+tx(cx,cy+2,'HOLDER CHANGED',{px:1,sz:30,c:ACCD,a:'middle',w:700})+tx(cx,cy+23,'this record still names the platform',{sz:13,c:ACCD,a:'middle',w:600})+`</g>`;}
  $('panelB').innerHTML=g;
}
const wB=()=>$('walkerB');
const poseB=n=>wB().querySelectorAll('.pz').forEach(e=>e.style.display=e.dataset.p===n?'':'none');
function resetB(){if(B.busy)return;B={left:false,sold:false,busy:false};drawB();panelB();poseB('stand');$('bOut').disabled=false;$('bSell').disabled=true;}
// The staged visit timeline is revealed on departure, not a live elapsed-time clock.
const fillVisitB=p=>$('barYou').setAttribute('width',f((TH-BX0)*Math.max(0,Math.min(1,p))));
function followVisitorB(x){
  const target=x+18,lead=$('visitorLeadB');
  lead.setAttribute('x1',f(Math.min(Math.max(target,1200),1380)));
  lead.setAttribute('x2',f(target));
  $('visitorRingB').setAttribute('cx',f(target));
  $('visitorDotB').setAttribute('cx',f(target));
  const outside=x>=TH;
  $('callB4').textContent=outside?'Leaves with a printed copy':'Inside the room';
  if(outside)$('tLeave').setAttribute('opacity','1');
}
async function leaveB(){
  if(B.busy||B.left)return; B.busy=true;$('bOut').disabled=true;
  $('slipB').setAttribute('fill',ACC);poseB('hold');B.left=true;panelB();
  // Reveal the earlier portion of the staged visit while the receipt is printed.
  if(!fastStudy())await new Promise(resolve=>{
    let t0=null; const step=ts=>{if(t0===null)t0=ts;const p=Math.min(1,(ts-t0)/550);fillVisitB(.6*p);if(p<1)requestAnimationFrame(step);else resolve();};
    requestAnimationFrame(step);
  });else fillVisitB(.6);
  return new Promise(resolve=>{let k=0;const t=fastStudy()?0:setInterval(()=>poseB(++k%2?'walk2':'walk'),210);poseB('walk');
    walker(wB(),[[1000,GL],[1300,GL]],p=>p,2400,()=>{clearInterval(t);poseB('hold');fillVisitB(1);followVisitorB(1300);B.busy=false;$('bSell').disabled=false;resolve();},p=>{
      fillVisitB(.6+.4*Math.min(1,Math.max(0,(p[0]-1000)/(TH-1000))));followVisitorB(p[0]);
    });
  });
}
$('bOut').onclick=leaveB;
$('bSell').onclick=()=>{$('bSell').disabled=true;B.sold=true;panelB();
  $('barYou').setAttribute('fill',G3);$('barHeldB').setAttribute('fill',G3);$('heldLabelB').setAttribute('fill','#494946');
  $('segB').setAttribute('opacity','1');$('evid').setAttribute('opacity','1');$('arrB').setAttribute('fill',ACCD);$('tSale').setAttribute('opacity','1');
  $('callB1').textContent='The visitor’s name card, now the new owner’s';};
$('bR').onclick=resetB;

/* stills for export: ?still=A1 etc. */
resetA();resetB();
 const setStudy=study=>{document.documentElement.dataset.present=study==='custody'?'custody':'input'};
 if(location.hash==='#input'||location.hash==='#custody')setStudy(location.hash.slice(1));
 // Presenter-only keyboard timeline.
 let studyCommandBusy=false;
 const boundary=(study,dir)=>parent.postMessage({type:'myroom:study-boundary',study,dir},'*');
 async function restoreStudy(study,edge){
   if(!edge||studyCommandBusy||A.busy||B.busy)return;
   studyCommandBusy=true;instantStudy=true;
   try{if(study==='input'){resetA();if(edge==='last')await route(2);}else{resetB();if(edge==='last'){await leaveB();$('bSell').click();}}}
   finally{instantStudy=false;studyCommandBusy=false;}
 }
 async function studyStep(study,dir){
   if(studyCommandBusy||A.busy||B.busy||document.documentElement.dataset.present!==study)return;
   studyCommandBusy=true;
   try{
     if(study==='input'){
       if(dir>0){if(routeShown===2)boundary(study,dir);else{const n=routeShown+1;resetA();await route(n);}}
       else if(routeShown===0)boundary(study,dir);
       else {const n=routeShown-1;resetA();if(n){instantStudy=true;await route(n);}}
     }else{
       if(dir>0){if(B.sold)boundary(study,dir);else if(B.left)$('bSell').click();else await leaveB();}
       else if(!B.left)boundary(study,dir);
       else {const sold=B.sold;resetB();if(sold){instantStudy=true;await leaveB();}}
     }
   }finally{instantStudy=false;studyCommandBusy=false;}
 }
 window.addEventListener('message',e=>{
   if(parent===window||e.source!==parent)return;
   const d=e.data;
   if(d?.type==='myroom:study'){setStudy(d.study);restoreStudy(d.study,d.edge);}
   if(d?.type==='myroom:study-step'&&['input','custody'].includes(d.study)&&[1,-1].includes(d.dir))studyStep(d.study,d.dir);
 });
 window.addEventListener('keydown',e=>{
   if(parent===window||!document.documentElement.dataset.present||['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName)||e.target?.isContentEditable)return;
   if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(!e.repeat)parent.postMessage({type:'myroom:key',key:e.key},'*');}
 });
window.__state=async(s)=>{document.body.classList.add('still');const wait=ms=>new Promise(r=>setTimeout(r,ms));
  if(s==='A1'){$('aBy').click();}if(s==='A2'){$('aIn').click();}
  if(s.includes('B')){$('bOut').click();await wait(4500);if(s==='B2'){$('bSell').click();await wait(300);}}};
}
