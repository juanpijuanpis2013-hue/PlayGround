import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import './style.css';

const root=document.querySelector('#game-root');
root.innerHTML=`<div class="game"><div id="stage"></div><div class="hud">
  <div class="topbar"><div class="brand"><div class="brand-mark">A</div><div class="brand-copy">APEX MOTORSPORT<span>ENDLESS / NIGHT RUN</span></div></div><div class="race-stats"><div class="stat"><div class="stat-label">Distance</div><div class="stat-value"><b id="distance">0.0</b> <small>KM</small></div></div><div class="stat"><div class="stat-label">Score</div><div class="stat-value" id="score">000000</div></div></div></div>
  <div class="center-alert" id="police"><div class="alert-title">PURSUIT</div><div class="alert-sub">LOSE THE TAIL</div></div>
  <div class="bottom"><div><div class="speed-block"><div class="speed-number" id="speed">000</div><div><div class="speed-unit">KM/H</div><div class="speed-label">VELOCITY</div></div></div><div class="speed-meter"><div class="speed-fill" id="speedfill"></div></div><div class="meter-caption">MAX PERFORMANCE</div></div><div class="combo-wrap" id="combo"><div class="combo-label">NEAR MISS</div><div class="combo-value" id="comboText">×2</div></div><div class="right-ui"><div class="nitro-ui"><div class="nitro-head"><span><i class="nitro-icon">ϟ</i>NITRO</span><span id="nitroPct">72%</span></div><div class="nitro-track"><div class="nitro-level" id="nitrobar"></div></div></div></div></div>
  <div class="touch-hint" id="hint">DRAG TO STEER&nbsp;&nbsp;·&nbsp;&nbsp;HOLD LEFT TO DRIFT&nbsp;&nbsp;·&nbsp;&nbsp;HOLD RIGHT FOR NITRO</div>
</div><div class="touch-zone left" id="leftzone"></div><div class="touch-zone right" id="rightzone"></div><div class="toast" id="toast"></div><div class="flash" id="flash"></div><div class="landscape-label" id="citylabel">WELCOME TO THE GRID</div>
<div class="screen" id="start"><div class="panel"><div class="eyebrow">A NEW ROAD. NO FINISH LINE.</div><h1 class="title">MIDNIGHT<span>RUNNER</span></h1><p class="description">One machine. A road that never ends. Push your GT3 RS through the mountain pass and into the electric pulse of the city. Don't let them catch you.</p><div class="controls"><div class="control"><span class="key">← →</span> STEER</div><div class="control"><span class="key">SHIFT</span> NITRO</div><div class="control"><span class="key">SPACE</span> DRIFT</div></div><button class="primary" id="startbtn">START YOUR ENGINE&nbsp;&nbsp; ↗</button><div class="record">PERSONAL BEST&nbsp;&nbsp; <strong id="bestStart">000000</strong></div></div></div>
<div class="screen hidden" id="end"><div class="panel gameover"><div class="eyebrow">RUN COMPLETE / PURSUIT ENDED</div><h2 class="title">GAME<span>OVER</span></h2><p class="description">The road keeps moving. Your run doesn't have to end here.</p><div class="result-row"><div><div class="result-label">FINAL SCORE</div><div class="result-val" id="finalScore">000000</div></div><div><div class="result-label">DISTANCE</div><div class="result-val" id="finalDistance">0.0 KM</div></div></div><button class="primary" id="restartbtn">RUN IT BACK&nbsp;&nbsp; ↗</button><div class="record">PERSONAL BEST&nbsp;&nbsp; <strong id="bestEnd">000000</strong></div></div></div></div>`;

