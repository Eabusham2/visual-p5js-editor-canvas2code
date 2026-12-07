// Does the code hi.html generates still run, and draw what the editor shows,
// on the p5 builds people actually use now?
//   node compat.mjs            every case
//   node compat.mjs "text|LAB" only cases whose name matches; DUMP=1 prints failing code
// For every case: build the shapes with the app's own mk(), generate the sketch
// for a p5 version, run that sketch on the real p5 build in a second tab, and
// compare its pixels with the editor's own drawing of the same shapes.
import {launch,newTab,appUrl} from './cdp.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {tmpdir} from 'node:os';

// Everything is found relative to this folder, so it runs from anywhere.
// The sketch pages go in run/ next to p5lib/, because they load ../p5lib/*.js.
const HERE=dirname(fileURLToPath(import.meta.url));
const RUN=join(HERE,'run');mkdirSync(RUN,{recursive:true});
const APP=appUrl(HERE);
const PORT=9555;

// [label, generate-for, run-on]
const ONLY=process.argv[2]?new RegExp(process.argv[2],'i'):null;
const TARGETS=[
  ['2.x code on p5 2.4.0 (latest)','2','p5-2.4.0.js'],
  ['1.x code on p5 1.11.13 (latest 1.x)','1','p5-1.11.13.js'],
];

