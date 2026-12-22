import {profile} from '../../data/profile.js';
import {skills} from '../../data/skills.js';
import {gallery} from '../../data/gallery.js';
import {input, releaseInput} from './input.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const list = a => a.length ? `<ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>` : '';
const section = (h, v) => v && v.length ? `<h3>${h}</h3>${Array.isArray(v)?list(v):`<p>${esc(v)}</p>`}` : '';

export function open(html){ $('content').innerHTML=html; $('modal').hidden=false; input.enabled=false; releaseInput(); $('close').focus(); }
export function close(){ $('modal').hidden=true; input.enabled=!$('hud').hidden; }
export const isOpen = () => !$('modal').hidden;
$('close').onclick = close;

let timer;
export function toast(t, ms=4500){ const el=$('toast'); el.textContent=t; el.style.opacity=1; clearTimeout(timer); timer=setTimeout(()=>el.style.opacity=0, ms); }

export const showAbout = () => open(`<h2>About me</h2>${profile.about.map(p=>`<p>${esc(p)}</p>`).join('')}`
  + section('Introduction',profile.introduction)+section('Interests',profile.interests)
  + section('Hobbies',profile.hobbies)+section('Creative background',profile.creativeBackground));

export const showSkills = name => open((name?[name]:Object.keys(skills)).map(k=>
  `<h2>${esc(k)}</h2><div class="cards">${skills[k].map(s=>`<div class="card">${esc(s)}</div>`).join('')}</div>`).join(''));

const link = (url, label) => url ? `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>` : '';
export function showProject(p){
  const body = section('Problem',p.problem)+section('Features',p.features)+section('Technologies',p.technologies)+section('My contribution',p.contribution)
    + p.screenshots.map(s=>`<img src="${esc(s)}" alt="${esc(p.title)} screenshot">`).join('')
    + (p.preview ? (/\.(mp4|webm)$/i.test(p.preview)?`<video src="${esc(p.preview)}" controls style="max-width:100%"></video>`:`<img src="${esc(p.preview)}" alt="preview">`) : '');
  open(`<h2>${esc(p.title)}</h2>${p.description?`<p>${esc(p.description)}</p>`:''}${body || (p.description?'':'<p><i>Details coming soon.</i></p>')}<p>${link(p.github,'GitHub')}${link(p.demo,'Live demo')}</p>`);
}

export function showGallery(i){
  if(!gallery.length) return open(`<h2>The Artist's Sanctuary</h2><p><i>Sinchana's artwork will be displayed here soon.</i></p>`);
  if(i===undefined){
    const cats=[...new Set(gallery.map(a=>a.category))];
    open(`<h2>The Artist's Sanctuary</h2>`+cats.map(c=>`<h3>${esc(c)}</h3><div class="cards">${gallery.map((a,n)=>a.category!==c?'':
      `<button class="card" data-art="${n}"><img src="${esc(a.file)}" alt="">${esc(a.title)}</button>`).join('')}</div>`).join(''));
  } else {
    const a=gallery[i], n=gallery.length;
    open(`<h2>${esc(a.title)}</h2><div class="zoom"><img src="${esc(a.file)}" alt="${esc(a.title)}"></div>
      <p>${[a.medium,a.date].filter(Boolean).map(esc).join(' · ')}</p><p>${esc(a.description||'')}</p>
      <button class="btn" data-art="${(i+n-1)%n}">‹ Previous</button><button class="btn" data-art="">All art</button><button class="btn" data-art="${(i+1)%n}">Next ›</button>`);
  }
}
$('content').addEventListener('click', e => {
  const b=e.target.closest('[data-art]'); if(b) return showGallery(b.dataset.art===''?undefined:+b.dataset.art);
  if(e.target.closest('.zoom')) e.target.closest('.zoom').classList.toggle('in');
});

export async function showResume(){
  const ok = await fetch(profile.resume,{method:'HEAD'}).then(r=>r.ok).catch(()=>false);
  open(`<h2>The Memory Hall</h2>`+section('Education',profile.education)
    +`<h3>Technical skills</h3>${Object.entries(profile.technicalSkills).map(([k,v])=>`<p><b>${esc(k)}:</b> ${esc(v)}</p>`).join('')}`
    +(ok?`<p><a class="btn" href="${esc(profile.resume)}" download>DOWNLOAD RESUME</a></p>`:`<p><i>The downloadable resume will be added soon.</i></p>`));
}

export const showCredits = () => open(`<h2>Credits</h2>
<p><b>Sinchana's Atelier</b> — design and development by Sinchana HD.</p>
<p><b>Character and animations:</b> Kachujin G Rosales model with Idle, Walking, Running, Swimming, Treading Water and Swimming To Edge animations, from Adobe Mixamo.</p>
<p><b>Music and sound:</b> the ambient music and sound effects are generated in code for this game.</p>
<p><b>Scenery:</b> forest, bamboo, bridges, boat, lotus and flames are original models made in code. Pond plants:
<a href="https://sketchfab.com/3d-models/pond-assets-71282c6de3c8434a9fbec67c85804fd1" target="_blank" rel="noopener">Pond assets</a> by Mariia Melnik (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>; resized for the web).</p>
<p><b>Fonts:</b> Amatic SC by Vernon Adams and Cormorant Garamond by Christian Thalmann (SIL Open Font License). The lettering is a close match to the reference style, not the original font.</p>
<p><b>Built with</b> Three.js (MIT licence).</p>`);
