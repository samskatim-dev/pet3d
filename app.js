/* 3D Animal Studio — Stylized Golden Dog (procedural, offline) */
(function(){
'use strict';
const stage=document.querySelector('#stage'), statusEl=document.querySelector('#status');
const btnAnimate=document.querySelector('#animate'), btnReset=document.querySelector('#reset'), btnExport=document.querySelector('#export'), btnShare=document.querySelector('#share');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x111827);
scene.fog=new THREE.Fog(0x111827,12,26);
const camera=new THREE.PerspectiveCamera(35,1,.1,100);
const CAM_START=new THREE.Vector3(5.6,3.4,7.6), TARGET=new THREE.Vector3(0,1.5,0);
camera.position.copy(CAM_START);
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});}
catch(e){document.querySelector('#status').textContent='WebGL is not available in this browser';document.querySelector('#hint').style.display='none';return;}
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
if('outputColorSpace' in renderer) renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.15;
stage.appendChild(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);
controls.target.copy(TARGET);
controls.enableDamping=true;
controls.dampingFactor=.07;
controls.minDistance=3.2;
controls.maxDistance=14;
controls.maxPolarAngle=Math.PI*.49;
controls.update();
// lights
scene.add(new THREE.HemisphereLight(0xdceaff,0x66513c,1.9));
const key=new THREE.DirectionalLight(0xffe4bf,3.2);key.position.set(4,7,5);key.castShadow=true;
key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-6;key.shadow.camera.right=6;key.shadow.camera.top=6;key.shadow.camera.bottom=-6;key.shadow.bias=-0.0005;scene.add(key);
const rim=new THREE.DirectionalLight(0x8db8ff,2.0);rim.position.set(-5,4,-4);scene.add(rim);
const fill=new THREE.PointLight(0xffc77d,30,14);fill.position.set(0,3,4);scene.add(fill);
// floor & pedestal
const floorMat=new THREE.MeshStandardMaterial({color:0x202b3e,roughness:.85});
const floor=new THREE.Mesh(new THREE.CircleGeometry(10,80),floorMat);floor.rotation.x=-Math.PI/2;floor.position.y=-.12;floor.receiveShadow=true;scene.add(floor);
const grid=new THREE.GridHelper(20,40,0x41516b,0x29364b);grid.position.y=-.115;scene.add(grid);
const pedestal=new THREE.Mesh(new THREE.CylinderGeometry(1.55,1.7,.16,64),new THREE.MeshStandardMaterial({color:0x293a55,metalness:.25,roughness:.55}));
pedestal.position.y=.02;pedestal.castShadow=true;pedestal.receiveShadow=true;scene.add(pedestal);
const trimMat=new THREE.MeshStandardMaterial({color:0xf4c85a,metalness:.75,roughness:.25});
const trim=new THREE.Mesh(new THREE.TorusGeometry(1.59,.018,10,96),trimMat);trim.rotation.x=Math.PI/2;trim.position.y=.11;scene.add(trim);

// materials
const gold=new THREE.MeshStandardMaterial({color:0xd99038,roughness:.78});
const lightGold=new THREE.MeshStandardMaterial({color:0xf2b95e,roughness:.72});
const cream=new THREE.MeshStandardMaterial({color:0xffdfaa,roughness:.8});
const dark=new THREE.MeshStandardMaterial({color:0x35251f,roughness:.42});
const eyeMat=new THREE.MeshStandardMaterial({color:0x120e0d,roughness:.12});
const white=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.25});
const pink=new THREE.MeshStandardMaterial({color:0x9e4e50,roughness:.62});
const collarMat=new THREE.MeshStandardMaterial({color:0x2b73b9,metalness:.25,roughness:.38});
const metal=new THREE.MeshStandardMaterial({color:0xf4c85a,metalness:.75,roughness:.25});

function ell(parent,mat,pos,scale,seg,name){
  const m=new THREE.Mesh(new THREE.SphereGeometry(1,seg||32,Math.max(12,(seg||32)*0.75|0)),mat);
  m.position.set(pos[0],pos[1],pos[2]);m.scale.set(scale[0],scale[1],scale[2]);
  m.castShadow=true;m.receiveShadow=true;if(name)m.name=name;parent.add(m);return m;
}
function grp(parent,name,pos){const g=new THREE.Group();g.name=name;g.position.set(pos[0],pos[1],pos[2]);parent.add(g);return g;}