const stage=document.querySelector('#stage');
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.1,700);
camera.position.set(0,5.3,14); camera.lookAt(0,1,-7);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;renderer.outputColorSpace=THREE.SRGBColorSpace;stage.appendChild(renderer.domElement);
const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;pmrem.dispose();
scene.background=new THREE.Color('#df8b70');scene.fog=new THREE.FogExp2('#cf8170',.006);
const hemi=new THREE.HemisphereLight(0xb9d8ee,0x3c302e,2.1);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffdfb2,3.8);sun.position.set(-25,38,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const fill=new THREE.DirectionalLight(0x71b9ff,1.7);fill.position.set(18,9,-14);scene.add(fill);
const mat=(color,rough=.45,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const roadMat=mat('#20252a',.26,.33),lineMat=mat('#f3e8cc',.42,.05),railMat=mat('#85939b',.26,.75),darkMat=mat('#080b0f',.36,.1);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(500,700),mat('#49534a',.95));ground.rotation.x=-Math.PI/2;ground.position.set(0,-.12,-260);scene.add(ground);
const road=new THREE.Mesh(new THREE.PlaneGeometry(14,700),roadMat);road.rotation.x=-Math.PI/2;road.position.set(0,0,-260);road.receiveShadow=true;scene.add(road);
const shoulderMat=mat('#b9b4a1',.8);for(const x of [-7.3,7.3]){const sh=new THREE.Mesh(new THREE.BoxGeometry(.55,.08,700),shoulderMat);sh.position.set(x,-.01,-260);scene.add(sh)}
const laneLines=[];for(let i=0;i<38;i++){for(const x of [-2.32,2.32]){const m=new THREE.Mesh(new THREE.BoxGeometry(.11,.025,5.2),lineMat);m.position.set(x,.04,-i*18);scene.add(m);laneLines.push(m)}}
const rails=[];for(const x of [-8.05,8.05]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.18,.48,700),railMat);rail.position.set(x,.58,-260);scene.add(rail);for(let z=-600;z<80;z+=7){const post=new THREE.Mesh(new THREE.BoxGeometry(.13,.74,.18),railMat);post.position.set(x,.39,z);scene.add(post)}}
// Simple mountain silhouettes frame the pass.
const mountainMat=[mat('#6a6c68',1),mat('#505c5c',1),mat('#3c4d53',1)];
for(let side of [-1,1])for(let i=0;i<12;i++){const h=12+Math.random()*22,w=16+Math.random()*18;const geo=new THREE.ConeGeometry(w,h,7);const mesh=new THREE.Mesh(geo,mountainMat[i%3]);mesh.position.set(side*(43+Math.random()*35),h*.39,-i*52-18-Math.random()*15);mesh.rotation.y=Math.random()*1;scene.add(mesh)}
const sunBall=new THREE.Mesh(new THREE.SphereGeometry(3.4,24,16),new THREE.MeshBasicMaterial({color:'#ffd5a1'}));sunBall.position.set(-24,17,-130);scene.add(sunBall);

