// Minimal Chrome DevTools Protocol driver: no npm, Node's global WebSocket.
import {spawn} from 'node:child_process';
import {mkdirSync,rmSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

// The editor next to this folder, under whichever name it has here: hi.html in the
// working copy, p5js-canvas2code.html (or index.html) in the GitHub repo.
export function appUrl(testsDir){
  for(const name of ['hi.html','p5js-canvas2code.html','index.html']){
    const p=join(testsDir,'..',name);
    if(existsSync(p))return pathToFileURL(p).href;
  }
  throw new Error('no editor HTML found next to '+testsDir);
}

const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

export async function launch(port,profileDir){
  try{rmSync(profileDir,{recursive:true,force:true});}catch(e){}
  mkdirSync(profileDir,{recursive:true});
  const proc=spawn(CHROME,[
    '--headless=new',`--remote-debugging-port=${port}`,`--user-data-dir=${profileDir}`,
    '--window-size=1500,950','--force-device-scale-factor=1',
    // WEBGL needs a software GL in headless, or p5 never makes a canvas.
    '--enable-unsafe-swiftshader','--use-angle=swiftshader',
    '--no-first-run','--no-default-browser-check','about:blank'],{stdio:'ignore'});
  for(let i=0;i<80;i++){
    try{const r=await fetch(`http://127.0.0.1:${port}/json/version`);if(r.ok)return proc;}catch(e){}
    await sleep(150);
  }
  throw new Error('chrome did not start');
}

export async function newTab(port){
  const r=await fetch(`http://127.0.0.1:${port}/json/new?about:blank`,{method:'PUT'});
  const t=await r.json();
  return connect(t.webSocketDebuggerUrl);
}

export function connect(wsUrl){
  return new Promise((resolve,reject)=>{
    const ws=new WebSocket(wsUrl);
    let id=0;const pending=new Map();
    ws.onmessage=ev=>{
      const m=JSON.parse(ev.data);
      if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);
        m.error?p.rej(new Error(m.error.message)):p.res(m.result);}
    };
    ws.onerror=e=>reject(e);
    ws.onopen=()=>{
      const send=(method,params={})=>new Promise((res,rej)=>{const i=++id;pending.set(i,{res,rej});ws.send(JSON.stringify({id:i,method,params}));});
      const evaluate=async(expr)=>{
        const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});
        if(r.exceptionDetails){
          const d=r.exceptionDetails;
          throw new Error((d.exception&&d.exception.description)||d.text);
        }
        return r.result.value;
      };
      const go=async(url,settleMs=300)=>{
        await send('Page.enable');
        await send('Page.navigate',{url});
        for(let i=0;i<100;i++){
          await sleep(100);
          try{if(await evaluate('document.readyState')==='complete')break;}catch(e){}
        }
        await sleep(settleMs);
      };
      resolve({send,evaluate,go,close:()=>ws.close()});
    };
  });
}