// ---------------- DOG ----------------
const dog=new THREE.Group();dog.name='Stylized_Golden_Dog';scene.add(dog);

// Torso group (breathing)
const torso=grp(dog,'Torso',[0,0,0]);
ell(torso,gold,[0,1.45,0],[.76,.68,1.18],48,'Body');
ell(torso,lightGold,[0,1.52,.77],[.66,.72,.56],40,'Chest');
ell(torso,cream,[0,1.05,.70],[.43,.43,.5],32,'Belly_Fur');
// back fur ridge
ell(torso,lightGold,[0,1.98,.25],[.36,.18,.7],28,'Back_Fur');
// neck
ell(dog,lightGold,[0,1.92,.96],[.46,.62,.46],40,'Neck');

// Head
const head=grp(dog,'Head',[0,2.28,1.14]);
ell(head,lightGold,[0,.18,.05],[.57,.58,.53],48,'Skull');
ell(head,cream,[0,-.12,.43],[.43,.29,.34],40,'Muzzle');
ell(head,dark,[0,-.02,.75],[.17,.12,.15],32,'Nose');
ell(head,cream,[-.19,-.17,.66],[.24,.18,.24],32,'Muzzle_Pad_L');
ell(head,cream,[.19,-.17,.66],[.24,.18,.24],32,'Muzzle_Pad_R');
ell(head,dark,[0,-.32,.68],[.19,.05,.12],24,'Mouth');
ell(head,pink,[0,-.36,.73],[.11,.045,.07],24,'Tongue');
ell(head,cream,[0,.6,.24],[.19,.13,.19],24,'Forehead_Tuft');
const eyes=[];
for(const s of [-1,1]){
  ell(head,cream,[s*.255,.25,.43],[.16,.19,.095],28,'Eye_Surround_'+(s<0?'L':'R'));
  const eye=ell(head,eyeMat,[s*.255,.24,.512],[.105,.13,.055],28,'Eye_'+(s<0?'L':'R'));
  ell(head,white,[s*.283,.292,.56],[.036,.043,.022],16,'Eye_Glint_'+(s<0?'L':'R'));
  const brow=ell(head,gold,[s*.255,.47,.43],[.18,.055,.07],24,'Brow_'+(s<0?'L':'R'));
  brow.rotation.z=s*-.12;
  // floppy ear on a pivot
  const ear=grp(head,(s<0?'Left_':'Right_')+'Ear_Pivot',[s*.44,.44,-.02]);
  const e=ell(ear,gold,[s*.08,-.22,-.015],[.22,.42,.16],32,'Ear_'+(s<0?'L':'R'));
  e.rotation.z=s*-.25;
  const inner=ell(ear,dark,[s*.09,-.22,.115],[.12,.29,.045],24,'Ear_Inner_'+(s<0?'L':'R'));
  inner.rotation.z=s*-.25;
  eyes.push(eye);
}
// collar & tag
const collar=new THREE.Mesh(new THREE.TorusGeometry(.39,.075,16,64),collarMat);
collar.position.set(0,1.95,1.0);collar.rotation.x=Math.PI/2;collar.scale.set(1,1,.85);collar.castShadow=true;collar.name='Collar';dog.add(collar);
ell(dog,metal,[0,1.53,1.4],[.105,.14,.055],24,'Tag');
ell(dog,metal,[0,1.48,1.46],[.045,.055,.025],20,'Tag_Ring');
// chest fur tufts
for(const s of [-1,1]){
  for(let i=0;i<3;i++){
    const t=ell(dog,cream,[s*(.47+i*.035),1.55-i*.16,1.12-i*.08],[.10,.17,.12],20,'Chest_Tuft_'+(s<0?'L':'R')+'_'+i);
    t.rotation.z=s*.35;
  }
}

