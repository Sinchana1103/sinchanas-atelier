// All sounds are generated in code, so no audio files are needed.
let ctx, master, water, music;
export const musicSettings={volume:.4};
export const settings = { volume:.6 };
export function startAudio(){
  if(ctx){ ctx.resume(); startMusic(); return; }
  ctx = new (window.AudioContext||window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value=settings.volume; master.connect(ctx.destination);
  const buf = ctx.createBuffer(1, ctx.sampleRate*3, ctx.sampleRate), d=buf.getChannelData(0); let last=0;
  for(let i=0;i<d.length;i++){ last=(last+.04*(Math.random()*2-1))/1.02; d[i]=last*3; }
  const src=ctx.createBufferSource(); src.buffer=buf; src.loop=true;
  const f=ctx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=900;
  water=ctx.createGain(); water.gain.value=.05; src.connect(f).connect(water).connect(master); src.start(); startMusic();
}
export function setMusicVolume(v){ musicSettings.volume=v; if(music) music.gain.value=v*.5; }
export function startMusic(){
  if(!ctx||music) return;
  music=ctx.createGain(); music.gain.value=musicSettings.volume*.5; const lp=ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=1300; lp.connect(music); music.connect(master);
  const chords=[[146.8,220,277.2,369.99],[130.8,196,261.6,329.6],[110,164.8,220,277.2],[123.5,185,246.9,311.1]], pent=[587.3,659.3,740,880,987.8,1109], now=()=>ctx.currentTime;
  const tone=(f,t,dur,vol,type='sine')=>{ const o=ctx.createOscillator(), g=ctx.createGain(); o.type=type; o.frequency.value=f; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+dur*.4); g.gain.linearRampToValueAtTime(0,t+dur); o.connect(g).connect(lp); o.start(t); o.stop(t+dur+.1); };
  let i=0; const pad=()=>{ const t=now(); chords[i++%4].forEach(f=>{ tone(f,t,8.5,.07); tone(f*1.004,t,8.5,.05,'triangle'); }); };
  pad(); setInterval(pad,7500); setInterval(()=>{ if(Math.random()<.8) tone(pent[(Math.random()*6)|0],now(),2.6,.05); },2300);
}
export function setVolume(v){ settings.volume=v; if(master) master.gain.value=v; }
export function setWaterNearness(n){ if(water) water.gain.value=.04+.3*n; }
export function chime(notes=[523,659,784,1046]){
  if(!ctx) return;
  notes.forEach((f,i)=>{ const o=ctx.createOscillator(), g=ctx.createGain(), t=ctx.currentTime+i*.14;
    o.frequency.value=f; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.18,t+.03); g.gain.exponentialRampToValueAtTime(.001,t+1.4);
    o.connect(g).connect(master); o.start(t); o.stop(t+1.5); });
}
