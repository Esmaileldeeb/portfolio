/* The full-screen menu, card tilt, and the picture that carries over from a card to its page. */
{
const pages=[['Home','/'],['Projects','/projects/'],['Resume','/resume/'],['Play','/play/'],['Roadmap','/roadmap/'],['Consulting','/#consult'],['Contact','/#contact']],here=location.pathname;
const d=document.createElement('dialog');d.id='menu';d.setAttribute('aria-label','Menu');
d.innerHTML=`<button class="x" type="button">Close</button><div><nav class="pg" aria-label="Pages">${pages.map(([n,u])=>`<a href="${u}"${u===here?' aria-current="page"':''}>${n}</a>`).join('')}</nav><div><input type="search" placeholder="Find a project" aria-label="Find a project"><ul>${PROJECTS.map(p=>`<li data-q="${(p.name+' '+p.with+' '+FIELDS[p.field][0]).toLowerCase().replace(/"/g,'')}"><a href="${projectUrl(p)}"><img loading="lazy" src="/img/p/${p.slug}.webp" width="900" height="600" alt="" style="--c:${FIELDS[p.field][1]}">${p.name}</a></li>`).join('')}</ul><p hidden>No project matches that. Try a part, such as ESP32 or camera.</p></div></div>`;
document.body.append(d);const q=d.querySelector('input'),li=[...d.querySelectorAll('li')];
q.oninput=()=>{let n=0;const v=q.value.trim().toLowerCase();for(const l of li){l.hidden=!l.dataset.q.includes(v);l.style.display=l.hidden?'none':'';n+=!l.hidden}d.querySelector('p').hidden=n>0};
d.querySelector('.x').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target.closest('a'))d.close()});
for(const b of document.querySelectorAll('[data-menu]'))b.onclick=()=>{d.showModal();if(matchMedia('(hover:hover)').matches)q.focus()};
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const a=e.target.closest?.('.cards a');if(!a)return;const r=a.getBoundingClientRect();a.style.setProperty('--x',((e.clientX-r.left)/r.width-.5).toFixed(3));a.style.setProperty('--y',((e.clientY-r.top)/r.height-.5).toFixed(3))});
document.addEventListener('click',e=>{const a=e.target.closest?.('.cards a,.pager a');if(!a)return;for(const s of document.querySelectorAll('.stage'))s.style.viewTransitionName='none';const i=a.querySelector('img');if(i)i.style.viewTransitionName='stage'});
addEventListener('pageshow',e=>{if(e.persisted)for(const i of document.querySelectorAll('.cards img,.pager img'))i.style.viewTransitionName=''});
}