// Legs (articulated pivots)
const legs=[];
[['Front_L',-.48,.76,1.2],['Front_R',.48,.76,1.2],['Back_L',-.48,-.72,1.05],['Back_R',.48,-.72,1.05]].forEach(function(cfg){
  const name=cfg[0], x=cfg[1], z=cfg[2], y=cfg[3], front=z>0;
  const pivot=grp(dog,name+'_Leg_Pivot',[x,y,z]);
  ell(pivot,lightGold,[0,-.20,0],[.23,.48,.25],32,name+'_Upper');
  ell(pivot,gold,[0,-.57,.035],[.17,.35,.18],32,name+'_Lower');
  ell(pivot,lightGold,[0,-.82,.12],[.25,.16,.31],32,name+'_Paw');
  for(let t=-1;t<=1;t++) ell(pivot,cream,[t*.105,-.84,.365],[.035,.055,.018],16,name+'_Toe_'+(t+1));
  legs.push({pivot:pivot,front:front,side:x<0?-1:1,phase:(x>0?Math.PI:0)+(front?0:Math.PI)});
});

// Tail: 3 articulated segments chained
const tailRoot=grp(dog,'Tail_Root',[0,1.68,-1.02]);
tailRoot.rotation.x=-.95;
const tailJoint1=grp(tailRoot,'Tail_Joint_1',[0,0,0]);
ell(tailJoint1,gold,[0,.18,0],[.19,.28,.19],28,'Tail_Segment_1');
const tailJoint2=grp(tailJoint1,'Tail_Joint_2',[0,.38,0]);
ell(tailJoint2,lightGold,[0,.17,0],[.16,.25,.16],28,'Tail_Segment_2');
const tailJoint3=grp(tailJoint2,'Tail_Joint_3',[0,.34,0]);
ell(tailJoint3,cream,[0,.16,0],[.13,.2,.13],24,'Tail_Tip');

// ---------------- ANIMATION ----------------
let running=true, t=0, exporting=false;
const clock=new THREE.Clock();
function applyPose(time){
  // tail wag: root swings side-to-side, joints whip
  tailRoot.rotation.z=Math.sin(time*6.2)*.38;
  tailRoot.rotation.x=-.95+Math.sin(time*3.1)*.08;
  tailJoint1.rotation.z=Math.sin(time*6.2-.5)*.22;
  tailJoint2.rotation.z=Math.sin(time*6.2-1.0)*.26;
  tailJoint3.rotation.z=Math.sin(time*6.2-1.5)*.30;
  // head look-around
  head.rotation.y=Math.sin(time*1.35)*.10;
  head.rotation.z=Math.sin(time*2.05)*.025;
  head.rotation.x=Math.sin(time*1.7)*.03;
  // ears sway
  const earL=head.getObjectByName('Left_Ear_Pivot'), earR=head.getObjectByName('Right_Ear_Pivot');
  if(earL) earL.rotation.z=-.04+Math.sin(time*3.2)*.06;
  if(earR) earR.rotation.z=.04-Math.sin(time*3.2+.4)*.06;
  // breathing bob (torso group stays unscaled so parts keep contact)
  torso.position.y=Math.sin(time*1.6)*.012;
  // legs: gentle weight shift + little paw taps
  legs.forEach(function(o,i){
    const tap=Math.max(0,Math.sin(time*2.4+o.phase))*.09;
    o.pivot.rotation.x=Math.sin(time*2.0+o.phase)*.055+(o.front?tap:0);
    o.pivot.rotation.z=o.side*Math.sin(time*1.1)*.02;
  });
  // blink every ~3.8s
  const bp=time%3.8;
  let blink=1;
  if(bp>3.45&&bp<3.62){const k=Math.sin((bp-3.45)/.17*Math.PI);blink=1-.88*k;}
  eyes.forEach(function(e){e.scale.y=.13*blink;});
}
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.05);
  if(running) t+=dt;
  if(!exporting) applyPose(t);
  controls.update();
  renderer.render(scene,camera);
}

// ---------------- UI ----------------
function setStatus(txt){statusEl.textContent=txt;}
btnAnimate.addEventListener('click',function(){
  running=!running;
  btnAnimate.textContent=running?'Pause animation':'Play animation';
  btnAnimate.setAttribute('aria-pressed',String(!running));
});
function resetView(){
  camera.position.copy(CAM_START);
  controls.target.copy(TARGET);
  controls.update();
  t=0;applyPose(t);
  if(!running){running=true;btnAnimate.textContent='Pause animation';}
}
btnReset.addEventListener('click',resetView);