function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);parent.add(m);m.castShadow=true;m.receiveShadow=true;return m}
function cylinder(parent,r1,r2,h,material,x,y,z,segments=16){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material);m.position.set(x,y,z);parent.add(m);m.castShadow=true;return m}
function rounded(parent,w,h,d,r,material,x,y,z){const m=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,4,r),material);m.position.set(x,y,z);parent.add(m);m.castShadow=true;m.receiveShadow=true;return m}
function makeCar(color='#f1f3f2',police=false){
 const g=new THREE.Group(),paint=new THREE.MeshPhysicalMaterial({color,metalness:.72,roughness:.22,clearcoat:1,clearcoatRoughness:.08}),glass=new THREE.MeshPhysicalMaterial({color:police?'#17232d':'#111923',metalness:.35,roughness:.12,clearcoat:.8}),rubber=mat('#090b0d',.54),wheelMat=mat('#121519',.24,.82),gold=mat('#f6b52e',.28,.6),light=new THREE.MeshBasicMaterial({color:police?'#d9f6ff':'#eaf6ff'}),red=new THREE.MeshBasicMaterial({color:'#ff273c'});
 // sculpted low-slung body, hood and cabin
 const body=rounded(g,1.94,.48,4.18,.2,paint,0,.68,0);
 const hood=rounded(g,1.77,.16,1.48,.13,paint,0,.89,-1.22);hood.rotation.x=-.025;
 const rear=rounded(g,1.83,.21,1.06,.12,paint,0,.89,1.42);
 const cabinShape=new THREE.Shape();cabinShape.moveTo(-.68,0);cabinShape.lineTo(.68,0);cabinShape.lineTo(.49,.48);cabinShape.lineTo(-.47,.48);cabinShape.closePath();
 const cabinGeo=new THREE.ExtrudeGeometry(cabinShape,{depth:1.38,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.025,bevelThickness:.025});cabinGeo.translate(0,.91,-.69);
 const cabin=new THREE.Mesh(cabinGeo,glass);g.add(cabin);cabin.castShadow=true;
 const roof=rounded(g,1.08,.12,.84,.09,paint,0,1.42,.03);
 // front/rear splitter and broad rear wing
 box(g,1.98,.12,.35,darkMat,0,.39,-2.02);
 box(g,1.96,.14,.42,darkMat,0,.43,1.96);
 box(g,2.15,.12,.47,police?paint:darkMat,0,1.47,1.65);
 for(const x of [-.79,.79])box(g,.09,.63,.1,darkMat,x,1.13,1.57);
 if(police){box(g,.85,.16,.28,mat('#dce5eb',.3,.4),0,1.62,-.13);box(g,.34,.14,.16,new THREE.MeshBasicMaterial({color:'#ff2548'}),-.25,1.74,-.13);box(g,.34,.14,.16,new THREE.MeshBasicMaterial({color:'#20cfff'}),.25,1.74,-.13)}
 else {for(const x of [-.53,.53]){cylinder(g,.065,.065,.09,mat('#b5bdc3',.25,.8),x,.65,1.65);cylinder(g,.065,.065,.09,mat('#b5bdc3',.25,.8),x,.65,1.9)}}
 for(const x of [-1,1])for(const z of [-1.34,1.35]){
  const tire=cylinder(g,.43,.43,.26,rubber,x*1.0,.48,z,24);tire.rotation.z=Math.PI/2;
  const rim=cylinder(g,.29,.29,.28,wheelMat,x*1.0,.48,z,24);rim.rotation.z=Math.PI/2;
  const cal=cylinder(g,.13,.13,.3,police?mat('#e8e8e8'):gold,x*1.0,.48,z,12);cal.rotation.z=Math.PI/2;
  for(let k=0;k<8;k++){const a=k*Math.PI/4;const spoke=box(g,.055,.43,.035,wheelMat,x*1.0,.48,z);spoke.rotation.x=a;}
 }
 for(const x of [-.64,.64]){const hl=box(g,.48,.14,.05,light,x,.84,-2.03);hl.rotation.z=x*.04;box(g,.43,.13,.055,red,x,.83,2.03)}
 if(!police){ // GT3 RS vents and mirrors
  for(const x of [-.64,.64]){box(g,.29,.035,.43,darkMat,x,1,-1.42);const mirror=box(g,.22,.11,.26,paint,x*1.02,1.12,-.38);mirror.rotation.z=x*.12}
  for(const x of [-.52,.52])box(g,.25,.035,.44,darkMat,x,1.02,1.47);
 }
 g.userData.wheels=[];g.traverse(o=>{if(o.geometry?.type==='CylinderGeometry'&&o.position.y===.48)g.userData.wheels.push(o)});return g;
}
const player=makeCar();player.position.set(0,0,4);scene.add(player);
const exhausts=[];for(const x of [-.52,.52]){const flame=new THREE.Mesh(new THREE.ConeGeometry(.15,.85,12),new THREE.MeshBasicMaterial({color:'#38cfff',transparent:true,opacity:.8}));flame.rotation.x=-Math.PI/2;flame.position.set(x,.57,2.4);flame.visible=false;player.add(flame);exhausts.push(flame)}

