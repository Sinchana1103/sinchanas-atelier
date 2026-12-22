// Keyboard, mouse and multitouch (joystick + camera drag).
export const input = { x:0, y:0, run:false, jump:false, act:false, yaw:0, pitch:.32, enabled:false, sens:1, invY:false };
const keys = {};
let stick = {x:0,y:0}, runToggle = false;

export function initInput(canvas, onEscape){
  if(matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window) document.body.classList.add('touch');
  addEventListener('keydown', e => {
    if(e.code==='Escape') return onEscape();
    if(!input.enabled) return;
    keys[e.code]=true;
    if(e.code==='Space'){ input.jump=true; e.preventDefault(); }
    if(e.code==='KeyE' && !e.repeat) input.act=true;
  });
  addEventListener('keyup', e => keys[e.code]=false);
  addEventListener('blur', releaseInput);

  let drag=null;
  canvas.addEventListener('pointerdown', e => { if(!drag){ drag={id:e.pointerId,x:e.clientX,y:e.clientY}; canvas.setPointerCapture(e.pointerId); }});
  canvas.addEventListener('pointermove', e => { if(!drag||e.pointerId!==drag.id||!input.enabled) return;
    input.yaw -= (e.clientX-drag.x)*.006*input.sens; input.pitch = Math.min(1.1, Math.max(.05, input.pitch+(e.clientY-drag.y)*.004*input.sens*(input.invY?-1:1)));
    drag.x=e.clientX; drag.y=e.clientY; });
  const end = e => { if(drag && e.pointerId===drag.id) drag=null; };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);

  const pad=document.getElementById('stick'), knob=pad.firstElementChild; let sid=null;
  const move = e => { const r=pad.getBoundingClientRect(); let x=(e.clientX-r.left-60)/50, y=(e.clientY-r.top-60)/50;
    const l=Math.hypot(x,y); if(l>1){x/=l;y/=l;} stick={x,y}; knob.style.transform=`translate(${x*36}px,${y*36}px)`; };
  pad.addEventListener('pointerdown', e => { sid=e.pointerId; pad.setPointerCapture(sid); move(e); });
  pad.addEventListener('pointermove', e => { if(e.pointerId===sid) move(e); });
  const stop = () => { sid=null; stick={x:0,y:0}; knob.style.transform=''; };
  pad.addEventListener('pointerup', stop); pad.addEventListener('pointercancel', stop);

  const tap=(id,fn)=>document.getElementById(id).addEventListener('pointerdown', e=>{e.preventDefault();fn(e.currentTarget);});
  tap('jumpBtn', ()=>input.jump=true);
  tap('actBtn', ()=>input.act=true);
  tap('runBtn', b=>{ runToggle=!runToggle; b.classList.toggle('on',runToggle); });
  document.getElementById('prompt').addEventListener('click', ()=>input.act=true);
}
export function releaseInput(){ for(const k in keys) keys[k]=false; stick={x:0,y:0}; input.jump=input.act=false; document.querySelector('#stick i').style.transform=''; }
export function readMove(){
  if(!input.enabled){ input.x=input.y=0; return; }
  const k=(a,b)=>keys[a]||keys[b]?1:0;
  input.x = k('KeyD','ArrowRight')-k('KeyA','ArrowLeft') || stick.x;
  input.y = k('KeyW','ArrowUp')-k('KeyS','ArrowDown') || -stick.y;
  input.run = keys.ShiftLeft || keys.ShiftRight || runToggle || Math.hypot(stick.x,stick.y)>.95;
}