// ---- GLB export ----
const animated=[tailRoot,tailJoint1,tailJoint2,tailJoint3,head,torso];
legs.forEach(function(o){animated.push(o.pivot);});
['Left_Ear_Pivot','Right_Ear_Pivot'].forEach(function(n){const o=head.getObjectByName(n);if(o)animated.push(o);});
function snapshotPose(){
  return animated.map(function(o){return {o:o,p:o.position.clone(),r:o.rotation.clone(),s:o.scale.clone()};});
}
function restorePose(snap){
  snap.forEach(function(x){x.o.position.copy(x.p);x.o.rotation.copy(x.r);x.o.scale.copy(x.s);});
  eyes.forEach(function(e){e.scale.set(.105,.13,.055);});
}
function restPose(){
  tailRoot.rotation.set(-.95,0,0);
  tailJoint1.rotation.set(0,0,0);tailJoint2.rotation.set(0,0,0);tailJoint3.rotation.set(0,0,0);
  head.rotation.set(0,0,0);
  torso.position.set(0,0,0);torso.scale.set(1,1,1);
  legs.forEach(function(o){o.pivot.rotation.set(0,0,0);});
  ['Left_Ear_Pivot','Right_Ear_Pivot'].forEach(function(n){const o=head.getObjectByName(n);if(o)o.rotation.set(0,0,0);});
}
let shareFile=null;
function downloadBlob(blob,filename){
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;a.download=filename;a.rel='noopener';a.style.display='none';
  document.body.appendChild(a);a.click();
  setTimeout(function(){a.remove();URL.revokeObjectURL(url);},4000);
}
btnExport.addEventListener('click',function(){
  if(typeof GLTFExporter!=='function'){setStatus('Exporter unavailable');return;}
  setStatus('Exporting GLB…');
  btnExport.disabled=true;
  const wasRunning=running;running=false;exporting=true;
  const snap=snapshotPose();restPose();dog.updateMatrixWorld(true);
  const done=function(){exporting=false;restorePose(snap);running=wasRunning;btnExport.disabled=false;};
  try{
    const exporter=new GLTFExporter();
    exporter.parse(dog,function(result){
      try{
        done();
        const dv=new DataView(result);
        const magic=String.fromCharCode(dv.getUint8(0),dv.getUint8(1),dv.getUint8(2),dv.getUint8(3));
        const version=dv.getUint32(4,true);
        const total=dv.getUint32(8,true);
        if(magic!=='glTF'||version!==2||total!==result.byteLength){setStatus('GLB check failed');return;}
        const blob=new Blob([result],{type:'model/gltf-binary'});
        const filename='stylized-golden-dog.glb';
        window.__lastGlb={size:blob.size,bytes:result.byteLength,magic:magic,version:version};
        downloadBlob(blob,filename);
        try{
          shareFile=new File([blob],filename,{type:'model/gltf-binary'});
          if(navigator.canShare&&navigator.canShare({files:[shareFile]})){btnShare.style.display='inline-block';}
        }catch(e){shareFile=null;}
        setStatus('GLB exported · '+Math.round(blob.size/1024)+' KB · valid glTF 2.0');
      }catch(err){done();setStatus('Export failed: '+err.message);}
    },function(err){
      done();
      setStatus('Export failed — '+(err&&err.message?err.message:'unknown error'));
    },{binary:true,onlyVisible:true});
  }catch(err){done();setStatus('Export failed — '+err.message);}
});
btnShare.addEventListener('click',function(){
  if(!shareFile||!navigator.share)return;
  navigator.share({files:[shareFile],title:'Stylized Golden Dog',text:'3D model (GLB)'}).catch(function(){});
});

// ---------------- RESIZE / BOOT ----------------
function resize(){
  const w=stage.clientWidth||window.innerWidth, h=stage.clientHeight||window.innerHeight;
  camera.aspect=w/h;camera.updateProjectionMatrix();
  renderer.setSize(w,h,false);
  renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';
}
window.addEventListener('resize',resize);
if('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
resize();
applyPose(0);
animate();
setStatus('Model ready · offline · 360° view');
window.__dogReady=true;
window.__dogParts={meshes:0};
dog.traverse(function(o){if(o.isMesh)window.__dogParts.meshes++;});
})();
