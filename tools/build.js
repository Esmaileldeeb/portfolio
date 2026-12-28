/* Rebuilds the project pages, the projects index and the sitemap from projects.js:  node tools/build.js */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),{FIELDS,PROJECTS,projectUrl}=require('../projects.js'),U='https://esmaileldeeb.vercel.app';
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const nav=on=>`<nav class="nav" aria-label="Main"><b><a href="/"><img src="/favicon.svg" width="40" height="42" alt="">Esmail Eldeeb</a></b>${[['Projects','/projects/'],['Resume','/resume/'],['Play','/play/'],['Roadmap','/roadmap/'],['Consulting','/#consult']].map(([n,u])=>`<a href="${u}"${n===on?' aria-current="page"':''}>${n}</a>`).join('')}<button type="button" data-menu><i></i>Menu</button><span id="bar"></span></nav>`;
const head=({title,desc,url,img,css='',ld})=>`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${U}${url}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Esmail Eldeeb"><meta property="og:url" content="${U}${url}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${U}${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${ld?`<script type="application/ld+json">${JSON.stringify(ld)}</script>\n`:''}<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.png" type="image/png" sizes="192x192"><link rel="apple-touch-icon" href="/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&family=Figtree:wght@400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/project.css"><link rel="stylesheet" href="/nav.css">
<style>${css}</style>
</head>
<body>`;
const card=p=>`<li data-f="${p.field}"><a href="${projectUrl(p)}"><span class="pic" style="--c:${FIELDS[p.field][1]}"><img src="/img/p/${p.slug}.webp" width="900" height="600" loading="lazy" alt=""></span><h3>${esc(p.name)}</h3><em>${esc(p.tag||p.when)}</em><p>${esc(p.lead)}</p></a></li>`;
const pager=i=>{const n=PROJECTS.length,a=PROJECTS[(i+n-1)%n],b=PROJECTS[(i+1)%n],l=(p,t)=>`<a href="${projectUrl(p)}" style="--c:${FIELDS[p.field][1]}"><img src="/img/p/${p.slug}.webp" width="900" height="600" loading="lazy" alt=""><span>${t}<strong>${esc(p.name)}</strong></span></a>`;return`<nav class="pager" aria-label="More projects">${l(a,'Previous')}${l(b,'Next')}</nav>`};
const consult='<h2 style="margin-top:72px">Building something like this?</h2><p style="margin:14px 0 22px">Tell me what you’re making and I’ll help you work out the design, the parts and the next step.</p><div class="row"><a class="btn on" href="/#consult">Ask for a consultation</a><a class="btn" href="/projects/">See all projects</a></div>';
const foot='<footer>© 2026 Esmail Eldeeb, Alexandria, Egypt. The 3D models are illustrations of my projects, not their CAD files.</footer>\n<script src="/projects.js"></script>\n<script src="/nav.js"></script>';
const write=(f,s)=>{f=path.join(root,f);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s)};
PROJECTS.forEach((p,i)=>{
  if(p.page){/* hand-made page: keep its content, refresh the menu and the links at the end */const f=p.slug+'/index.html';let h=fs.readFileSync(path.join(root,f),'utf8');h=h.replace(/<nav class="nav"[\s\S]*?<\/nav>/,()=>nav()).replace(/<section class="band dark" id="next">[\s\S]*?<\/section>/,()=>`<section class="band dark" id="next"><div>${pager(i)}${consult}</div></section>`);write(f,h);return}
  const url=projectUrl(p),c=FIELDS[p.field][1],title=`${p.name} by Esmail Eldeeb`,ld={"@context":"https://schema.org","@graph":[{"@type":"CreativeWork",name:p.name,url:U+url,description:p.lead,image:`${U}/img/p/${p.slug}.jpg`,creator:{"@type":"Person","@id":U+"/#person",name:"Esmail Eldeeb",url:U+"/"}},{"@type":"BreadcrumbList",itemListElement:[["Esmail Eldeeb","/"],["Projects","/projects/"],[p.name,url]].map(([name,u],n)=>({"@type":"ListItem",position:n+1,name,item:U+u}))}]};
  write(`projects/${p.slug}/index.html`,head({title,desc:p.lead,url,img:`/img/p/${p.slug}.jpg`,ld,css:`:root{--world:${c}}`})+`
${nav('Projects')}
<main>
<section class="hero"><div><h1>${esc(p.name)}</h1>${p.tag?`<p class="tag">${esc(p.tag)}</p>`:''}<p class="lead">${esc(p.lead)}</p>
<div class="row"><button class="btn on" id="act" type="button" data-go="${esc(p.act[0])}" data-stop="${esc(p.act[1])}">${esc(p.act[1])}</button>${(p.links||[]).slice(0,1).map(l=>`<a class="btn" href="${l[1]}">${esc(l[0])}</a>`).join('')}</div>
<dl><div><dt>Built with</dt><dd>${esc(p.with)}</dd></div><div><dt>Field</dt><dd>${FIELDS[p.field][0]}</dd></div><div><dt>When</dt><dd>${esc(p.when)}</dd></div></dl></div>
<div class="stage"><img class="poster" src="/img/p/${p.slug}.webp" width="900" height="600" alt=""><canvas id="demo" tabindex="0" role="img" aria-label="3D model of ${esc(p.name)}. Drag it, or use the arrow keys, to turn it."></canvas></div></section>
<section class="band dark"><div><h2>How it works</h2><div class="trio">${p.how.map(h=>`<div><h3>${esc(h[0])}</h3><p>${esc(h[1])}</p></div>`).join('')}</div></div></section>
${(p.shots||[]).map(s=>`<section class="band"><div><figure><img src="/img/${s[0]}" width="${s[1]}" height="${s[2]}" loading="lazy" alt="${esc(s[3])}"><figcaption>${esc(s[4])}</figcaption></figure></div></section>\n`).join('')}${p.gallery?`<section class="band"><div><h2>All ten kits</h2><ul class="kits">${p.gallery.map((g,n)=>`<li><img src="/img/kits/${g[0]}.webp" width="960" height="720" loading="lazy" alt="${esc(g[1])}"><strong>${esc(g[1])}</strong><span>Grade ${n+1}</span></li>`).join('')}</ul></div></section>\n`:''}${(p.links||[]).length>1?`<section class="band" style="padding-top:0"><div class="row">${p.links.map(l=>`<a class="btn" href="${l[1]}">${esc(l[0])}</a>`).join('')}</div></section>\n`:''}<section class="band dark" id="next"><div>${pager(i)}${consult}</div></section>
</main>
${foot}
<script src="/three.min.js"></script>
<script src="/kit.js"></script>
<script src="/models.js"></script>
<script src="/viewer.js"></script>
<script>try{const v=viewer(document.getElementById('demo'),${JSON.stringify(p.model)}),b=document.getElementById('act');document.querySelector('.stage').classList.add('ready');b.onclick=()=>{b.textContent=v.toggle()?b.dataset.stop:b.dataset.go};window.__v=v}catch(e){console.error(e);document.getElementById('demo').remove();document.getElementById('act').remove()}</script>
</body>
</html>
`)});
write('projects/index.html',head({title:'Projects by Esmail Eldeeb: robots, circuit boards and machines',desc:`${PROJECTS.length} projects in robotics, electronics, health, farming and software, each with a 3D model you can turn and run.`,url:'/projects/',img:'/img/share.jpg',css:':root{--world:#081a1c}h1{margin-bottom:14px}#chips{display:flex;flex-wrap:wrap;gap:8px;margin:28px 0 36px}#chips button{min-height:44px;padding:0 16px;border-radius:6px;border:1.5px solid #2b5054;background:none;color:var(--bone);font:600 15px Figtree,sans-serif;cursor:pointer}#chips button:hover{border-color:var(--cop)}#chips [aria-pressed=true]{background:var(--cop);border-color:var(--cop);color:#1b0d04}'})+`
${nav('Projects')}
<main><section class="band" style="padding-top:120px"><div><h1>Projects</h1><p>${PROJECTS.length} finished projects. Open any of them to turn the machine around and set it running.</p>
<div id="chips" role="group" aria-label="Filter projects by field">${[['All',''],...FIELDS.map((f,i)=>[f[0],i])].map(([n,i])=>`<button type="button" data-i="${i}" aria-pressed="${i===''}">${n}</button>`).join('')}</div>
<ul class="cards" id="list">${PROJECTS.map(card).join('\n')}</ul></div></section></main>
${foot}
<script>{const c=document.getElementById('chips'),l=[...document.querySelectorAll('#list li')];const show=i=>{for(const b of c.children)b.setAttribute('aria-pressed',b.dataset.i===i);for(const x of l)x.hidden=i!==''&&x.dataset.f!==i};c.onclick=e=>{const b=e.target.closest('button');if(!b)return;const go=()=>show(b.dataset.i);document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches?document.startViewTransition(go):go()}}</script>
</body>
</html>
`);
/* home page: refresh the featured cards between the two markers */
{let h=fs.readFileSync(path.join(root,'index.html'),'utf8');const pick=['robot-dog','humanoid','auticare','drone-rover-survey','exocare','river-cleaner','cnc-mill','water-analyzer','paradox-kits'];h=h.replace(/<!--cards-->[\s\S]*?<!--\/cards-->/,()=>`<!--cards--><ul class="cards">${pick.map(s=>card(PROJECTS.find(p=>p.slug===s))).join('\n')}</ul><!--/cards-->`);write('index.html',h)}
for(const f of['resume','play','roadmap']){const q=f+'/index.html';if(fs.existsSync(path.join(root,q)))write(q,fs.readFileSync(path.join(root,q),'utf8').replace(/<nav class="nav"[\s\S]*?<\/nav>/,()=>nav(f[0].toUpperCase()+f.slice(1))))}
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/','/projects/','/resume/','/play/','/roadmap/',...PROJECTS.map(projectUrl)].map(u=>`  <url><loc>${U}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(PROJECTS.length+' projects written');
module.exports={head,nav,foot};
