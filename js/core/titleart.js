// Draws the dark leaves, hanging vines and ground flowers that frame the title screen.
const NS='http://www.w3.org/2000/svg';
let seed=5; const r=()=>(seed=(seed*16807)%2147483647)/2147483647, pick=a=>a[(r()*a.length)|0];
function el(parent,name,attrs){ const e=document.createElementNS(NS,name); for(const k in attrs) e.setAttribute(k,attrs[k]); parent.appendChild(e); return e; }
function leaf(g,x,y,len,ang,fill){ const w=len*.32; el(g,'path',{d:`M0 0C${len*.3} ${-w} ${len*.72} ${-w} ${len} 0C${len*.72} ${w} ${len*.3} ${w} 0 0Z`,fill,transform:`translate(${x} ${y}) rotate(${ang})`}); }
function fan(g,x,y,count,len,from,to,cols){ for(let i=0;i<count;i++) leaf(g,x+(r()-.5)*40,y+(r()-.5)*40,len*(.6+r()*.7),from+(to-from)*r(),pick(cols)); }
function vine(g,x,len,cols){ const sway=(r()-.5)*90; el(g,'path',{d:`M${x} -10C${x+sway} ${len*.35} ${x-sway} ${len*.7} ${x+sway*.4} ${len}`,stroke:'#0c2a20',fill:'none','stroke-width':3});
  for(let i=1;i<=9;i++){ const t=i/9, px=x+sway*Math.sin(t*3.1)*.5, py=t*len; leaf(g,px,py,26+r()*18,(i%2?30:150)+(r()-.5)*40,pick(cols)); } }
export function drawTitleArt(){
  const f=document.getElementById('foliage'), flowers=document.getElementById('baseflowers'); if(!f||f.childElementCount) return;
  const dark=['#04140f','#06201a','#0a2b20','#0d3324'], mid=['#0e3b2a','#14502f','#1c5e34','#2a6b35'];
  const back=el(f,'g',{opacity:.9}); fan(back,1450,80,18,150,150,240,mid); fan(back,120,60,16,140,-60,40,mid);
  const g=el(f,'g',{});
  for(const [x,y,from,to] of [[40,40,-30,70],[300,-10,40,150],[900,-20,60,130],[1360,-10,100,200],[1580,200,120,260],[1590,520,140,230],[20,800,-90,0],[220,930,-120,-40],[1500,900,200,290],[1180,950,210,260],[6,330,-40,40]])
    fan(g,x,y,26,190,from,to,dark);
  for(const x of [90,260,430,640,1080,1250,1460]) vine(g,x,170+r()*200,dark.concat(mid));
  if(!flowers||flowers.childElementCount) return;
  const cols=['#ff4fb0','#a65bf0','#ff8a2a','#ffffff','#7fa7ff','#ffd23d','#ff7a9c'];
  for(let i=0;i<46;i++){ const x=10+r()*540, y=96+r()*44, s=7+r()*9, c=pick(cols);
    el(flowers,'path',{d:`M${x} ${y} q${(r()-.5)*8} -${s*1.8} 0 -${s*2.6}`,stroke:'#2d6a2c','stroke-width':2,fill:'none'});
    for(let k=0;k<6;k++){ const a=k*60; el(flowers,'ellipse',{cx:x,cy:y-s*2.6-s*.7,rx:s*.28,ry:s*.7,fill:c,transform:`rotate(${a} ${x} ${y-s*2.6})`}); }
    el(flowers,'circle',{cx:x,cy:y-s*2.6,r:s*.28,fill:'#ffe27a'}); }
  const gr=el(flowers,'g',{}); for(let i=0;i<30;i++) leaf(gr,r()*560,150,40+r()*30,-90+(r()-.5)*80,pick(['#1d5a2a','#2f7a33','#0f3d26','#4c9a3a']));
}