const C=(name,build,o={})=>({name,build,...o});
const CASES=[
  C('rect',`P(mk('rect',{x:60,y:60,w:160,h:120,fill:'#e04040'}))`),
  C('rounded square',`P(mk('square',{x:60,y:60,w:150,h:150,cr:24,fill:'#40a0e0'}))`),
  C('ellipse',`P(mk('ellipse',{x:50,y:90,w:220,h:130,fill:'#50c070'}))`),
  C('circle',`P(mk('circle',{px:200,py:200,d:150,fill:'#f0c030'}))`),
  C('triangle',`P(mk('triangle',{verts:[[200,50],[340,320],[60,320]],fill:'#a060e0'}))`),
  C('quad',`P(mk('quad',{verts:[[80,70],[320,110],[290,330],[60,280]],fill:'#e08040'}))`),
  C('line (weight 6)',`P(mk('line',{verts:[[40,60],[360,320]],strokeWeight:6}))`),
  C('arc PIE',`P(mk('arc',{x:60,y:60,w:260,h:260,sa:30,ea:250,am:'PIE',fill:'#30b0b0'}))`),
  C('arc CHORD',`P(mk('arc',{x:60,y:60,w:260,h:260,sa:30,ea:250,am:'CHORD',fill:'#30b0b0'}))`),
  C('arc OPEN',`P(mk('arc',{x:60,y:60,w:260,h:260,sa:30,ea:250,am:'OPEN',fill:'#30b0b0'}))`),
  // x >= 256 on purpose: p5 2.x up to 2.3 failed to draw 2D points there.
  C('point at x=300',`P(mk('point',{px:300,py:300,strokeWeight:10}));P(mk('point',{px:80,py:80,strokeWeight:10}))`),
  C('arrow',`P(mk('arrow',{x:50,y:140,w:300,h:120,fill:'#4080f0'}))`),
  C('polygon',`P(mk('polygon',{cx:200,cy:200,r:130,sides:7,fill:'#d05090'}))`),
  C('star',`P(mk('star',{cx:200,cy:200,oR:150,iR:60,pts:6,fill:'#f0d020'}))`),
  C('curved path, closed',`P(mk('path',{closed:true,fill:'#60a0f0',segs:[
      {x:80,y:200,cx2:80,cy2:80},{x:320,y:120,cx1:240,cy1:40,cx2:380,cy2:200},
      {x:240,y:330,cx1:330,cy1:340}]}))`),
  C('curved path, open',`P(mk('path',{closed:false,noFill:true,strokeWeight:4,segs:[
      {x:40,y:300,cx2:100,cy2:40},{x:200,y:200,cx1:150,cy1:360,cx2:250,cy2:40},
      {x:360,y:100,cx1:300,cy1:360}]}))`),
  C('straight path',`P(mk('path',{closed:true,fill:'#90d060',verts:[[60,60],[340,90],[300,340],[100,300]]}))`),
  C('brush, short',`P(mk('brush',{bsz:10,bsh:'circle',fill:'#203040',bpts:Array.from({length:20},(_,i)=>[40+i*16,200+Math.sin(i/3)*60])}))`),
  C('brush, long (array)',`P(mk('brush',{bsz:8,bsh:'square',fill:'#203040',bpts:Array.from({length:60},(_,i)=>[30+i*5.5,200+Math.cos(i/6)*90])}))`),
  C('pixels',`P(mk('pixels',{gs:20,cells:{'3,3':'#ff0000','4,3':'#ff0000','5,4':'#00aa00','6,8':'#0000ff','7,8':'#0000ff'}}))`),
  C('text',`P(mk('text',{tx:200,ty:200,txt:'Hello p5',fontSize:40,textAlignH:'center',textAlignV:'center'}))`),
  C('text, multi-line textWidth',`P(mk('text',{tx:200,ty:150,txt:'one\\ntwo lines\\nthree',fontSize:30,textAlignH:'center',useTextWidth:true}))`),
  // The one textWidth case that differs between versions.
  C('text, padded textWidth',`P(mk('text',{tx:200,ty:200,txt:'   Hi there   ',fontSize:40,textAlignH:'center',useTextWidth:true}))`),
  C('text, padded right-aligned',`P(mk('text',{tx:380,ty:120,txt:'  right  ',fontSize:36,textAlignH:'right',useTextWidth:true}))`),
  C('vertical text',`P(mk('verticaltext',{tx:200,ty:60,txt:'VERT',fontSize:40}))`),
  C('linear gradient',`P(mk('rect',{x:50,y:50,w:300,h:300,gradOn:true,gradMode:'linear',gradAng:30,gradStops:[{color:'#ff0000'},{color:'#0000ff'}]}))`),
  C('radial gradient',`P(mk('ellipse',{x:50,y:50,w:300,h:300,gradOn:true,gradMode:'radial',gradRad:150,gradStops:[{color:'#ffff00'},{color:'#008000'}]}))`),
  C('two gradients (unique names)',`P(mk('rect',{x:30,y:30,w:150,h:150,gradOn:true,gradMode:'linear',gradStops:[{color:'#ff0000'},{color:'#0000ff'}]}));
      P(mk('rect',{x:210,y:210,w:150,h:150,gradOn:true,gradMode:'linear',gradStops:[{color:'#00ff00'},{color:'#000000'}]}))`),
  C('dashed line',`P(mk('line',{verts:[[40,200],[360,200]],strokeWeight:5,lineDash:[14,8]}))`),
  C('rotated + transparent',`P(mk('rect',{x:110,y:110,w:180,h:120,rotation:25,opacity:140,fill:'#e04040'}))`),
  C('extruded (3D mode)',`P(mk('rect',{x:100,y:100,w:140,h:140,fill:'#4080f0',ext3d:true}))`),
  C('mixed scene',`P(mk('rect',{x:20,y:20,w:120,h:80,fill:'#e04040'}));P(mk('circle',{px:300,py:90,d:110,fill:'#40a0e0'}));
      P(mk('star',{cx:110,cy:280,oR:80,iR:35,pts:5,fill:'#f0d020'}));P(mk('text',{tx:280,ty:290,txt:'mix',fontSize:44,textAlignH:'center',textAlignV:'center'}))`),
  C('colorMode HSL',`P(mk('rect',{x:40,y:40,w:150,h:150,fill:'#3366cc'}));P(mk('ellipse',{x:200,y:200,w:160,h:120,fill:'#cc8833'}))`,{cm:'hsl'}),
  C('colorMode HSB',`P(mk('rect',{x:40,y:40,w:150,h:150,fill:'#3366cc'}));P(mk('ellipse',{x:200,y:200,w:160,h:120,fill:'#cc8833'}))`,{cm:'hsb'}),
  C('colorMode LAB',`P(mk('rect',{x:40,y:40,w:150,h:150,fill:'#3366cc'}));P(mk('ellipse',{x:200,y:200,w:160,h:120,fill:'#cc8833'}))`,{cm:'lab'}),
  C('colorMode LAB, gamut edge',`P(mk('rect',{x:40,y:40,w:150,h:150,fill:'#01fd83',noStroke:true}));P(mk('rect',{x:210,y:210,w:150,h:150,fill:'#07eb95',noStroke:true}))`,{cm:'lab'}),
  C('angleMode RADIANS',`P(mk('rect',{x:110,y:110,w:180,h:100,rotation:40,fill:'#50c070'}))`,{ang:'rad'}),
  C('shapes in setup()',`P(mk('rect',{x:60,y:60,w:200,h:150,fill:'#e04040'}));P(mk('circle',{px:280,py:280,d:120,fill:'#40a0e0'}))`,{inSetup:true}),
  C('var keywords only',`P(mk('rect',{x:30,y:30,w:150,h:150,gradOn:true,gradMode:'linear',gradStops:[{color:'#ff0000'},{color:'#0000ff'}]}));
      P(mk('text',{tx:280,ty:250,txt:'a\\nb',fontSize:40,textAlignH:'center',useTextWidth:true}))`,{kinds:['var']}),
  // Multi-line text: native p5 layout vs the per-line textWidth loop, every vertical alignment.
  ...['alphabetic','top','center','bottom'].flatMap(v=>[
    C('ML text '+v,`P(mk('text',{tx:200,ty:200,txt:'one\\ntwo lines\\nthree',fontSize:30,textAlignH:'center',textAlignV:'${v}'}))`),
    C('ML textWidth '+v,`P(mk('text',{tx:200,ty:200,txt:'one\\ntwo lines\\nthree',fontSize:30,textAlignH:'center',textAlignV:'${v}',useTextWidth:true}))`),
  ]),
  C('extruded, own stroke colour',`P(mk('rect',{x:100,y:100,w:140,h:140,fill:'#4080f0',stroke:'#ff0000',strokeWeight:3,ext3d:true}))`),
  C('extruded, no stroke',`P(mk('ellipse',{x:100,y:100,w:160,h:120,fill:'#e04040',noStroke:true,ext3d:true}))`),
  C('extruded in HSL mode',`P(mk('rect',{x:100,y:100,w:140,h:140,fill:'#4080f0',noStroke:true,ext3d:true}))`,{cm:'hsl'}),
  C('extruded in HSB mode',`P(mk('rect',{x:100,y:100,w:140,h:140,fill:'#40c060',noStroke:true,ext3d:true}))`,{cm:'hsb'}),
  C('extruded, var keywords',`P(mk('rect',{x:100,y:100,w:140,h:140,fill:'#4080f0',ext3d:true}))`,{kinds:['var']}),
  C('open path, round ends',`P(mk('path',{closed:false,noFill:true,strokeWeight:12,verts:[[60,80],[200,300],[340,80]]}))`),
  C('text after text (state leak)',`P(mk('text',{tx:120,ty:110,txt:'BIG',fontSize:48,fontFamily:'serif',textAlignH:'center',textAlignV:'center',textLeading:2}));
      P(mk('text',{tx:60,ty:300,txt:'small default'}))`),
  C('text after text, multi-line',`P(mk('text',{tx:200,ty:80,txt:'BIG',fontSize:48,textAlignH:'center',textAlignV:'top',textLeading:2}));
      P(mk('text',{tx:60,ty:250,txt:'two\\nlines'}))`),
  // WEBGL: the editor shows a proxy, so these are checked for running and drawing only.
  C('3D box',`P(mk('box',{x:120,y:120,w:160,h:160,depth:100,rotX:-20,rotY:25,fill:'#e04040'}))`,{webgl:true}),
  C('3D sphere/torus/cone/cylinder',`P(mk('sphere',{x:20,y:20,w:150,h:150,fill:'#40a0e0'}));P(mk('torus',{x:220,y:20,w:150,h:150,fill:'#50c070'}));
      P(mk('cone',{x:20,y:220,w:150,h:150,fill:'#f0c030'}));P(mk('cylinder',{x:220,y:220,w:150,h:150,fill:'#a060e0'}))`,{webgl:true}),
  C('3D prism/pyramid/ellipsoid/plane',`P(mk('prism',{x:20,y:20,w:150,h:150,fill:'#40a0e0'}));P(mk('pyramid',{x:220,y:20,w:150,h:150,fill:'#50c070'}));
      P(mk('ellipsoid',{x:20,y:220,w:150,h:120,fill:'#f0c030'}));P(mk('plane',{x:220,y:220,w:150,h:150,fill:'#a060e0'}))`,{webgl:true}),
  C('DOM controls',`P(mk('dombutton',{x:40,y:40,domValue:'Go'}));P(mk('dominput',{x:40,y:100}));P(mk('domtextarea',{x:40,y:160}))`,{dom:3}),
];

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0;const fails=[];
const ok=(c,label,note='')=>{console.log(`  ${c?'ok  ':'FAIL'} ${label}${note?'   '+note:''}`);c?pass++:(fail++,fails.push(label+' — '+note));};

