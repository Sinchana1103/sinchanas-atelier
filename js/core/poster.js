// Illustrated key-art for the title screen: layered landscape that drifts with the pointer.
const NS='http://www.w3.org/2000/svg';
let seed=21; const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
const svg=(cls,inner)=>{ const s=document.createElementNS(NS,'svg'); s.setAttribute('viewBox','0 0 1600 900'); s.setAttribute('preserveAspectRatio','xMidYMid slice'); s.setAttribute('class','layer '+cls); s.innerHTML=inner; return s; };
const ridge=(y,amp,step,fill,seg=0)=>{ let d=`M-50 900 L-50 ${y}`; for(let x=-50;x<=1650;x+=step) d+=` L${x} ${y-r()*amp-Math.sin(x/(180+seg))*amp*.6}`; return `<path d="${d} L1650 900Z" fill="${fill}"/>`; };
const pine=(x,y,h,fill)=>{ const w=h*.38; let d=''; for(let i=0;i<4;i++){ const yy=y-h*(i/4), ww=w*(1-i*.2); d+=`M${x-ww} ${yy} L${x} ${yy-h*.42} L${x+ww} ${yy}Z`; } return `<path d="${d}" fill="${fill}"/><rect x="${x-2}" y="${y}" width="4" height="${h*.1}" fill="${fill}"/>`; };
const cloud=(x,y,s,o)=>`<g opacity="${o}" fill="#fff6e6">${[[0,0,60],[50,-14,52],[100,2,58],[40,12,50],[84,14,46]].map(([a,b,c])=>`<ellipse cx="${x+a*s}" cy="${y+b*s}" rx="${c*s}" ry="${c*s*.5}"/>`).join('')}</g>`;
export function drawPoster(){
  const host=document.getElementById('poster'); if(!host||host.childElementCount) return;
  const defs=`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fa9c4"/><stop offset=".45" stop-color="#9fd6c8"/><stop offset=".75" stop-color="#f6e2a8"/><stop offset="1" stop-color="#f8c98a"/></linearGradient>
  <radialGradient id="sun"><stop offset="0" stop-color="#fffbe0"/><stop offset=".3" stop-color="#ffe9a8" stop-opacity=".7"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
  <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2d0" stop-opacity="0"/><stop offset="1" stop-color="#fff2d0" stop-opacity=".75"/></linearGradient>
  <linearGradient id="fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9fbff"/><stop offset="1" stop-color="#e9fbff" stop-opacity="0"/></linearGradient></defs>`;
  host.appendChild(svg('l0',defs+`<rect width="1600" height="900" fill="url(#sky)"/><circle cx="980" cy="430" r="420" fill="url(#sun)"/>`+cloud(160,150,1.6,.85)+cloud(1150,110,2,.8)+cloud(620,260,1.2,.6)+cloud(1420,330,1.4,.7)
    +`<g fill="#fff" opacity=".9">${Array.from({length:7},()=>`<path d="M${200+r()*1200} ${120+r()*200}q10 -9 20 0q10 -9 20 0" stroke="#fff" fill="none" stroke-width="2"/>`).join('')}</g>`));
  host.appendChild(svg('l1',ridge(560,90,40,'#8fc9c4',150)+ridge(610,70,34,'#6fb4b0',120)+`<rect y="520" width="1600" height="380" fill="url(#mist)"/>`));
  // floating island with waterfall and a lone tree
  host.appendChild(svg('l2',`<g transform="translate(1030 250)"><path d="M-190 40 Q-120 0 0 -6 Q130 0 200 40 Q150 150 70 230 Q20 300 -10 330 Q-50 250 -120 160 Q-170 100 -190 40Z" fill="#46766e"/><path d="M-190 40 Q-120 -10 0 -16 Q130 -10 200 40 Q100 20 0 18 Q-110 20 -190 40Z" fill="#7bbf4a"/>
   <rect x="-30" y="30" width="34" height="270" fill="url(#fall)" opacity=".9"/><path d="M0 -6 q-4 -60 -14 -110 M0 -6 q4 -50 18 -96" stroke="#3a2e2a" stroke-width="7" fill="none"/>
   <g fill="#2f7a46"><ellipse cx="-14" cy="-130" rx="54" ry="30"/><ellipse cx="22" cy="-106" rx="46" ry="26"/><ellipse cx="-44" cy="-100" rx="40" ry="22"/></g>
   <g fill="#fff" opacity=".7"><ellipse cx="0" cy="330" rx="70" ry="16"/></g></g>`));
  let m=''; for(let i=0;i<46;i++) m+=pine(i*36-20+r()*20,660+r()*20,90+r()*70,'#3f8a78');
  host.appendChild(svg('l3',ridge(640,60,30,'#4f9b82',100)+m+`<rect y="560" width="1600" height="340" fill="url(#mist)" opacity=".7"/>`));
  let f=''; for(let i=0;i<30;i++) f+=pine(i*60+r()*40,760+r()*30,150+r()*110,'#1f5c52');
  host.appendChild(svg('l4',ridge(740,70,26,'#2c7a56',90)+f));
  // foreground: cliff with the explorer, framing trees and leaves
  const leaves=(cx,cy,n,sp,col)=>Array.from({length:n},()=>{ const a=(r()*360)|0, l=60+r()*90; return `<path d="M0 0C${l*.3} ${-l*.18} ${l*.7} ${-l*.18} ${l} 0C${l*.7} ${l*.18} ${l*.3} ${l*.18} 0 0Z" fill="${col[(r()*col.length)|0]}" transform="translate(${cx+(r()-.5)*sp} ${cy+(r()-.5)*sp}) rotate(${a})"/>`; }).join('');
  host.appendChild(svg('l5',`<path d="M-50 900 L-50 640 Q120 600 260 596 Q420 592 560 640 Q640 668 700 760 L760 900Z" fill="#12362f"/><path d="M-50 640 Q120 600 260 596 Q420 592 560 640 Q420 622 260 624 Q100 628 -50 668Z" fill="#4c9a3c"/>
   <g transform="translate(400 596)"><path d="M-14 0 l-6 -70 q20 -14 40 0 l-4 70z" fill="#10242a"/><circle cx="0" cy="-92" r="15" fill="#10242a"/><circle cx="-4" cy="-112" r="8" fill="#10242a"/>
   <path d="M18 -72 q60 -30 130 -4 q-50 6 -92 28 q-14 -8 -38 -2z" fill="#d8402f"/><path d="M-8 -66 q-30 20 -48 56 q24 -10 52 -14z" fill="#d8402f" opacity=".9"/><path d="M-12 0v38M12 0v38" stroke="#10242a" stroke-width="12"/></g>`
   +leaves(70,60,26,260,['#06201b','#0a2c22','#0f3a2a'])+leaves(1540,80,28,300,['#06201b','#0a2c22','#0f3a2a'])+leaves(1500,760,22,300,['#071f1a','#0c3024'])
   +`<path d="M1380 -20 q-30 300 -10 560 M1500 -20 q-10 260 20 520" stroke="#06201b" stroke-width="34" fill="none"/>`
   +Array.from({length:7},(_,i)=>`<path d="M${120+i*60} -10 q${(r()-.5)*70} 140 ${(r()-.5)*40} ${180+r()*160}" stroke="#0a2c22" stroke-width="3" fill="none"/>`).join('')));
  const dots=document.createElement('div'); dots.className='motes'; dots.innerHTML=Array.from({length:34},()=>`<i style="left:${r()*100}%;top:${r()*100}%;animation-delay:${-r()*12}s;animation-duration:${9+r()*10}s"></i>`).join(''); host.appendChild(dots);
  const depth=[.004,.01,.016,.024,.034,.05]; let tx=0,ty=0,cx=0,cy=0;
  addEventListener('pointermove',e=>{ tx=e.clientX/innerWidth-.5; ty=e.clientY/innerHeight-.5; });
  (function tick(){ cx+=(tx-cx)*.06; cy+=(ty-cy)*.06; const t=performance.now()/4000;
    host.querySelectorAll('.layer').forEach((el,i)=>{ el.style.transform=`translate(${(-cx*depth[i]*1600+Math.sin(t+i)*2).toFixed(1)}px,${(-cy*depth[i]*900).toFixed(1)}px) scale(1.06)`; });
    requestAnimationFrame(tick); })();
}
