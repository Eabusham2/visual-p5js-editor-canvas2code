// The editor side of the text and LAB changes: no load errors, the selection box
// still contains the drawn text, the caret sits on its line, LAB round-trips, and
// the version switch redraws the canvas.
//   node appcheck.mjs
import {launch,newTab,appUrl} from './cdp.mjs';
import {join,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {tmpdir} from 'node:os';
const HERE=dirname(fileURLToPath(import.meta.url));
const APP=appUrl(HERE);

let pass=0,fail=0;const fails=[];
const ok=(c,l,n='')=>{console.log(`  ${c?'ok  ':'FAIL'} ${l}${n?'   '+n:''}`);c?pass++:(fail++,fails.push(l+' — '+n));};

// A throwaway Chrome profile, outside the project.
const proc=await launch(9557,join(tmpdir(),'hi-tests-app'));
try{
  const t=await newTab(9557);
  await t.go(APP,1800);
  // Hide the "continue where you left off?" prompt, stop autosave, and start
  // collecting page errors for the final check.
  const loaded=await t.evaluate(`(()=>{const o=document.getElementById('loadOnStartOverlay');if(o)o.style.display='none';
    saveStateToStorage=function(){};scheduleSaveState=function(){};
    window.__errs=[];addEventListener('error',e=>__errs.push(e.message));return typeof render;})()`);
  ok(loaded==='function','app loads and its functions are defined');
  const cons=await t.evaluate(`(()=>{try{render();updateCode();return 'clean';}catch(e){return e.message;}})()`);
  ok(cons==='clean','render() and updateCode() run without throwing',cons);

  // --- text: the selection box contains the drawn ink -----------------------
  for(const ver of ['1','2'])for(const v of ['alphabetic','top','center','bottom'])for(const fam of ['sans-serif','serif']){
    const r=await t.evaluate(`(()=>{
      shapes=[];p5Ver='${ver}';
      const s=mk('text',{tx:200,ty:200,txt:'Hgly one\\ntwo lines\\nthree',fontSize:32,fontFamily:'${fam}',textAlignH:'center',textAlignV:'${v}'});
      shapes.push(s);
      const oc=document.createElement('canvas');oc.width=400;oc.height=400;const o=oc.getContext('2d');
      const sv=ctx;ctx=o;try{drawS(s);}finally{ctx=sv;}
      const d=o.getImageData(0,0,400,400).data;let y0=400,y1=-1,x0=400,x1=-1;
      for(let y=0;y<400;y++)for(let x=0;x<400;x++)if(d[(y*400+x)*4+3]>60){if(y<y0)y0=y;if(y>y1)y1=y;if(x<x0)x0=x;if(x>x1)x1=x;}
      const bb=getBB(s);
      return{ink:[x0,y0,x1,y1],bb:[bb.x,bb.y,bb.x+bb.w,bb.y+bb.h]};})()`);
    const [ix0,iy0,ix1,iy1]=r.ink,[bx0,by0,bx1,by1]=r.bb;
    const contains=bx0<=ix0+1&&by0<=iy0+1&&bx1>=ix1-1&&by1>=iy1-1;
    const tight=(by1-by0)-(iy1-iy0)<40;
    ok(contains&&tight,`p5 ${ver}.x ${fam} ${v}: selection box holds the text`,`ink y ${iy0}-${iy1} box y ${by0.toFixed(0)}-${by1.toFixed(0)}`);
  }

  // Caret: put it at the start of every line through the real text-edit state.
  const caretFn=await t.evaluate(`getTextCursorPosition.toString().slice(0,400)`);
  const usesIdx=/caretIndex/.test(caretFn);
  if(usesIdx){
    for(const v of ['alphabetic','top','center','bottom']){
      const r=await t.evaluate(`(()=>{
        shapes=[];p5Ver='2';
        const s=mk('text',{tx:200,ty:200,txt:'Hgly one\\ntwo lines\\nthree',fontSize:32,textAlignH:'center',textAlignV:'${v}'});shapes.push(s);
        const out=[];const lines=s.txt.split('\\n');let idx=0;
        // the function reads the caret from the edit textarea when this shape is being edited
        const ta=document.getElementById('textEditInput');
        const prevId=typeof textEditShapeId!=='undefined'?textEditShapeId:null;
        const ov=document.getElementById('textEditOverlay');const hadOn=ov.classList.contains('on');
        try{textEditShapeId=s.id;ov.classList.add('on');ta.value=s.txt;ta.focus();
          lines.forEach((ln,i)=>{ta.selectionStart=ta.selectionEnd=idx;out.push(getTextCursorPosition(s).y);idx+=ln.length+1;});
        }finally{textEditShapeId=prevId;ta.blur();if(!hadOn)ov.classList.remove('on');}
        // where each line's glyphs actually are
        const oc=document.createElement('canvas');oc.width=400;oc.height=400;const o=oc.getContext('2d');
        const sv=ctx;ctx=o;try{drawS(s);}finally{ctx=sv;}
        const d=o.getImageData(0,0,400,400).data;const rows=[];
        for(let y=0;y<400;y++){let on=false;for(let x=0;x<400;x++)if(d[(y*400+x)*4+3]>60){on=true;break;}rows.push(on);}
        const bands=[];let st=-1;rows.forEach((on,y)=>{if(on&&st<0)st=y;if(!on&&st>=0){bands.push([st,y-1]);st=-1;}});
        return{carets:out,bands};})()`);
      const okAll=r.carets.length===3&&r.bands.length>=3&&r.carets.every((cy,i)=>cy>=r.bands[i][0]-2&&cy<=r.bands[i][1]+2);
      ok(okAll,`caret sits on its own line (${v})`,`carets ${r.carets.map(c=>c.toFixed(0)).join(',')} lines ${r.bands.map(b=>b.join('-')).join(' ')}`);
    }
  }else ok(false,'caret check','could not find caretIndex in getTextCursorPosition');

  // --- LAB -------------------------------------------------------------------
  const lab=await t.evaluate(`(()=>{
    // Reference: what p5 2.4 itself reports, color(hex).toString('lab').
    const known=[['#ffffff',[100,0,0]],['#000000',[0,0,0]],['#ff0000',[54.291,80.805,69.891]],
      ['#3366cc',[44.121,10.954,-59.086]],['#01fd83',[87.872,-71.464,43.44]],['#07eb95',[82.607,-63.709,28.015]]];
    const conv=known.map(([h,exp])=>({h,got:rgb2lab(...h2r(h),1),exp}));
    let worst=0;for(let i=0;i<20000;i++){const r=(i*53)%256,g=(i*97)%256,b=(i*31)%256;const back=lab2rgb(...rgb2lab(r,g,b,1));
      worst=Math.max(worst,Math.abs(back[0]-r),Math.abs(back[1]-g),Math.abs(back[2]-b));}
    return{conv,worst};})()`);
  // Reference values: CSS Color 4 / colorjs.io lab (D50), rounded.
  lab.conv.forEach(c=>ok(c.got.every((v,i)=>Math.abs(v-c.exp[i])<=0.15),`rgb2lab(${c.h}) matches p5 2.4`,`${c.got} vs p5 ${c.exp}`));
  ok(lab.worst<=2,'sketch-precision LAB (1 decimal) round-trips within 2 levels',`worst ${lab.worst} over 20000 colours`);
  const code=await t.evaluate(`(()=>{p5Ver='2';colorMode='lab';shapes=[mk('rect',{x:10,y:10,w:50,h:50,fill:'#01fd83'})];updateCode();const c=rawCode;colorMode='rgb';updateCode();return c;})()`);
  ok(/fill\(87\.9, -71\.5, 43\.4\)/.test(code),'LAB fills in the sketch carry one decimal',(code.match(/fill\(.*\)/)||[''])[0]);

  // --- the switch redraws the canvas ------------------------------------------
  const sw=await t.evaluate(`(()=>{
    shapes=[mk('text',{tx:200,ty:200,txt:'Centred',fontSize:48,fontFamily:'serif',textAlignH:'center',textAlignV:'center'})];
    document.querySelector('#p5VerMM button[data-pv="1"]').click();
    const a=cv.toDataURL();const s1=p5VerSensitive;
    document.querySelector('#p5VerMM button[data-pv="2"]').click();
    const b=cv.toDataURL();const s2=p5VerSensitive;
    const op=(document.getElementById('p5VerMM').closest('.nw')||document.getElementById('p5VerMM')).style.opacity;
    return{changed:a!==b,s1,s2,op,title:document.getElementById('p5VerLbl').title.slice(0,60)};})()`);
  ok(sw.changed,'clicking 1.x / 2.x redraws centred text on the canvas');
  ok(sw.s1&&sw.s2&&sw.op==='','centred serif text lights the version switch',JSON.stringify(sw));
  const plain=await t.evaluate(`(()=>{shapes=[mk('rect',{x:50,y:50,w:100,h:100}),mk('text',{tx:60,ty:300,txt:'plain'})];updateCode();
    return{s:p5VerSensitive,op:(document.getElementById('p5VerMM').closest('.nw')||document.getElementById('p5VerMM')).style.opacity};})()`);
  ok(!plain.s&&plain.op==='0.5','a sketch with nothing version-specific still dims the switch',JSON.stringify(plain));

  const late=await t.evaluate('window.__errs');
  ok(late.length===0,'no page errors through all of that',late.join(' | '));
}finally{proc.kill();}
console.log(`\nappcheck: ${pass} passed, ${fail} failed`);
if(fails.length){console.log('FAILURES:');fails.forEach(f=>console.log(' - '+f));}
process.exit(fail?1:0);
