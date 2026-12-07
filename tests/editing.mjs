// Everyday editing, driven with REAL mouse and keyboard input (CDP Input.*), not
// by calling the app's functions: the colour wheel, colours saving, snapping to
// the grid, copy / cut / paste, and duplicate — from the canvas selection and from
// the layers panel.
//   node editing.mjs            everything
//   node editing.mjs "wheel"    only checks whose name matches
import {launch,newTab,appUrl} from './cdp.mjs';
import {join,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {tmpdir} from 'node:os';
const HERE=dirname(fileURLToPath(import.meta.url));
const APP=appUrl(HERE);
const ONLY=process.argv[2]?new RegExp(process.argv[2],'i'):null;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

let pass=0,fail=0;const fails=[];
const ok=(c,l,n='')=>{console.log(`  ${c?'ok  ':'FAIL'} ${l}${n?'   '+n:''}`);c?pass++:(fail++,fails.push(l+' — '+n));};
const section=(name)=>!ONLY||ONLY.test(name);

const proc=await launch(9560,join(tmpdir(),'hi-tests-editing'));
let t;
// ---- input helpers ----------------------------------------------------------
const MOD={alt:1,ctrl:2,meta:4,shift:8};
const mods=(o={})=>(o.alt?1:0)|(o.ctrl?2:0)|(o.meta?4:0)|(o.shift?8:0);
async function mouse(type,x,y,o={}){
  await t.send('Input.dispatchMouseEvent',{type,x,y,button:o.button||'left',
    buttons:type==='mouseReleased'?0:(o.button==='right'?2:1),clickCount:o.clickCount||1,modifiers:mods(o)});
}
async function hover(x,y,o={}){await t.send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y,button:'none',buttons:0,modifiers:mods(o)});}
async function click(x,y,o={}){await mouse('mousePressed',x,y,o);await mouse('mouseReleased',x,y,o);await sleep(30);}
async function drag(pts,o={}){
  await hover(pts[0][0],pts[0][1],o);
  await mouse('mousePressed',pts[0][0],pts[0][1],o);
  for(let i=1;i<pts.length;i++){
    const [ax,ay]=pts[i-1],[bx,by]=pts[i];
    for(let k=1;k<=6;k++)await t.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:ax+(bx-ax)*k/6,y:ay+(by-ay)*k/6,button:o.button||'left',buttons:o.button==='right'?2:1,modifiers:mods(o)});
  }
  const [lx,ly]=pts[pts.length-1];
  await mouse('mouseReleased',lx,ly,o);await sleep(40);
}
const KEYS={c:67,v:86,x:88,d:68,z:90,a:65,Escape:27,Delete:46};
async function key(k,o={}){
  const vk=KEYS[k]||k.toUpperCase().charCodeAt(0);
  const code=k.length===1?'Key'+k.toUpperCase():k;
  await t.send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:k,code,windowsVirtualKeyCode:vk,modifiers:mods(o)});
  await t.send('Input.dispatchKeyEvent',{type:'keyUp',key:k,code,windowsVirtualKeyCode:vk,modifiers:mods(o)});
  await sleep(60);
}
const ctrl=k=>key(k,{ctrl:true});
const ev=s=>t.evaluate(s);
// Canvas units -> page pixels
async function toPage(x,y){return ev(`(()=>{const r=cv.getBoundingClientRect();const k=r.width/CW;return[r.left+${x}*k,r.top+${y}*k];})()`);}
// Where to click an element — scrolled into view first, the way a person would,
// since the sidebar panels are short and their rows scroll under the next header.
async function rectOf(sel){return ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;
  let r=e.getBoundingClientRect();const cx=r.left+r.width/2,cy=r.top+r.height/2;
  const top=document.elementFromPoint(cx,cy);
  if(!(top&&(top===e||e.contains(top)))){e.scrollIntoView({block:'center',inline:'nearest'});r=e.getBoundingClientRect();}
  return{x:r.left,y:r.top,w:r.width,h:r.height,cx:r.left+r.width/2,cy:r.top+r.height/2};})()`);}
const reset=(extra='')=>ev(`(()=>{__reset();${extra};render();return true;})()`);

try{
  t=await newTab(9560);
  await t.go(APP,1800);
  const setup=`(()=>{const o=document.getElementById('loadOnStartOverlay');if(o){o.classList.remove('on');o.style.display='none';}
    window.__errs=window.__errs||[];addEventListener('error',e=>__errs.push(e.message));
    window.__reset=function(){
      if(typeof closeCustomPicker==='function')closeCustomPicker();
      const m=document.getElementById('layerCtxMenu');if(m)m.style.display='none';
      shapes=[];folders=[];selId=null;selIds=[];uid=1;selImgI=-1;mode='idle';
      undoStack=[];redoStack=[];if(typeof undoLabels!=='undefined'){undoLabels=[];redoLabels=[];}
      if(typeof shapeClipboard!=='undefined')shapeClipboard=null;
      selT('select');zoom=1;panX=0;panY=0;
      snapOn=true;snapGrid=false;showGrid=true;gridSz=50;gridSub=1;showPts=false;gridMagnetBig=true;
      resizeProportionalDefault=false;
      const sg=document.getElementById('oSnapGrid');if(sg)sg.checked=false;
      if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
      window.getSelection().removeAllRanges();
      updateProps();
    };return true;})()`;
  await ev(setup);

  // ============================================================== colour wheel
  if(section('wheel')){
  console.log('\n=== Color wheel ===');
  // A wheel click at a hue, on the ring's middle radius.
  const wheelAt=async(hue)=>{const r=await rectOf('#cpWheelCv');const mid=(72+55)/2,a=(hue-90)*Math.PI/180;
    return[r.x+75+mid*Math.cos(a),r.y+75+mid*Math.sin(a)];};
  const svAt=async(s,v)=>{const r=await rectOf('#cpSVCv');return[r.x+r.w*s/100,r.y+r.h*(1-v/100)];};
  const hsvOf=`(h=>{const[r,g,b]=h2r(h);return rgb2hsv(r,g,b);})`;

  for(const [label,field,start] of [['white fill','pFill','#ffffff'],['dark-grey stroke','pStr','#222222'],['black fill','pFill','#000000']]){
    await reset(`const s=mk('rect',{x:100,y:100,w:120,h:90,fill:'#ffffff',stroke:'#222222',fill:${JSON.stringify(field==='pFill'?start:'#ffffff')},stroke:${JSON.stringify(field==='pStr'?start:'#222222')}});shapes.push(s);selId=s.id;updateProps();`);
    const tr=await rectOf('#'+field);
    await click(tr.cx,tr.cy);
    const open=await ev(`cpState.open`);
    const [wx,wy]=await wheelAt(120);
    await click(wx,wy);
    const r=await ev(`(()=>{const s=shapes[0];const hex=${field==='pFill'?'s.fill':'s.stroke'};const[h,sa,v]=${hsvOf}(hex);
      const c=document.getElementById('cpSVCv').getContext('2d').getImageData(148,2,1,1).data;
      return{hex,h,sa,v,stateHue:cpState.hue,svCorner:[c[0],c[1],c[2]]};})()`);
    ok(open,`wheel (${label}): the picker opens from the Properties swatch`);
    ok(r.sa>0&&Math.abs(r.h-120)<=3,`wheel (${label}): clicking green on the wheel makes it green`,`now ${r.hex} (h ${r.h} s ${r.sa} v ${r.v})`);
    ok(Math.abs(r.stateHue-120)<=1,`wheel (${label}): the wheel keeps the hue you clicked`,`hue ${r.stateHue}`);
    ok(r.svCorner[1]>200&&r.svCorner[0]<60&&r.svCorner[2]<60,`wheel (${label}): the square shows that hue`,`top-right corner rgb(${r.svCorner})`);
  }

  // Hue must survive passing through black and grey in the square.
  await reset(`const s=mk('rect',{x:100,y:100,w:120,h:90,fill:'#3366cc'});shapes.push(s);selId=s.id;updateProps();`);
  {const tr=await rectOf('#pFill');await click(tr.cx,tr.cy);
   const [wx,wy]=await wheelAt(200);await click(wx,wy);
   const a=await svAt(80,80),b=await svAt(80,0),c=await svAt(0,60),d=await svAt(70,70);
   await drag([a,b,c,d]);
   const r=await ev(`(()=>{const[h,s,v]=${hsvOf}(shapes[0].fill);return{h,s,v,hex:shapes[0].fill,stateHue:cpState.hue};})()`);
   ok(Math.abs(r.h-200)<=3&&r.s>40,'wheel: dragging the square through black and grey keeps the hue',`ended ${r.hex} (h ${r.h}), wheel hue ${r.stateHue}`);}
  // Hue must not creep while dragging the square at low saturation.
  {const pts=[];for(let i=0;i<12;i++)pts.push(await svAt(4+i,30+i*3));
   await drag(pts);
   const h=await ev(`cpState.hue`);
   ok(Math.abs(h-200)<0.5,'wheel: the hue does not drift while dragging the square',`hue ${h}`);}
  // A DRAG round the wheel, not just a click: every step must land on the shape.
  await reset(`const s=mk('rect',{x:100,y:100,w:120,h:90,fill:'#ff0000'});shapes.push(s);selId=s.id;updateProps();`);
  {const tr=await rectOf('#pFill');await click(tr.cx,tr.cy);
   const pts=[];for(let h=10;h<=240;h+=23)pts.push(await wheelAt(h));pts.push(await wheelAt(240));
   await drag(pts);
   const r=await ev(`(()=>{const[h]=${hsvOf}(shapes[0].fill);return{h,hex:shapes[0].fill,sel:selId};})()`);
   ok(Math.abs(r.h-240)<=3&&r.sel!=null,'wheel: dragging round the wheel keeps recolouring the shape',JSON.stringify(r));
   const a=await svAt(90,90),b=await svAt(30,40);await drag([a,b]);
   const r2=await ev(`(()=>{const[h,s,v]=${hsvOf}(shapes[0].fill);return{h,s,v,sel:selId};})()`);
   ok(Math.abs(r2.s-30)<=2&&Math.abs(r2.v-40)<=2&&r2.sel!=null,'wheel: dragging in the square recolours the shape too',JSON.stringify(r2));
   await ev(`closeCustomPicker()`);}
  // Using a panel outside the canvas must not drop the selection.
  {const b=await rectOf('#ddGridBtn')||await rectOf('[data-dd="grid"]');
   if(b){await click(b.cx,b.cy);const inner=await ev(`(()=>{const p=document.querySelector('#ddLayer .dd-pop.open, #ddLayer .dd-pop:not([hidden])');if(!p)return null;const e=p.querySelector('input,select,label');const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2];})()`);
     if(inner)await click(inner[0],inner[1]);
     await key('Escape');}
   const code=await rectOf('#codeOut');await click(code.x+20,code.y+10);
   const sel=await ev(`selId`);
   ok(sel!=null,'wheel: clicking the Grid panel or the code panel keeps the shape selected',`selId ${sel}`);}
  // Touch: the browser must not turn a drag on the wheel into a scroll.
  {const ta=await ev(`['cpWheelCv','cpSVCv','cpSpectrumCv','cpHeader'].map(id=>getComputedStyle(document.getElementById(id)).touchAction)`);
   ok(ta.every(v=>v==='none'),'wheel: a finger drag on the wheel, square and header is not taken as a scroll',ta.join(','));}
  await ev(`closeCustomPicker()`);
  }

  // ============================================================== colour saving
  if(section('save')){
  console.log('\n=== Colour saving ===');
  // Type into a picker box for real, the way a person does.
  const typeInto=async(sel,text)=>{const r=await rectOf(sel);await click(r.cx,r.cy,{clickCount:3});
    await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.select&&e.select();return true;})()`);
    await t.send('Input.insertText',{text});await sleep(40);};
  const clickCanvasEmpty=async()=>{const p=await toPage(380,380);await click(p[0],p[1]);};
  await reset(`const a=mk('rect',{x:40,y:40,w:100,h:80}),b=mk('ellipse',{x:200,y:60,w:100,h:80});shapes.push(a,b);selId=a.id;updateProps();`);
  // The bug: type a value, then close the picker by clicking the canvas.
  {const tr=await rectOf('#pFill');await click(tr.cx,tr.cy);
   await typeInto('#cpRN','200');
   await clickCanvasEmpty();}
  let s0=await ev(`({fill:shapes[0].fill,open:cpState.open})`);
  ok(!s0.open&&s0.fill.slice(0,3)==='#c8','save: a value typed in the picker is kept when you close it by clicking the canvas',JSON.stringify(s0));
  await ev(`(()=>{selId=shapes[0].id;selIds=[];updateProps();render();return true;})()`);
  {const tr=await rectOf('#pFill');await click(tr.cx,tr.cy);
   await typeInto('#cpGN','17');
   await key('Escape');}
  s0=await ev(`({fill:shapes[0].fill,open:cpState.open})`);
  ok(!s0.open&&s0.fill.slice(3,5)==='11','save: … and when you close it with Escape',JSON.stringify(s0));
  {const tr=await rectOf('#pFill');await click(tr.cx,tr.cy);
   await typeInto('#cpHexInp','12ab34');}
  s0=await ev(`shapes[0].fill`);
  ok(s0==='#12ab34','save: a full hex code applies as soon as it is typed',s0);
  {const c=await rectOf('#cpClose');await click(c.cx,c.cy);}
  // A stroke through the wheel.
  {const sr=await rectOf('#pStr');await click(sr.cx,sr.cy);
   const r=await rectOf('#cpWheelCv');await click(r.x+75+63*Math.cos(-Math.PI/2),r.y+75+63*Math.sin(-Math.PI/2));
   const c=await rectOf('#cpClose');await click(c.cx,c.cy);}
  s0=await ev(`({fill:shapes[0].fill,stroke:shapes[0].stroke})`);
  ok(s0.stroke!=='#222222','save: a stroke picked on the wheel lands on the shape',s0.stroke);
  // Undo: one step takes back one picker session, and only that one.
  await ctrl('z');
  {const r=await ev(`({fill:shapes[0].fill,stroke:shapes[0].stroke})`);
   ok(r.stroke==='#222222'&&r.fill==='#12ab34','save: Ctrl+Z undoes the last colour change, and only that',JSON.stringify(r));}
  await key('z',{ctrl:true,shift:true});
  const strokeAfter=await ev(`shapes[0].stroke`);
  // Multi-selection: a colour applies to every selected shape — and nothing else.
  await ev(`(()=>{shapes[1].rotation=0.5;setSelSet([shapes[0].id,shapes[1].id]);selId=shapes[0].id;updateProps();render();return true;})()`);
  {const tr=await rectOf('#pFill');await click(tr.cx,tr.cy);
   await typeInto('#cpHexInp','aa22cc');
   const c=await rectOf('#cpClose');await click(c.cx,c.cy);}
  s0=await ev(`({fills:shapes.map(s=>s.fill),rot:shapes[1].rotation,stroke1:shapes[1].stroke})`);
  ok(s0.fills.every(f=>f==='#aa22cc'),'save: with two shapes selected, a fill colour goes on both',s0.fills.join(','));
  ok(s0.rot===0.5&&s0.stroke1==='#222222','save: … without copying the first shape\'s rotation or stroke onto the other',JSON.stringify(s0));
  // Remember a fill for this shape type.
  await ev(`(()=>{selIds=[];selId=shapes[1].id;updateProps();const c=document.getElementById('chkFillThisType');if(c&&!c.checked){c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}));}return true;})()`);
  {const tr=await rectOf('#pFill');await click(tr.cx,tr.cy);await typeInto('#cpHexInp','0055ff');const c=await rectOf('#cpClose');await click(c.cx,c.cy);}
  // Default colour, a swatch — then reload.
  await ev(`(()=>{selId=null;selIds=[];updateProps();render();return true;})()`);
  {const tr=await rectOf('#dFill');await click(tr.cx,tr.cy);
   await typeInto('#cpHexInp','ff7700');
   const add=await rectOf('#cpAddSwatch');await click(add.cx,add.cy);
   const c=await rectOf('#cpClose');await click(c.cx,c.cy);}
  await sleep(900); // autosave debounce
  await t.go(APP,1800);await ev(setup);
  const after=await ev(`({fills:shapes.map(s=>s.fill),stroke:shapes[0]&&shapes[0].stroke,dFill:document.getElementById('dFill').value,sw:swatches.map(s=>s.color)})`);
  ok(after.fills.join(',')==='#aa22cc,#0055ff','save: shape colours survive a reload',after.fills.join(','));
  ok(after.stroke===strokeAfter,'save: the stroke colour survives a reload',after.stroke+' vs '+strokeAfter);
  ok(after.dFill==='#ff7700','save: the toolbar default fill survives a reload',after.dFill);
  ok(after.sw.indexOf('#ff7700')>=0,'save: a saved swatch survives a reload',after.sw.join(','));
  {await reset();const p0=await toPage(60,60),p1=await toPage(160,140);
   await ev(`selT('rect')`);await drag([p0,p1]);
   await ev(`selT('ellipse')`);const q0=await toPage(200,200),q1=await toPage(300,280);await drag([q0,q1]);
   const f=await ev(`shapes.map(s=>s.type+':'+s.fill)`);
   ok(f[0]==='rect:#ff7700','save: the next shape drawn uses the saved default fill',f.join(' '));
   ok(f[1]==='ellipse:#0055ff','save: a fill remembered for one shape type survives a reload',f.join(' '));}
  }

  // ============================================================== grid snapping
  if(section('grid')){
  console.log('\n=== Snapping to the grid ===');
  const on=`snapGrid=true;document.getElementById('oSnapGrid').checked=true;`;
  // Draw a rectangle from roughly-placed corners.
  for(const [label,extra,sz,exp] of [
    ['grid 50','',50,[50,50,200,150]],
    // At 2x the top of the artboard sits under the toolbar; pan it into view.
    ['grid 50, zoom 2','zoom=2;panX=300;panY=300;',50,[50,50,200,150]],
    ['grid 40 with 2 subdivisions','gridSz=40;gridSub=2;',20,[60,60,200,140]],
    ['grid hidden','showGrid=false;',50,[50,50,200,150]],
  ]){
    await reset(on+extra);
    await ev(`selT('rect')`);
    const p0=await toPage(exp[0]+(sz*0.3),exp[1]-(sz*0.3)),p1=await toPage(exp[2]-(sz*0.35),exp[3]+(sz*0.3));
    await drag([p0,p1]);
    const s=await ev(`(()=>{const s=shapes[shapes.length-1];return s?[s.x,s.y,s.x+s.w,s.y+s.h].map(v=>Math.round(v*100)/100):null;})()`);
    ok(s&&s.every((v,i)=>Math.abs(v-exp[i])<0.01),`grid (${label}): a drawn rectangle's corners land on the grid`,`got ${JSON.stringify(s)} want ${JSON.stringify(exp)}`);
  }
  // Move: the dragged shape lands on gridlines.
  await reset(on+`const s=mk('rect',{x:50,y:50,w:100,h:100});shapes.push(s);selId=s.id;`);
  {const a=await toPage(100,100),b=await toPage(137,113);await drag([a,b]);
   const s=await ev(`[shapes[0].x,shapes[0].y]`);
   ok(s[0]%50===0&&s[1]%50===0&&!(s[0]===50&&s[1]===50),'grid: moving a shape steps it from gridline to gridline',`at ${s}`);}
  // Resize: the dragged edge lands on a gridline.
  await reset(on+`const s=mk('rect',{x:50,y:50,w:100,h:100});shapes.push(s);selId=s.id;`);
  {const h=await ev(`resizeHandlePoints(shapes[0])['rs-r']`);const a=await toPage(h[0],h[1]),b=await toPage(h[0]+63,h[1]);
   await drag([a,b]);
   const s=await ev(`[shapes[0].x,shapes[0].x+shapes[0].w]`);
   ok(s[0]===50&&s[1]===200,'grid: resizing pulls the dragged edge onto a gridline',`left ${s[0]} right ${s[1]}`);}
  // Pen: every click lands on the grid.
  await reset(on);
  {await ev(`selT('pen')`);
   for(const [x,y] of [[57,43],[188,62],[163,191]]){const p=await toPage(x,y);await click(p[0],p[1]);}
   await key('Escape');
   const segs=await ev(`(()=>{const s=shapes[shapes.length-1];return s&&s.segs?s.segs.map(p=>[p.x,p.y]):null;})()`);
   ok(segs&&segs.length===3&&segs.every(([x,y])=>x%50===0&&y%50===0),'grid: pen points land on the grid',JSON.stringify(segs));}
  // Off: nothing snaps to the grid.
  await reset(`snapGrid=false;`);
  {await ev(`selT('rect')`);const p0=await toPage(63,37),p1=await toPage(187,163);await drag([p0,p1]);
   const s=await ev(`(()=>{const s=shapes[shapes.length-1];return[s.x,s.y,s.x+s.w,s.y+s.h].map(Math.round);})()`);
   ok(s[0]===63&&s[1]===37,'grid: with Snap to grid off, shapes go exactly where you draw them',JSON.stringify(s));}
  // The master Snap switch turns grid snapping off too.
  await reset(on+`snapOn=false;`);
  {await ev(`selT('rect')`);const p0=await toPage(63,37),p1=await toPage(187,163);await drag([p0,p1]);
   const s=await ev(`(()=>{const s=shapes[shapes.length-1];return[s.x,s.y].map(Math.round);})()`);
   ok(s[0]===63&&s[1]===37,'grid: the master Snap switch turns grid snapping off too',JSON.stringify(s));}
  // Size 400 or more: "4px snap at 400+" decides between the firm snap and the old
  // 4px pull. Below 400 the tick changes nothing.
  for(const [label,extra,from,want] of [
    ['Size 400, tick on: back to the old 4px pull','gridSz=400;gridMagnetBig=true;',[63,37],[63,37,330,350]],
    ['Size 400, tick on: a point within 4px still snaps','gridSz=400;gridMagnetBig=true;',[2,3],[0,0,330,350]],
    ['Size 400, tick off: the firm snap','gridSz=400;gridMagnetBig=false;',[63,37],[0,0,400,400]],
    ['Size 399, tick on: still the firm snap','gridSz=399;gridMagnetBig=true;',[63,37],[0,0,399,399]],
    ['Size 600, tick on: pen points use the 4px pull too','gridSz=600;gridMagnetBig=true;',null,null],
  ]){
    await reset(on+extra);
    if(from){
      await ev(`selT('rect')`);const p0=await toPage(from[0],from[1]),p1=await toPage(330,350);await drag([p0,p1]);
      const s=await ev(`(()=>{const s=shapes[shapes.length-1];return s?[s.x,s.y,s.x+s.w,s.y+s.h].map(v=>Math.round(v)):null;})()`);
      ok(s&&s.every((v,i)=>v===want[i]),`grid (${label})`,`got ${JSON.stringify(s)} want ${JSON.stringify(want)}`);
    }else{
      await ev(`selT('pen')`);
      for(const [x,y] of [[2,2],[150,40],[120,200]]){const p=await toPage(x,y);await click(p[0],p[1]);}
      await key('Escape');
      const segs=await ev(`(()=>{const s=shapes[shapes.length-1];return s&&s.segs?s.segs.map(p=>[Math.round(p.x),Math.round(p.y)]):null;})()`);
      ok(segs&&JSON.stringify(segs)==='[[0,0],[150,40],[120,200]]',`grid (${label})`,JSON.stringify(segs));
    }
  }
  // The tick itself: a real click in the Grid panel, saved with the options.
  await reset(on);
  {const b=await rectOf('#ddGridBtn');await click(b.cx,b.cy);
   const c=await rectOf('#oGridMagnetBig');await click(c.cx,c.cy);
   const r=await ev(`({v:gridMagnetBig,saved:getOptionsFromDOM().gridMagnetBig})`);
   ok(r.v===false&&r.saved===false,'grid: unticking "4px snap at 400+" turns it off, and that is saved',JSON.stringify(r));
   await key('Escape');
   const r2=await ev(`(()=>{applyOptionsToDOM(Object.assign(getOptionsFromDOM(),{gridMagnetBig:true}));return{v:gridMagnetBig,box:document.getElementById('oGridMagnetBig').checked};})()`);
   ok(r2.v&&r2.box,'grid: a saved "4px snap at 400+" comes back ticked',JSON.stringify(r2));
   const r3=await ev(`(()=>{const e=document.getElementById('gridSz');e.value=450;e.dispatchEvent(new Event('change',{bubbles:true}));return[gridSz,getOptionsFromDOM().gridSz];})()`);
   ok(r3[0]===450&&r3[1]===450,'grid: the Size box goes past 200 now, so 400+ can be reached',JSON.stringify(r3));}
  }

  // ============================================================== copy / paste
  if(section('copy|paste|cut')){
  console.log('\n=== Copy and paste ===');
  const two=`const a=mk('rect',{x:40,y:40,w:80,h:60,fill:'#ff0000'}),b=mk('ellipse',{x:200,y:100,w:90,h:70,fill:'#00ff00'});shapes.push(a,b);`;
  await reset(two+`selId=shapes[0].id;`);
  await ctrl('c');await ctrl('v');
  let r=await ev(`({n:shapes.length,sel:selSet(),ids:shapes.map(s=>s.id),last:shapes.map(s=>({t:s.type,x:s.x,y:s.y,f:s.fill}))})`);
  ok(r.n===3,'copy: Ctrl+C then Ctrl+V adds a copy',`${r.n} shapes`);
  const pasted=r.last.find((s,i)=>r.ids[i]===r.sel[0]);
  ok(r.sel.length===1&&pasted&&pasted.t==='rect'&&pasted.f==='#ff0000'&&pasted.x!==40,'copy: the copy is selected, offset, and keeps its look',JSON.stringify(pasted));
  ok(new Set(r.ids).size===r.ids.length,'copy: the copy gets its own id');
  await ctrl('v');
  r=await ev(`(()=>{const s=shapes.find(x=>x.id===selId);return{n:shapes.length,x:s.x,y:s.y};})()`);
  ok(r.n===4&&r.x>pasted.x,'copy: pasting again steps each copy further along',JSON.stringify(r));
  await ctrl('z');
  r=await ev(`shapes.length`);
  ok(r===3,'copy: Ctrl+Z takes back one paste',`${r} shapes`);
  // Several at once.
  await reset(two+`setSelSet([shapes[0].id,shapes[1].id]);selId=shapes[1].id;`);
  await ctrl('c');await ctrl('v');
  r=await ev(`(()=>{const ss=selShapes();return{n:shapes.length,sel:ss.length,dx:ss[1]&&ss[0]?[ (ss.find(s=>s.type==='ellipse').x-ss.find(s=>s.type==='rect').x) ]:null};})()`);
  ok(r.n===4&&r.sel===2&&r.dx&&r.dx[0]===160,'copy: two selected shapes paste as two, still spaced the same, both selected',JSON.stringify(r));
  // Cut.
  await reset(two+`selId=shapes[0].id;`);
  await ctrl('x');
  r=await ev(`shapes.map(s=>s.type)`);
  ok(r.length===1&&r[0]==='ellipse','cut: Ctrl+X removes the selection',r.join(','));
  await ctrl('v');
  r=await ev(`shapes.map(s=>s.type)`);
  ok(r.length===2&&r.indexOf('rect')>=0,'cut: and Ctrl+V puts it back',r.join(','));
  // Every kind of shape moves when pasted.
  await reset(`
    shapes.push(mk('brush',{bsz:6,bpts:[[50,50],[60,55],[70,60]]}));
    shapes.push(mk('pixels',{gs:20,cells:{'3,3':'#ff0000','4,3':'#ff0000'}}));
    shapes.push(mk('path',{closed:true,segs:[{x:100,y:100},{x:150,y:100,cx1:130,cy1:80},{x:130,y:150}]}));
    shapes.push(mk('text',{tx:200,ty:200,txt:'hi'}));
    shapes.push(mk('star',{cx:300,cy:300,oR:30,iR:12,pts:5}));
    setSelSet(shapes.map(s=>s.id));selId=shapes[0].id;`);
  await ctrl('c');await ctrl('v');
  r=await ev(`(()=>{if(shapes.length!==10)return[{t:'only '+shapes.length+' shapes',moved:'0,0'}];
      const n=shapes.length/2;const out=[];for(let i=0;i<n;i++){const a=shapes[i],b=shapes[n+i];
      const ba=getBB(a),bb=getBB(b);out.push({t:a.type,moved:Math.round(bb.x-ba.x)+','+Math.round(bb.y-ba.y),nan:JSON.stringify(b).includes('null')&&/"[xy]":null/.test(JSON.stringify(b))});}return out;})()`);
  ok(r.length===5&&r.every(o=>o.moved!=='0,0'&&!o.nan),'copy: brush, pixel art, curves, text and stars all move when pasted',r.map(o=>o.t+':'+o.moved).join(' '));
  // Text copy must stay text copy.
  await reset(two+`selId=shapes[0].id;`);
  await ev(`(()=>{const pre=document.querySelector('#codeOut pre')||document.getElementById('codeOut');const rg=document.createRange();rg.selectNodeContents(pre);const s=window.getSelection();s.removeAllRanges();s.addRange(rg);return true;})()`);
  await ctrl('c');await ctrl('v');
  r=await ev(`shapes.length`);
  ok(r===2,'copy: with code text selected, Ctrl+C copies the text, not the shapes',`${r} shapes`);
  await ev(`window.getSelection().removeAllRanges()`);
  // Typing in a field: Ctrl+V pastes text there, not shapes.
  await reset(two+`selId=shapes[0].id;`);
  await ctrl('c');
  {const f=await rectOf('#cW');await click(f.cx,f.cy);}   // a visible text box: canvas width
  await ctrl('v');
  r=await ev(`shapes.length`);
  ok(r===2,'copy: Ctrl+V inside a text box does not paste shapes',`${r} shapes`);
  // Between tabs: the system clipboard carries the shapes.
  await reset(two+`selId=shapes[1].id;`);
  r=await ev(`(()=>{const dt=new DataTransfer();const e=new ClipboardEvent('copy',{clipboardData:dt,bubbles:true,cancelable:true});document.body.dispatchEvent(e);
      return{text:dt.getData('text/plain'),prevented:e.defaultPrevented};})()`);
  ok(r.prevented&&/"shapeDesigner"/.test(r.text),'copy: Ctrl+C also puts the shapes on the system clipboard',r.text.slice(0,60));
  const payload=r.text;
  await reset(`shapes.push(mk('rect',{x:10,y:10,w:30,h:30}));`);
  r=await ev(`(()=>{const dt=new DataTransfer();dt.setData('text/plain',${JSON.stringify(payload)});
      document.body.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}));
      return shapes.map(s=>s.type+':'+s.fill);})()`);
  ok(r.length===2&&r[1]==='ellipse:#00ff00','copy: shapes copied in another tab paste here',r.join(' '));
  }

  // ============================================================== duplicate
  if(section('dup')){
  console.log('\n=== Duplicate ===');
  const three=`folders=[{id:1,name:'F',collapsed:false}];folderUid=2;
    const a=mk('rect',{x:40,y:40,w:80,h:60,folderId:1}),b=mk('brush',{bsz:6,bpts:[[200,200],[210,205]]}),c=mk('pixels',{gs:50,cells:{'1,1':'#ff0000'}});shapes.push(a,b,c);`;
  await reset(three+`selId=shapes[0].id;`);
  await ctrl('d');
  let r=await ev(`({order:shapes.map(s=>s.type),sel:selSet(),dupe:(()=>{const s=shapes.find(x=>x.id===selId);return{x:s.x,y:s.y,folder:s.folderId,i:shapes.indexOf(s)};})()})`);
  ok(r.order.join(',')==='rect,rect,brush,pixels','dup: Ctrl+D puts the copy directly above the original, not on top of everything',r.order.join(','));
  ok(r.dupe.x===60&&r.dupe.y===60&&r.dupe.folder===1,'dup: the copy is offset and stays in the same folder',JSON.stringify(r.dupe));
  await reset(three+`setSelSet([shapes[1].id,shapes[2].id]);selId=shapes[1].id;`);
  await ctrl('d');
  r=await ev(`(()=>{const ss=selShapes();return{n:shapes.length,sel:ss.map(s=>s.type),
      brush:ss.find(s=>s.type==='brush')&&ss.find(s=>s.type==='brush').bpts[0],cells:ss.find(s=>s.type==='pixels')&&Object.keys(ss.find(s=>s.type==='pixels').cells),
      nan:ss.some(s=>Number.isNaN(s.x)||Number.isNaN(s.y))};})()`);
  ok(r.n===5&&r.sel.length===2,'dup: Ctrl+D duplicates every selected shape and selects the copies',JSON.stringify(r.sel));
  ok(r.brush&&r.brush[0]===220&&r.cells&&r.cells[0]==='2,2'&&!r.nan,'dup: brush strokes and pixel art move too, with no broken positions',JSON.stringify(r));
  await ctrl('z');
  r=await ev(`shapes.length`);
  ok(r===3,'dup: one Ctrl+Z removes the whole duplicate',`${r} shapes`);
  // The Properties Dup button does the same.
  await reset(three+`setSelSet([shapes[0].id,shapes[1].id]);selId=shapes[0].id;updateProps();`);
  {const b=await rectOf('#bDup');await click(b.cx,b.cy);}
  r=await ev(`shapes.length`);
  ok(r===5,'dup: the Dup button in Properties duplicates the whole selection',`${r} shapes`);
  }

  // ============================================================== layers panel
  if(section('layer')){
  console.log('\n=== From the layers panel ===');
  const four=`const a=mk('rect',{x:20,y:20,w:60,h:40}),b=mk('ellipse',{x:120,y:20,w:60,h:40}),c=mk('star',{cx:250,cy:60,oR:30,iR:12,pts:5});shapes.push(a,b,c);`;
  const row=async(i)=>rectOf(`#layers .li[data-id="${await ev(`shapes[${i}].id`)}"] .li-nm`);
  const item=async(act)=>rectOf(`#layerCtxMenu [data-lact="${act}"]`);
  await reset(four+`updateLayers();`);
  // Right-click an unselected row: it becomes the selection, and the menu opens.
  {const r0=await row(1);await click(r0.cx,r0.cy,{button:'right'});}
  let r=await ev(`({sel:selSet(),want:shapes[1].id,menu:(()=>{const m=document.getElementById('layerCtxMenu');return m&&getComputedStyle(m).display!=='none';})(),
      items:[...document.querySelectorAll('#layerCtxMenu [data-lact]')].map(e=>e.dataset.lact)})`);
  ok(r.menu,'layer: right-clicking a layer opens a menu',JSON.stringify(r.items));
  ok(r.sel.length===1&&r.sel[0]===r.want,'layer: the layer you right-clicked becomes the selection');
  ok(['duplicate','copy','cut','paste','delete'].every(a=>r.items.indexOf(a)>=0),'layer: the menu has Duplicate, Copy, Cut, Paste and Delete',r.items.join(','));
  {const d=await item('duplicate');await click(d.cx,d.cy);}
  r=await ev(`({order:shapes.map(s=>s.type),menu:getComputedStyle(document.getElementById('layerCtxMenu')).display})`);
  ok(r.order.join(',')==='rect,ellipse,ellipse,star','layer: Duplicate copies that layer, right above it',r.order.join(','));
  ok(r.menu==='none','layer: the menu closes after choosing');
  // Copy one layer, paste it above another.
  await reset(four+`updateLayers();`);
  {const r0=await row(0);await click(r0.cx,r0.cy,{button:'right'});const c=await item('copy');await click(c.cx,c.cy);
   const r2=await row(2);await click(r2.cx,r2.cy,{button:'right'});const p=await item('paste');await click(p.cx,p.cy);}
  r=await ev(`shapes.map(s=>s.type)`);
  ok(r.join(',')==='rect,ellipse,star,rect','layer: Copy, then Paste on another layer, puts the copy above that layer',r.join(','));
  // Several selected rows: the menu acts on all of them.
  await reset(four+`setSelSet([shapes[0].id,shapes[2].id]);selId=shapes[0].id;updateLayers();`);
  {const r0=await row(2);await click(r0.cx,r0.cy,{button:'right'});const d=await item('duplicate');await click(d.cx,d.cy);}
  r=await ev(`({n:shapes.length,sel:selSet().length})`);
  ok(r.n===5&&r.sel===2,'layer: with two layers selected, Duplicate copies both',JSON.stringify(r));
  // Delete from the menu, and Escape closes it.
  await reset(four+`updateLayers();`);
  {const r0=await row(0);await click(r0.cx,r0.cy,{button:'right'});const d=await item('delete');await click(d.cx,d.cy);}
  r=await ev(`shapes.map(s=>s.type)`);
  ok(r.join(',')==='ellipse,star','layer: Delete removes that layer',r.join(','));
  {const r0=await row(0);await click(r0.cx,r0.cy,{button:'right'});await key('Escape');}
  r=await ev(`getComputedStyle(document.getElementById('layerCtxMenu')).display`);
  ok(r==='none','layer: Escape closes the menu');
  // Keyboard after clicking a row.
  await reset(four+`updateLayers();`);
  {const r0=await row(1);await click(r0.cx,r0.cy);}
  await ctrl('d');
  r=await ev(`shapes.map(s=>s.type)`);
  ok(r.join(',')==='rect,ellipse,ellipse,star','layer: Ctrl+D right after clicking a layer duplicates it',r.join(','));
  // A locked layer can be pasted above, but not copied or duplicated.
  await reset(four+`shapes[1].layerLocked=true;selId=shapes[0].id;updateLayers();`);
  await ctrl('c');   // something on the clipboard, so Paste has something to offer
  {const r0=await row(1);await click(r0.cx,r0.cy,{button:'right'});}
  r=await ev(`[...document.querySelectorAll('#layerCtxMenu [data-lact]')].filter(e=>e.disabled).map(e=>e.dataset.lact)`);
  ok(['duplicate','copy','cut','delete'].every(a=>r.indexOf(a)>=0)&&r.indexOf('paste')<0,'layer: on a locked layer, only Paste is offered',r.join(','));
  await key('Escape');
  // Touch: a long press on a layer opens the same menu.
  await reset(four+`updateLayers();`);
  {const r0=await row(1);
   await t.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
   await t.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r0.cx,y:r0.cy,id:1}]});
   await sleep(800);
   await t.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await t.send('Emulation.setTouchEmulationEnabled',{enabled:false});
   await sleep(60);}
  r=await ev(`({menu:getComputedStyle(document.getElementById('layerCtxMenu')).display,sel:selId,want:shapes[1].id})`);
  ok(r.menu!=='none'&&r.sel===r.want,'layer: on a touchscreen, a long press on a layer opens its menu',JSON.stringify(r));
  await key('Escape');
  }

  // ============================================================== deselecting
  if(section('deselect')){
  console.log('\n=== Deselecting ===');
  await reset(`const s=mk('rect',{x:50,y:50,w:80,h:80});shapes.push(s);selId=s.id;`);
  {const w=await ev(`(()=>{const c=cv.getBoundingClientRect(),w=cwrap.getBoundingClientRect();return[(w.left+c.left)/2,(c.top+c.bottom)/2];})()`);
   await click(w[0],w[1]);}
  let r=await ev(`selId`);
  ok(r===null,'deselect: clicking the empty workspace beside the artboard still deselects',`selId ${r}`);
  }

  const errs=await ev(`window.__errs`);
  ok(errs.length===0,'no page errors through all of that',errs.slice(0,3).join(' | '));
}finally{proc.kill();}
console.log(`\nediting: ${pass} passed, ${fail} failed`);
if(fails.length){console.log('FAILURES:');fails.forEach(f=>console.log(' - '+f));}
process.exit(fail?1:0);