// Roadside scenery recycles through the camera for an endless, changing route.
const scenery=[];
function makeTree(x,z,city=false){const g=new THREE.Group();const trunk=mat(city?'#242a30':'#493b34',.9),leaf=mat(city?'#192d37':'#34463e',.95);if(city){box(g,3+Math.random()*3,8+Math.random()*11,3,mat(['#172632','#26343d','#323540'][Math.floor(Math.random()*3)],.85),0,4,z*0);for(let y=2;y<9;y+=3){const win=new THREE.Mesh(new THREE.BoxGeometry(3.1,.12,.02),new THREE.MeshBasicMaterial({color:'#32b8d5'}));win.position.set(0,y,-1.52);g.add(win)}}else{cylinder(g,.2,.3,2,trunk,0,1,0,7);for(let j=0;j<3;j++){const crown=new THREE.Mesh(new THREE.ConeGeometry(1.7-j*.25,3,7),leaf);crown.position.y=2.2+j*1.35;g.add(crown)}}g.position.set(x,0,z);scene.add(g);return g}
for(let i=0;i<34;i++){for(const s of [-1,1])scenery.push(makeTree(s*(12+Math.random()*13),-i*22-20,false))}
const buildings=[];for(let i=0;i<26;i++){for(const s of [-1,1])buildings.push(makeTree(s*(13+Math.random()*17),-i*27-20,true))}
// road-side lamp posts and warm sunset markers
const lamps=[];for(let i=0;i<24;i++)for(const s of [-1,1]){const g=new THREE.Group();const pole=box(g,.12,5,.12,railMat,0,2.5,0);const arm=box(g,1.3,.1,.1,railMat,s*.55,4.9,0);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.18,8,8),new THREE.MeshBasicMaterial({color:'#ffdf9a'}));bulb.position.set(s*1.14,4.8,0);g.add(bulb);g.position.set(s*9.3,0,-i*34-20);scene.add(g);lamps.push(g)}
const traffic=[],coins=[],nitroItems=[],particles=[];
const trafficColors=['#be2f34','#e4e6e4','#4d758b','#d5a333','#343d46','#3a8279'];
function spawnTraffic(z=-125){const idx=Math.floor(Math.random()*8),isTruck=idx===6,isBus=idx===7;const g=new THREE.Group();if(isTruck||isBus){const color=mat(isTruck?'#b6afa4':'#c6c6bd',.4,.28);box(g,isTruck?2.45:2.55,isTruck?2.2:2.8,isTruck?5.4:7.3,color,0,isTruck?1.3:1.55,0);box(g,2.25,1.1,1.15,mat('#273a48',.2,.35),0,1.35,isTruck?-2.1:-2.9);for(let x of [-1,1])for(let zz of [-2,2]){const w=cylinder(g,.37,.37,.2,darkMat,x, .42,zz,16);w.rotation.z=Math.PI/2}}else{const car=makeCar(trafficColors[Math.floor(Math.random()*trafficColors.length)],false);g.add(car);car.scale.set(.88,.85,.85)}g.position.set([-4.4,-1.48,1.48,4.4][Math.floor(Math.random()*4)],0,z);scene.add(g);traffic.push({g,type:isTruck||isBus?'heavy':'car',passed:false,near:false,police:false,speed:Math.random()*12+8})}
function spawnPolice(){const g=makeCar('#f2f4f4',true);g.scale.set(.92,.9,.9);g.position.set(Math.random()<.5?-4.3:4.3,0,28);scene.add(g);traffic.push({g,type:'police',passed:false,near:false,police:true,speed:0})}
function spawnCoin(z=-112){const g=new THREE.Group();const gold=new THREE.MeshStandardMaterial({color:'#ffd45a',metalness:.8,roughness:.18,emissive:'#684100',emissiveIntensity:.3});const c=new THREE.Mesh(new THREE.TorusGeometry(.38,.12,10,20),gold);g.add(c);const core=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.08,16),gold);core.rotation.x=Math.PI/2;g.add(core);g.position.set([-4.4,-1.48,1.48,4.4][Math.floor(Math.random()*4)],1.2,z);scene.add(g);coins.push(g)}
function spawnCan(z=-120){const g=new THREE.Group(),blue=mat('#27c8ff',.2,.48);const body=cylinder(g,.25,.25,.76,blue,0,0,0,14);body.rotation.x=Math.PI/2;const top=cylinder(g,.12,.12,.15,mat('#d7faff',.15,.5),0,0,-.43,12);top.rotation.x=Math.PI/2;g.position.set([-4.4,-1.48,1.48,4.4][Math.floor(Math.random()*4)],1,z);scene.add(g);nitroItems.push(g)}
for(let i=0;i<7;i++)spawnTraffic(-90-i*56);for(let i=0;i<7;i++)spawnCoin(-55-i*60);for(let i=0;i<3;i++)spawnCan(-145-i*145);

