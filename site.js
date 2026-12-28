/* Resume, teaching, roadmap and consultation content for every page that needs it. */
{
/* ---------- CONTENT: edit these lists to update the site ---------- */
const JOBS=[
["2025 to now","Founder and CEO","Paradox Academy, Alexandria",["Founded an academy that teaches robotics, embedded systems and AI through hands-on projects.","Designed a line of 10 kits with 62 printable parts, firmware, a bilingual learning platform and a Windows app.","Wrote the catalog, kit datasheets and student manuals."]],
["Jan 2021 to now","FLL coach, formerly CTO","Techno Kids / Techno Future, Alexandria",["Coach FIRST LEGO League teams in robot design, programming and strategy.","As CTO, built a six-track curriculum for 200+ students and managed 8+ instructors.","Took student teams to 10+ competitions, and ran operations for 50+ international teams at the TechnoXian World Robotics Championship in India."]],
["Dec 2023 to Apr 2025","Quality Manager","STEM Zone, Egypt",["Built an ISO-aligned quality management system across every department.","Ran audits and set up corrective-action procedures.","Trained 15+ technical and administrative staff."]]];
const LEAD=[["Head of Robotics, IEEE Pharos University","Mar 2025 to Mar 2026. Ran workshops for 100+ students and mentored 40+ members."],["Technical Judge, Bibliotheca Alexandrina","Feb 2023 to Aug 2025. Judged 5+ STEM and robotics competitions."],["Head of Robotics, Google Developer Student Club","Jan 2023 to May 2024. Hands-on workshops for 60+ members."],["Head of Robotics, Hult Prize at Pharos University","Jan to Jul 2024. Guided teams building social-impact technology."]];
const SKILLS=[["Embedded systems","C and C++, ESP32 and ESP32-S3, Arduino, AVR, Raspberry Pi, SPI, I²C, UART"],["Electronics and PCB","KiCad, EasyEDA, schematic and layout, Gerbers and BOM, sensor front ends, power design"],["Robotics and motion","Inverse kinematics, servo control, GRBL and G-code, stepper drives, ROVs, drones, basic ROS"],["Mechanical design","Fusion 360, OpenSCAD, Tinkercad, 3D printing, CNC machining, rapid prototyping"],["AI and computer vision","Python, OpenCV, YOLOv8, MediaPipe, TensorFlow and Keras, scikit-learn"],["Software","React, Three.js, Node.js, Flask, FastAPI, PySide6, MySQL, Git, MATLAB"]];
const AWARDS=[["2nd place, IEEE Region 8 Humanitarian Hackathon","Kraków, Poland, 2026, with FarmBot CNC"],["Finalist, RoboRAVE International","Japan, with AutiCare"],["Lawrence Institute certification, USA","Smart Farming and Desert Agriculture project"],["Operations Manager, TechnoXian World Robotics Championship","India"],["Coach and mentor","FIRST LEGO League, Robofest, MATE ROV, SeaPerch, RoboRAVE"]];
const EDU=[["B.Sc. Computer Science, Pharos University in Alexandria","2022 to 2027 (expected). GPA 3.4 out of 4.0."],["Arabic and English","Native Arabic, professional working English"]];
const KITS=[["Paradox Bee","Arduino Nano"],["Circuit Garden","Circuit tiles, no code"],["Light and Sound Lab","Arduino Nano"],["Robo-Pet","Arduino Nano"],["Explorer Rover","Arduino Nano"],["Weather and Garden Station","Arduino Nano"],["Smart Home","ESP32"],["Robotic Arm","ESP32"],["Self-Driving Car","ESP32"],["Vision AI Sorter","ESP32"]];
const HELP=[["Robotics and motion","Choosing motors and drivers, robot arms, rovers, walking robots and ROVs"],["Circuit boards and electronics","Schematics, PCB layout, power, and faults you can’t find"],["Firmware and IoT","ESP32, Arduino and Raspberry Pi code, sensors and dashboards"],["CAD, 3D printing and CNC","Enclosures, mechanisms and parts ready to print or cut"],["AI and computer vision","Detection and classification that runs on small hardware"],["Competitions and STEM programs","Team coaching, robot strategy and curriculum design"]];

/* Roadmap. GOALS: name, letter. ROAD: title, why, what to build, your example, hardest starting level that still needs it (0 new, 1 used Arduino, 2 built something), goals it belongs to */
const GOALS=[["A robot that moves","r"],["A circuit board","p"],["A smart device","i"],["A machine that sees","v"],["A competition team","c"]];
const LEVELS=["I’m new to this","I’ve used an Arduino","I’ve built a robot or device"];
const ROAD=[
["Circuits on a breadboard","Voltage, current and resistors make sense once you can touch them.","a lamp with a switch, then a dimmer.","",0,"rpivc"],
["Your first Arduino code","Inputs, outputs, loops and conditions. That’s enough to make things react.","a traffic light with a button for people to cross.","",0,"rpivc"],
["Sensors that make decisions","A robot is only as good as what it can measure.","a parking alarm that beeps faster as you get closer.","",1,"rpivc"],
["CAD and 3D printing","Design your own parts so you’re not stuck with what the shop has.","a case where the board, the screws and the cables all fit.","3-axis CNC mill",1,"rpc"],
["Motors and power","Drivers, batteries and why a robot resets when its wheels start.","a two-wheel base that drives, turns and stops cleanly.","Explorer Rover kit",1,"rc"],
["ESP32 and Wi-Fi","Put your project on the network and control it from a phone.","a web page that shows a sensor and switches a lamp.","Smart home system",1,"riv"],
["Reading the rules","Points come from strategy first and the robot second.","a mission plan that ranks every task by points and risk.","",2,"c"],
["Feedback control","Measure the error, correct it, repeat.","a rover that holds a straight line when you push it.","Humanoid robot",2,"rc"],
["Inverse kinematics","Tell the foot or the gripper where to go and let the maths move the joints.","one leg or arm that reaches the point you ask for.","Robot dog",2,"r"],
["Schematics in KiCad","Draw the circuit properly before you draw the board.","the schematic of something you already have on a breadboard.","",2,"pi"],
["Laying out the board","Placement, traces, ground and vias. Try the routing puzzle on the Play page first.","a small two-layer sensor board.","Neper’s Eye sensor board",2,"p"],
["Order, solder and test","The first board always teaches you something.","your own board, powered up and tested one section at a time.","",2,"p"],
["Data and alerts","A device is useful when somebody acts on what it says.","a live dashboard that warns you before something goes wrong.","Flood early-warning system",2,"i"],
["Python for machines","Read files, talk to a serial port and control hardware from a computer.","a script that logs a sensor and draws the graph.","",2,"v"],
["Seeing with OpenCV","Find colors, shapes and movement before you reach for AI.","a camera that follows a colored ball.","Pothole camera",2,"v"],
["Train a model and run it small","Collect pictures, train, then test on ones the model has never seen.","a sorter that recognizes three objects on a Raspberry Pi.","Plant disease detection",2,"v"],
["Reliability","A robot that works once isn’t ready.","ten good runs in a row, with every failure written down.","Team Veg",2,"c"],
["Solve one real problem","Find one person with a problem, and build something they’ll keep using.","the project you’ll be proud to show.","FarmBot CNC",2,"rpivc"]];
const $=i=>document.getElementById(i),two=a=>a.map(([b,s])=>`<li><b>${b}</b><span>${s}</span></li>`).join('');
if($('jobs')){$('jobs').innerHTML=JOBS.map(j=>`<div class="job"><time>${j[0]}</time><div><h3>${j[1]}</h3><h4>${j[2]}</h4><ul>${j[3].map(x=>`<li>${x}</li>`).join('')}</ul></div></div>`).join('');
$('lead').innerHTML=two(LEAD);$('skills').innerHTML=two(SKILLS);$('awards').innerHTML=two(AWARDS);$('edu').innerHTML=two(EDU);}
if($('help'))$('help').innerHTML=two(HELP);
if($('kits'))$('kits').innerHTML=KITS.map((k,i)=>`<li><b>${i+1}</b><strong>${k[0]}</strong><span>${k[1]}</span></li>`).join('');
if($('topic'))$('topic').innerHTML=[...HELP.map(h=>h[0]),"Something else"].map(t=>`<option>${t}</option>`).join('');

const copy=async(t,btn)=>{const was=btn.dataset.t||(btn.dataset.t=btn.textContent);try{await navigator.clipboard.writeText(t);btn.textContent="Copied"}catch{btn.textContent="Couldn’t copy"}setTimeout(()=>btn.textContent=was,1800)};
const text=()=>`Hi Esmail, I'd like a consultation.\n${$('who').value.trim()?`Name: ${$('who').value.trim()}\n`:''}Topic: ${$('topic').value}\nStage: ${$('phase').value}${$('more').value.trim()?`\n\n${$('more').value.trim()}`:''}`;
if($('ask')){const sync=()=>{$('msg').textContent=text();$('wa').href='https://wa.me/201120067328?text='+encodeURIComponent(text())};
$('ask').addEventListener('input',sync);$('ask').addEventListener('change',sync);$('ask').onsubmit=e=>e.preventDefault();$('cp').onclick=e=>copy(text(),e.currentTarget);sync();}
if($('goal')){let goal=0,level=0;const road=()=>ROAD.filter(s=>s[4]>=level&&s[5].includes(GOALS[goal][1]));
const plan=()=>{const pick=(id,a,on)=>$(id).innerHTML=a.map((n,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===on}">${n}</button>`).join('');pick('goal',GOALS.map(g=>g[0]),goal);pick('level',LEVELS,level);
$('steps').innerHTML=road().map(s=>`<li><i></i><h4>${s[0]}</h4><p>${s[1]}</p><p><b>Build:</b> ${s[2]}</p>${s[3]?`<small>My example: ${s[3]}</small>`:''}</li>`).join('');$('rsay').textContent=`${road().length} steps, ending with a real project.`};
$('goal').onclick=$('level').onclick=e=>{const b=e.target.closest('button');if(!b)return;const w=e.currentTarget;if(w.id==='goal')goal=+b.dataset.i;else level=+b.dataset.i;plan();w.children[b.dataset.i].focus()};plan();
$('cproad').onclick=e=>copy(`My robotics roadmap: ${GOALS[goal][0]}\n\n`+road().map((s,i)=>`${i+1}. ${s[0]}\n   Build: ${s[2]}`).join('\n')+'\n\nBy Esmail Eldeeb, https://esmaileldeeb.vercel.app/roadmap/',e.currentTarget);}
const sec=(t,a)=>`\n${t.toUpperCase()}\n`+a.map(([b,s])=>`${b}: ${s}`).join('\n')+'\n';
if($('copycv'))$('copycv').onclick=e=>copy(`ESMAIL ELDEEB\nRobotics and embedded systems engineer. Founder and CEO of Paradox Academy.\nAlexandria, Egypt | +20 112 006 7328 | esmail@paradoxacademy.org | linkedin.com/in/esmail-eldeeb-8996ab17a | github.com/Esmaileldeeb\n\nEXPERIENCE\n`+JOBS.map(j=>`${j[1]}, ${j[2]} (${j[0]})\n${j[3].map(x=>'- '+x).join('\n')}`).join('\n\n')+'\n'+sec('Leadership and judging',LEAD)+sec('Skills',SKILLS)+sec('Awards and competitions',AWARDS)+sec('Selected projects',[["FarmBot CNC","Gantry farming robot. 2nd place, IEEE Region 8 Humanitarian Hackathon, 2026."],["Humanoid robot","18 degrees of freedom, inverse kinematics, IMU balance."],["Neper's Eye sensor board","114-part KiCad design that measures 7 heavy metals in crops."],...PROJECTS.filter(p=>!['farmbot','humanoid','neper-eye'].includes(p.slug)).map(p=>[p.name,p.lead])])+sec('Education and languages',EDU),e.currentTarget);
}