// A throwaway Chrome profile, outside the project.
const proc=await launch(PORT,join(tmpdir(),'hi-tests-compat'));
try{
  const app=await newTab(PORT);
  await app.go(APP,1500);
  await app.evaluate(`(()=>{saveStateToStorage=function(){};scheduleSaveState=function(){};
    const o=document.getElementById('loadOnStartOverlay');if(o)o.style.display='none';return true;})()`);
  const env=await app.evaluate(`({CW,CH,bgColor,p5Ver,varKinds:varKinds.join(','),code3DMode})`);
  console.log('editor:',JSON.stringify(env));
  const sk=await newTab(PORT);

  // Generate one case for one version; also render the editor's own drawing.
  const gen=async(cs,ver)=>app.evaluate(`(()=>{
    shapes=[];selId=null;selIds=[];folders=[];uid=1;
    codeComments=false;codeOutMode='full';code3DMode='webgl';
    colorMode=${JSON.stringify(cs.cm||'rgb')};angleMode=${JSON.stringify(cs.ang||'deg')};
    shapesIn=${cs.inSetup?"'setup'":"'draw'"};codeNoLoop=true;
    varKinds=${JSON.stringify(cs.kinds||['let','const'])};p5Ver='${ver}';
    const P=s=>{shapes.push(s);return s;};
    ${cs.build};
    updateCode();
    const oc=document.createElement('canvas');oc.width=CW;oc.height=CH;
    const o=oc.getContext('2d');o.fillStyle=bgColor;o.fillRect(0,0,CW,CH);
    const sv=ctx;ctx=o;try{shapes.forEach(s=>drawS(s));}finally{ctx=sv;}
    const d=o.getImageData(0,0,CW,CH).data;let b='';
    for(let i=0;i<d.length;i+=8192)b+=String.fromCharCode.apply(null,d.subarray(i,i+8192));
    return{code:rawCode,sens:p5VerSensitive,px:btoa(b),w:CW,h:CH,bg:bgColor};
  })()`);

  // Run a sketch on a real p5 build; return its pixels and any errors.
  let n=0;
  const run=async(code,lib,wantDom)=>{
    const f=join(RUN,`case${++n}.html`);
    writeFileSync(f,`<!doctype html><meta charset="utf-8"><body style="margin:0">
<script>window.__errs=[];window.__drawn=false;
addEventListener('error',e=>__errs.push(String(e.message)));
addEventListener('unhandledrejection',e=>__errs.push('rejection: '+(e.reason&&e.reason.message||e.reason)));</script>
<script src="../p5lib/${lib}"></script>
<script>
${code}
</script>
<script>
// Wrap the sketch's own functions so a throw is recorded, and so we know draw ran.
const __s=window.setup,__d=window.draw;
window.setup=function(){try{return __s&&__s.apply(this,arguments);}catch(e){__errs.push('setup: '+e.message);}};
window.draw=function(){try{__d&&__d.apply(this,arguments);}catch(e){__errs.push('draw: '+e.message);}window.__drawn=true;};
</script>`);
    await sk.go('file://'+f,100);
    for(let i=0;i<60;i++){if(await sk.evaluate('window.__drawn'))break;await sleep(100);}
    await sleep(150);
    return sk.evaluate(`(()=>{
      const out={errs:__errs.slice(0,3),drawn:__drawn,
        dom:document.querySelectorAll('body > button, body > input, body > textarea').length};
      if(typeof drawingContext==='undefined'||!drawingContext){out.noCanvas=true;return out;}
      let d,w,h;
      if(drawingContext.getImageData){const c=drawingContext.canvas;w=c.width;h=c.height;d=drawingContext.getImageData(0,0,w,h).data;}
      else{loadPixels();d=pixels;w=width*pixelDensity();h=height*pixelDensity();out.webgl=true;}
      out.w=w;out.h=h;let b='';
      for(let i=0;i<d.length;i+=8192)b+=String.fromCharCode.apply(null,d.subarray(i,i+8192));
      out.px=btoa(b);return out;})()`);
  };

  const dec=b64=>Buffer.from(b64,'base64');
  const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const ink=(buf,w,h,bg)=>{let c=0,x0=w,y0=h,x1=-1,y1=-1;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;
      if(Math.abs(buf[i]-bg[0])+Math.abs(buf[i+1]-bg[1])+Math.abs(buf[i+2]-bg[2])>30){c++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}
    return{c,bb:c?[x0,y0,x1,y1]:null};};
  const diff=(a,b,w,h,t=64)=>{let n=0;for(let i=0;i<w*h*4;i+=4){
      if(Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>t)n++;}return n;};

  const textChecks=[];
  for(const [label,ver,lib] of TARGETS){
    console.log(`\n=== ${label} ===`);
    for(const cs of CASES){
      if(ONLY&&!ONLY.test(cs.name))continue;
      const g=await gen(cs,ver);
      try{new Function(g.code);}catch(e){ok(false,cs.name,'generated code does not parse: '+e.message);continue;}
      if(cs.kinds&&cs.kinds.length===1){const bad=(cs.kinds[0]==='var'?/\b(let|const)\s/:null);
        if(bad&&bad.test(g.code)){ok(false,cs.name,'ignores the Vars choice: '+(g.code.match(/^.*\b(let|const)\s.*$/m)||[''])[0].trim());continue;}}
      const r=await run(g.code,lib,cs.dom);
      if(r.errs.length){ok(false,cs.name,'error: '+r.errs.join(' | '));continue;}
      if(!r.drawn){ok(false,cs.name,'draw() never ran');continue;}
      if(cs.dom){ok(r.dom===cs.dom,cs.name,`${r.dom}/${cs.dom} elements created`);continue;}
      if(r.noCanvas){ok(false,cs.name,'no canvas');continue;}
      const bg=hex(g.bg);
      const P=dec(r.px);
      if(cs.webgl){const k=ink(P,r.w,r.h,bg);ok(k.c>2000,cs.name,`WEBGL ran clean, ${k.c} px drawn`);continue;}
      const E=dec(g.px);
      const ke=ink(E,g.w,g.h,bg),kp=ink(P,r.w,r.h,bg);
      const dn=diff(E,P,g.w,g.h);
      const bbOK=ke.bb&&kp.bb&&ke.bb.every((v,i)=>Math.abs(v-kp.bb[i])<=2);
      const pct=100*dn/(g.w*g.h);
      // Colour, not just shape: antialiasing only touches edges, so a wrong fill or
      // background shows up as a large share of pixels off by a little.
      const strict=100*diff(E,P,g.w,g.h,12)/(g.w*g.h);
      const good=bbOK&&pct<0.6&&strict<2;
      ok(good,cs.name,`editor ${JSON.stringify(ke.bb)}/${ke.c}  p5 ${JSON.stringify(kp.bb)}/${kp.c}  differ ${pct.toFixed(2)}% (colour ${strict.toFixed(2)}%)`+(g.sens?'  [version-specific]':''));
      if(process.env.DUMP&&!good)console.log(g.code.split('\n').map(l=>'        | '+l).join('\n'));
      if(/padded/.test(cs.name))textChecks.push({label,name:cs.name,line:(g.code.match(/text\('.*$/m)||[''])[0].trim()});
    }
  }

  // Negative controls: code written for the wrong version must break, or the
  // version switch is not needed any more.
  if(!ONLY){
  console.log('\n=== wrong version (the switch must still matter) ===');
  const curved=CASES.find(c=>c.name==='curved path, closed');
  {const g=await gen(curved,'1');const r=await run(g.code,'p5-2.4.0.js');
   const kp=r.px?ink(dec(r.px),r.w,r.h,hex(g.bg)):{c:0};
   ok(r.errs.length>0||kp.c<1000,'1.x curve code on p5 2.4.0 is still broken',r.errs[0]||`${kp.c} px`);}
  {const g=await gen(curved,'2');const r=await run(g.code,'p5-1.11.13.js');
   const E=dec(g.px),P=r.px?dec(r.px):null;const pct=P?100*diff(E,P,g.w,g.h)/(g.w*g.h):100;
   ok(r.errs.length>0||pct>2,'2.x curve code on p5 1.11.13 is still wrong',r.errs[0]||`differs ${pct.toFixed(1)}%`);}
  const padded=CASES.find(c=>c.name==='text, padded textWidth');
  {const g=await gen(padded,'1');const r=await run(g.code,'p5-2.4.0.js');
   const E=dec(g.px),P=dec(r.px);const pct=100*diff(E,P,g.w,g.h)/(g.w*g.h);
   ok(pct>0.6,'1.x padded-text code on p5 2.4.0 lands in the wrong place',`differs ${pct.toFixed(2)}%`);}

  // What textWidth/fontWidth actually return on each build.
  console.log('\n=== textWidth / fontWidth on each build ===');
  for(const lib of ['p5-1.11.13.js','p5-2.0.5.js','p5-2.4.0.js']){
    const r=await run(`function setup(){createCanvas(100,100);noLoop();}
function draw(){textSize(40);window.__m={tw:textWidth('Hi'),twPad:textWidth('   Hi   '),
  fw:typeof fontWidth==='function'?fontWidth('   Hi   '):null};}`,lib);
    const m=await sk.evaluate('window.__m');
    console.log(`  ${lib.padEnd(16)} textWidth('Hi')=${m.tw.toFixed(1)}  textWidth('   Hi   ')=${m.twPad.toFixed(1)}  fontWidth('   Hi   ')=${m.fw==null?'n/a':m.fw.toFixed(1)}`);
  }
  textChecks.forEach(t=>console.log(`  ${t.label.split(' (')[0]} / ${t.name}: ${t.line}`));
  }
}finally{
  proc.kill();
}
console.log(`\ncompat: ${pass} passed, ${fail} failed`);
if(fails.length){console.log('FAILURES:');fails.forEach(f=>console.log(' - '+f));}
process.exit(fail?1:0);