const $=s=>document.querySelector(s),ui={speed:$('#speed'),speedfill:$('#speedfill'),score:$('#score'),distance:$('#distance'),nitro:$('#nitrobar'),nitroPct:$('#nitroPct'),combo:$('#combo'),comboText:$('#comboText'),police:$('#police'),toast:$('#toast'),flash:$('#flash'),city:$('#citylabel'),hint:$('#hint')};
let running=false,gameover=false,elapsed=0,distance=0,score=0,best=Number(localStorage.getItem('apex-best')||0),speed=0,nitro=72,combo=1,comboTime=0,nearCount=0,heat=0,cityMode=false,shake=0;
$('#bestStart').textContent=String(best).padStart(6,'0');
let steer=0,targetSteer=0,drifting=false,boosting=false,pointerActive=false,lastPointerX=0;
let audioCtx=null,engineOsc=null,engineGain=null;
function startAudio(){try{audioCtx=new (window.AudioContext||window.webkitAudioContext)();engineOsc=audioCtx.createOscillator();engineGain=audioCtx.createGain();const filter=audioCtx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=320;engineOsc.type='sawtooth';engineOsc.frequency.value=52;engineGain.gain.value=.0001;engineOsc.connect(filter);filter.connect(engineGain);engineGain.connect(audioCtx.destination);engineOsc.start()}catch{}}
function tone(freq,duration=.12,type='sine',volume=.1){if(!audioCtx)return;const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(volume,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration)}
function showToast(text,color='#ffe16b'){ui.toast.textContent=text;ui.toast.style.color=color;ui.toast.classList.add('on');setTimeout(()=>ui.toast.classList.remove('on'),850)}
function addScore(n){score+=Math.round(n*combo)}
function startRun(){running=true;gameover=false;elapsed=0;distance=0;score=0;speed=78;nitro=72;combo=1;comboTime=0;heat=0;cityMode=false;$('#start').classList.add('hidden');$('#end').classList.add('hidden');ui.city.classList.remove('show');ui.hint.classList.remove('hide');player.position.x=0;for(const t of traffic)scene.remove(t.g);traffic.length=0;for(let i=0;i<7;i++)spawnTraffic(-90-i*56);startAudio();if(audioCtx?.state==='suspended')audioCtx.resume()}
$('#startbtn').onclick=startRun;$('#restartbtn').onclick=startRun;
function endRun(){if(!running)return;running=false;gameover=true;best=Math.max(best,score);localStorage.setItem('apex-best',best);$('#finalScore').textContent=String(score).padStart(6,'0');$('#finalDistance').textContent=distance.toFixed(1)+' KM';$('#bestEnd').textContent=String(best).padStart(6,'0');$('#end').classList.remove('hidden');tone(110,.45,'sawtooth',.16)}
const keys={};window.addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(e.code==='ShiftLeft'||e.code==='ShiftRight')boosting=true;if(e.code==='Space')drifting=true});window.addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='ShiftLeft'||e.code==='ShiftRight')boosting=false;if(e.code==='Space')drifting=false});
function setTouchZone(el,which){el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);if(which==='left')drifting=true;else boosting=true;pointerActive=true;lastPointerX=e.clientX});el.addEventListener('pointermove',e=>{if(pointerActive){const dx=(e.clientX-lastPointerX)/innerWidth;targetSteer=THREE.MathUtils.clamp(targetSteer+dx*4,-1,1);lastPointerX=e.clientX}});const stop=()=>{pointerActive=false;if(which==='left')drifting=false;else boosting=false};el.addEventListener('pointerup',stop);el.addEventListener('pointercancel',stop)}
setTouchZone($('#leftzone'),'left');setTouchZone($('#rightzone'),'right');
renderer.domElement.addEventListener('pointerdown',e=>{lastPointerX=e.clientX;pointerActive=true});renderer.domElement.addEventListener('pointermove',e=>{if(pointerActive){targetSteer=THREE.MathUtils.clamp(targetSteer+(e.clientX-lastPointerX)/innerWidth*3.6,-1,1);lastPointerX=e.clientX}});renderer.domElement.addEventListener('pointerup',()=>pointerActive=false);renderer.domElement.addEventListener('pointercancel',()=>pointerActive=false);

const wetStreaks=[];for(let i=0;i<42;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.035,.012,Math.random()*5+2),new THREE.MeshBasicMaterial({color:['#37c4e7','#f7469a','#efbb55'][i%3],transparent:true,opacity:.38}));m.position.set((Math.random()-.5)*12,.055,-i*18);scene.add(m);wetStreaks.push(m)}
let trafficClock=0,coinClock=0,canClock=0,policeClock=0,cityAnnounced=false;
const clock=new THREE.Clock();
function update(dt){
 if(!running)return;
 elapsed+=dt;
 const input=(keys.ArrowLeft||keys.KeyA?-1:0)+(keys.ArrowRight||keys.KeyD?1:0);
 if(input)targetSteer=THREE.MathUtils.clamp(targetSteer+input*dt*2.7,-1,1);else if(!pointerActive)targetSteer*=Math.pow(.08,dt);
 steer=THREE.MathUtils.damp(steer,targetSteer,drifting?3.2:5.6,dt);
 const wantsBoost=boosting&&nitro>0;
 if(wantsBoost)nitro=Math.max(0,nitro-23*dt);else nitro=Math.min(100,nitro+3.1*dt);
 const targetSpeed=drifting?Math.max(108,speed):wantsBoost?235:183;
 speed=THREE.MathUtils.damp(speed,targetSpeed,drifting?2.8:1.55,dt);
 const flow=(speed/3.6)*(wantsBoost?1.14:1)*.86;
 distance+=flow*dt/1000;score+=Math.floor(flow*dt*1.35);
 player.position.x=THREE.MathUtils.damp(player.position.x,steer*5.2,drifting?2.6:4.7,dt);
 player.rotation.y=THREE.MathUtils.damp(player.rotation.y,-steer*.12,5,dt);player.rotation.z=THREE.MathUtils.damp(player.rotation.z,-steer*(drifting?.14:.055),5,dt);
 for(const w of player.userData.wheels)w.rotation.x-=flow*dt*1.9;
 for(const f of exhausts){f.visible=wantsBoost;f.scale.setScalar(.7+Math.random()*.7)}
 if(engineOsc&&audioCtx){engineOsc.frequency.setTargetAtTime(45+speed*.43+(wantsBoost?35:0),audioCtx.currentTime,.08);engineGain.gain.setTargetAtTime(.016+speed/14000,audioCtx.currentTime,.12)}
 const cityProgress=THREE.MathUtils.clamp((elapsed-38)/24,0,1);const night=cityProgress;
 if(night>0&&!cityAnnounced){cityAnnounced=true;ui.city.classList.add('show');setTimeout(()=>ui.city.classList.remove('show'),2500)}
 scene.background.set('#df8b70').lerp(new THREE.Color('#060d1d'),night);scene.fog.color.copy(scene.background);scene.fog.density=.006+night*.004;hemi.intensity=2.1-night*1.1;sun.intensity=3.8-night*3.2;fill.intensity=1.7+night*.9;sunBall.visible=night<.85;
 for(const b of buildings)b.visible=night>.32;for(const t of scenery)t.visible=night<.7;
 for(const l of lamps)l.children[2].material.color.set(night>.35?'#42dfff':'#ffdf9a');
 const worldItems=[...laneLines,...wetStreaks,...scenery,...buildings,...lamps];
 for(const o of worldItems){o.position.z+=flow*dt;if(o.position.z>25)o.position.z-=660}
 for(const m of wetStreaks){m.material.opacity=(.05+night*.42)*(0.65+Math.random()*.5)}
 trafficClock-=dt;coinClock-=dt;canClock-=dt;
 if(trafficClock<=0){spawnTraffic(-175);trafficClock=1.65+Math.random()*1.25}
 if(coinClock<=0){if(Math.random()<.78)spawnCoin(-150);coinClock=1.25+Math.random()*1.1}
 if(canClock<=0){if(Math.random()<.55)spawnCan(-185);canClock=5.5+Math.random()*4}
 for(let i=traffic.length-1;i>=0;i--){const t=traffic[i],ob=t.g;t.g.position.z+=flow*dt-(t.police?0:t.speed*dt*.32);if(t.police){ob.position.z=THREE.MathUtils.damp(ob.position.z,player.position.z+17,1.1+heat*.45,dt);ob.position.x=THREE.MathUtils.damp(ob.position.x,player.position.x+(Math.sin(elapsed*1.8+i)*1.3),1.6,dt);heat=Math.min(1,heat+dt*.018)}
  const dz=ob.position.z-player.position.z,dx=Math.abs(ob.position.x-player.position.x);
  if(!t.police&&dz>-1&&dz<2.1&&dx<2.05){if(t.type==='heavy'||Math.random()<.36){ui.flash.classList.remove('hit');void ui.flash.offsetWidth;ui.flash.classList.add('hit');shake=.8;speed*=.48;heat=Math.min(1,heat+.24);showToast('IMPACT  /  - SPEED','#ff5e71');tone(78,.42,'sawtooth',.2);ob.position.z+=7;if(heat>.66&&Math.random()<.22)endRun()}else{ob.position.z+=3;addScore(600);combo=Math.min(5,combo+1);comboTime=4.2;nearCount++;showToast(`NEAR MISS  ×${combo}`,'#ffe16b');tone(520+combo*80,.12,'triangle',.11);t.passed=true}}
  if(!t.police&&dz>0&&dz<7&&dx<3.1&&!t.near){t.near=true;combo=Math.min(5,Math.max(2,combo+1));comboTime=4.4;nearCount++;addScore(360);$('#comboText').textContent='×'+combo;ui.combo.classList.add('show');showToast('CLOSE CALL  /  COMBO UP','#ffe16b')}
  if(t.police&&dz<2.3&&dx<1.65){shake=.65;speed*=.73;heat=Math.min(1,heat+.22);showToast('POLICE RAM','#ff5264');tone(95,.25,'sawtooth',.16);ob.position.z+=15;if(heat>.86&&Math.random()<.35)endRun()}
  if(ob.position.z>25&&!t.police){if(!t.police&&dz>0&&!t.passed){addScore(140);if(t.near){combo=Math.min(5,combo+1);comboTime=4}}scene.remove(ob);traffic.splice(i,1)}
 }
 policeClock-=dt;if(elapsed>12&&policeClock<=0&&traffic.filter(t=>t.police).length<2){spawnPolice();policeClock=12+Math.random()*10;ui.police.classList.add('visible');setTimeout(()=>ui.police.classList.remove('visible'),2600)}
 for(let i=coins.length-1;i>=0;i--){const c=coins[i];c.position.z+=flow*dt;c.rotation.y+=dt*2.8;c.rotation.z+=dt*.7;if(Math.abs(c.position.z-player.position.z)<1.9&&Math.abs(c.position.x-player.position.x)<1.65){addScore(220);nitro=Math.min(100,nitro+8);showToast('COIN  +'+(220*combo),'#ffd35b');tone(850,.1,'sine',.09);scene.remove(c);coins.splice(i,1)}else if(c.position.z>23){scene.remove(c);coins.splice(i,1)}}
 for(let i=nitroItems.length-1;i>=0;i--){const c=nitroItems[i];c.position.z+=flow*dt;c.rotation.y+=dt*2.4;if(Math.abs(c.position.z-player.position.z)<2&&Math.abs(c.position.x-player.position.x)<1.7){nitro=Math.min(100,nitro+34);addScore(160);showToast('NITRO +34%','#52dcff');tone(380,.2,'triangle',.1);scene.remove(c);nitroItems.splice(i,1)}else if(c.position.z>23){scene.remove(c);nitroItems.splice(i,1)}}
 if(comboTime>0){comboTime-=dt;if(comboTime<=0){combo=1;ui.combo.classList.remove('show')}}
 if(drifting){score+=Math.floor(dt*80);if(Math.random()<dt*11){const puff=new THREE.Mesh(new THREE.SphereGeometry(.25+Math.random()*.26,8,7),new THREE.MeshBasicMaterial({color:'#dce3e6',transparent:true,opacity:.24}));puff.position.set(player.position.x+(Math.random()-.5)*2,.35,player.position.z+1.6);scene.add(puff);particles.push({m:puff,life:.65})}}
 for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;p.m.position.y+=dt*.7;p.m.scale.multiplyScalar(1+dt);p.m.material.opacity=Math.max(0,p.life*.28);if(p.life<=0){scene.remove(p.m);particles.splice(i,1)}}
 if(Math.abs(player.position.x)>6.1){speed=Math.max(55,speed-45*dt);heat=Math.min(1,heat+dt*.1);shake=.3;player.position.x=THREE.MathUtils.clamp(player.position.x,-6.1,6.1)}
 shake=Math.max(0,shake-dt*1.6);const fast=(speed-140)/140;camera.position.x=player.position.x*.19+(Math.random()-.5)*shake*fast*.65;camera.position.y=5.3+(Math.random()-.5)*shake*fast*.38;camera.position.z=14;camera.lookAt(player.position.x*.12,1,-7);
 ui.speed.textContent=String(Math.round(speed)).padStart(3,'0');ui.speedfill.style.width=Math.min(100,speed/2.5)+'%';ui.score.textContent=String(score).padStart(6,'0');ui.distance.textContent=distance.toFixed(1);ui.nitro.style.width=nitro+'%';ui.nitroPct.textContent=Math.round(nitro)+'%';
 renderer.domElement.style.filter=`blur(${Math.max(0,fast-.15)*.65}px) saturate(${1+night*.22})`;
}
function animate(){requestAnimationFrame(animate);const dt=Math.min(.05,clock.getDelta());update(dt);renderer.render(scene,camera)}animate();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8))});
