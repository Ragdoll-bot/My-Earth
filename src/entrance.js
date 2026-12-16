import * as T from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {townGreen} from "./town-palette.js";
const canvas=document.querySelector("canvas"),go=document.querySelector("#go");
const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.025,64);
const renderer=new T.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.08;
const pi=Math.PI,vector=(...a)=>new T.Vector3(...a);
let seed=144;
const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
function surface(paint,x=1,y=1){
  const c=document.createElement("canvas");c.width=c.height=1024;
  const ctx=c.getContext("2d");paint(ctx);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(x,y);tex.anisotropy=8;
  return tex;
}
const travertine=surface(c=>{
  c.fillStyle="#987753";c.fillRect(0,0,1024,1024);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    const a=190+rnd()*42;
    c.fillStyle="rgb("+a+","+(a-22)+","+(a-48)+")";
    c.fillRect(i*128+1,j*128+1,126,126);
  }
  for(let i=0;i<66000;i++){
    c.fillStyle=rnd()<.5?"#45230b19":"#ffebcd31";
    c.fillRect(rnd()*1024,rnd()*1024,1+rnd()*8,1+rnd()*2);
  }
},2,3);
const timber=surface(c=>{
  c.fillStyle="#79412a";c.fillRect(0,0,1024,1024);
  for(let i=0;i<2600;i++){
    c.fillStyle=rnd()<.5?"#25090019":"#ffb76022";
    c.fillRect(rnd()*1024,0,rnd()*5,1024);
  }
});
const mat=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.54,...opts});
const floor=mat(0xfff4da,{map:travertine,roughness:.32}),wall=mat(0xe2c39b);
const timberMat=mat(0xe3b294,{map:timber}),oak=mat(0x552919),dark=mat(0x30201b);
const brass=mat(0xc39756,{metalness:.48,roughness:.3}),champagne=mat(0xe7cda2,{metalness:.2});
const leather=mat(0x402421),green=mat(townGreen),olive=mat(0x394c2a);
const luminous=color=>new T.MeshBasicMaterial({color,toneMapped:false});
const strip=luminous(0xffe3aa),white=luminous(0xfff6d9);
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,12,8),cyl=new T.CylinderGeometry(1,1,1,16);
const pose=new T.Object3D(),batches=new Map();
function instance(g,m){
  const id=g.uuid+m.uuid;
  if(!batches.has(id))batches.set(id,{g,m,poses:[]});
  pose.updateMatrix();batches.get(id).poses.push(pose.matrix.clone());
}
function part(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ry,rz);instance(g,m);
}
const box=(...a)=>part(cube,...a),oval=(...a)=>part(ball,...a);
function line(m,a,b,r){
  const dir=b.clone().sub(a);
  pose.position.lerpVectors(a,b,.5);pose.scale.set(r,dir.length(),r);
  pose.quaternion.setFromUnitVectors(vector(0,1,0),dir.normalize());instance(cyl,m);
}
function mesh(g,m,x,y,z){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o;
}
function light(x,y,z,power,range,color=0xffce90){
  const l=new T.PointLight(color,power,range,1.7);l.position.set(x,y,z);scene.add(l);
}
const halo=new T.SpriteMaterial({map:surface(c=>{
  const g=c.createRadialGradient(512,512,0,512,512,512);
  g.addColorStop(0,"#ffefce");g.addColorStop(.22,"#ffc47362");g.addColorStop(1,"#ffd57900");
  c.fillStyle=g;c.fillRect(0,0,1024,1024);
}),blending:T.AdditiveBlending,opacity:.56,depthWrite:false});
function glow(x,y,z,s){
  const o=new T.Sprite(halo);o.position.set(x,y,z);o.scale.setScalar(s);scene.add(o);
}
scene.add(new T.HemisphereLight(0xffedde,0xc7b7ac,1.02));
box(floor,0,-.075,0,16,.15,30);
box(timberMat,0,5.38,0,16,.16,30);
box(wall,-8,2.65,0,.14,5.3,30);
box(oak,8,2.65,0,.14,5.3,30);
box(wall,0,2.65,15,16,5.3,.12);
box(wall,0,2.65,-15,16,5.3,.12);
// Recessed garden court with staggered limestone courses.
const limestone=[0xe0c3a0,0xf0dbc3,0xcbb090,0xe9d1ac].map(c=>mat(c));
for(let r=0;r<24;r++){
  for(let i=0;i<20;i++){
    const m=limestone[Math.floor(rnd()*4)];
    if(i<17)box(m,-7.87,.111+r*.22,1+i*.82+(r%2)*.41,.16,.207,.805);
    box(m,-7.6+i*.8+(r%2)*.4,.111+r*.22,-14.87,.782,.207,.16);
    if(i<10) box(m,-7.6+i*.76+(r%2)*.38,.111+r*.22,1.1,.746,.207,.16);
  }
}
box(timberMat,-4.05,5.18,7.65,7.77,.19,12.85);
for(let i=0;i<22;i++)box(oak,-7.76+i*.35,5.063,7.65,.02,.028,12.85);
box(wall,2.67,4.42,7.8,5.9,.16,14.4);
for(let i=0;i<8;i++){
  const z=1.48+i*1.8;
  box(champagne,5.28,2.19,z,.31,4.39,.3);
  box(white,5.5,2.19,z+.88,.09,4.28,1.48);
  box(strip,5.05,2.15,z,.045,4,.12);
  box(white,.12,.018,z,.18,.022,.18);
  glow(.12,.084,z,.6);
  if(i%2===0)light(4.34,2.51,z+1,6,5.6);
}
for(const z of [1.57,14.45]){
  box(floor,-.22,2.53,z,.77,5.06,.8);
  box(strip,-.22,4.94,z,.83,.07,.84);
}
function planter(x,z,w,d,n){
  box(dark,x,.105,z,w,.21,d);
  for(let i=0;i<n;i++){
    const px=x+(rnd()-.5)*w,pz=z+(rnd()-.5)*d,h=.16+rnd()*.34;
    for(let j=0;j<6;j++){
      const a=j*1.047;
      oval(j%2?green:olive,px+.12*Math.sin(a),.25+h*.36,pz+.12*Math.cos(a),.072,h,.055,.78,a,0);
    }
  }
}
planter(-.94,7.2,1.24,9.1,120);
planter(-4.8,2.15,5.95,1.43,105);
planter(-7.05,7,.99,7.2,90);
box(floor,-4.08,.135,7,4.82,.27,8.09);
box(brass,-4.08,.21,7,4.88,.04,8.16);
for(const z of [4.4,7.8,10.6]){
  const x=-6.89;
  line(oak,vector(x,.18,z),vector(x,1.82,z),.062);
  for(let i=0;i<23;i++){
    const a=i*2.399,b=.45+rnd()*.9;
    const stem=vector(x,1.85,z), tip=vector(x+Math.sin(a)*.84*b,1.63+rnd()*.69,z+Math.cos(a)*.89*b);
    const mid=stem.clone().lerp(tip,.55);mid.y+=.29;
    line(green,stem,mid,.034);line(olive,mid,tip,.03);
  }
  light(x+.43,.55,z,3.3,3.65);
}

const pillar=-1.12;
for(let j=0;j<21;j++)for(let i=0;i<24;i++){
  const a=i*2*pi/24,r=.433+.019*Math.sin(j*1.12+i*1.56);
  box(j<9?limestone[i%4]:i%3?brass:champagne,pillar+Math.sin(a)*r,.28+j*.137,9+Math.cos(a)*r,.107,.129,.082,0,a,j<9?0:.42*Math.sin(i+j));
}

mesh(new T.CylinderGeometry(.69,.435,.29,32),champagne,pillar,3.21,9);
mesh(new T.CylinderGeometry(.63,.63,.032,32),white,pillar,3.36,9);
light(pillar,3.53,9,4,4);
function seat(x,y,z,rotation){
  for(const [dx,dy,dz,w,h,d] of [[0,.31,0,1.13,.39,.88],[0,.73,-.42,1.18,.78,.21],[-.55,.52,0,.17,.55,.96],[.55,.52,0,.17,.55,.96]]){
    const X=x+dx*Math.cos(rotation)+dz*Math.sin(rotation),Z=z+dz*Math.cos(rotation)-dx*Math.sin(rotation);
    mesh(new RoundedBoxGeometry(w,h,d,3,.069),leather,X,y+dy,Z).rotation.y=rotation;
  }
  box(brass,x,y+.11,z,1,.12,.71,0,rotation);
}
seat(-5.63,.27,6.5,pi/2);seat(-3.62,.27,3.68,0);
box(dark,-4.24,.55,6.39,1.02,.57,1.02);
box(floor,-4.24,.94,6.39,1.17,.23,1.17);
box(strip,-4.24,.858,6.39,1.18,.036,1.18);
line(brass,vector(-4.24,5.1,6.39),vector(-4.24,4.35,6.39),.023);
for(let i=0;i<32;i++){
  const a=i*pi/16;
  for(let j=0;j<7;j++){
    const r=.54*Math.cos(j*.208);
    oval(j%3?white:champagne,-4.24+Math.cos(a)*r,4.36-j*.083,6.39+Math.sin(a)*r,.034,.057,.034);
  }
}
glow(-4.24,4.09,6.39,1.65);light(-4.24,3.8,6.39,12,7);
// Three broad steps rise into the reception lounge.
for(let i=0;i<3;i++){
  const h=.14*(i+1),z=-1.3-i*.58;
  box(floor,0,h/2,z,15.9,h,.6);
  box(brass,0,h-.035,z+.302,15.9,.05,.025);
  box(strip,0,h-.082,z+.306,15.9,.018,.022);
}
box(floor,0,.21,-8.86,16,.42,12.26);
for(let i=0;i<93;i++){
  box(i%4?timberMat:brass,-5.94,3.81,.87-i*.166,.35,2.84,.077);
  box(timberMat,7.84,2.7,.87-i*.166,.16,5.24,.16);
}
box(strip,-5.76,2.45,-6.7,.055,.054,15.4);
for(const x of [-5.62,7.55])box(strip,x,5.24,-6.9,.065,.061,15.5);
for(let j=0;j<5;j++){
  const z=.78-j*3.06;
  const a=vector(-5.7,5.26,z),b=vector(7.65,5.26,z-3.06);
  const center=vector(j%2?3:-1,5.26,z-1.36);
  for(const p of [a,b,vector(a.x,a.y,b.z),vector(b.x,b.y,a.z)])line(strip,p,center,.016);
  line(strip,a,vector(b.x,b.y,z),.016);
  if(j%2===0)light(1.75,4.7,z-2,9,7);
}
for(const z of [-3.96,-10.82]){
  box(floor,5.74,2.7,z,1.23,5.3,1.35);
  for(const h of [1.7,3.42])box(brass,5.74,h,z,1.25,.026,1.37);
}
for(const x of [-4.93,-3.63,-2.33])seat(x,.42,-11.74,0);
for(const x of [-4.84,-2.22])seat(x,.42,-8.16,pi);
box(dark,-3.55,.71,-9.94,1.98,.55,1.04);
box(champagne,-3.55,1,-9.94,2.08,.08,1.13);
for(let i=0;i<48;i++){
  const a=i*pi/24,r=1.04+.32*Math.sin(7*a);
  line(brass,vector(-3.61,3.08,-14.62),vector(-3.61+Math.cos(a)*r,3.08+Math.sin(a)*r,-14.62),.023);
  oval(champagne,-3.61+Math.cos(a)*r,3.08+Math.sin(a)*r,-14.62,.055,.055,.055);
}
light(-3.5,3.8,-13.34,7,4);
const lift=2.26;
box(dark,lift,4.03,-13.84,4.6,.94,.24);
box(timberMat,lift,2.1,-14.71,2.6,3.4,.12);
box(strip,lift,3.48,-14.11,2.6,.05,1.22);
box(brass,lift,1.46,-14.59,2.6,.06,.07);
for(const side of [-1,1]){
  box(timberMat,lift+side*1.71,2.06,-13.68,1.04,3.38,.16);
  box(champagne,lift+side*1.17,2,-14.09,.12,3.22,1.21);
}
for(const s of [-1,1]){
  box(brass,lift+s*1.3,2.04,-13.43,.19,3.25,.36);
  box(strip,lift+s*1.16,2.05,-13.25,.04,3.25,.042);
}
box(brass,lift,3.67,-13.37,2.79,.18,.26);
const doors=[-1,1].map(s=>mesh(new T.BoxGeometry(1.127,3.13,.105),brass,lift+s*.57,2,-13.39));
const display=surface(c=>{
  c.fillStyle="#241710";c.fillRect(0,0,1024,1024);
  c.fillStyle="#ffe4ab";c.textAlign="center";c.font="190px Georgia";c.fillText("50F",512,540);
  c.font="94px Georgia";c.fillText("M Y   R O O M",512,700);
});
mesh(new T.PlaneGeometry(1.53,1.02),new T.MeshBasicMaterial({map:display}),lift,3.89,-13.206);
light(lift,3.7,-11.82,5,4);
for(const {g,m,poses} of batches.values()){
  const batch=new T.InstancedMesh(g,m,poses.length);
  poses.forEach((matrix,i)=>batch.setMatrixAt(i,matrix));scene.add(batch);
}

const smooth=T.MathUtils.smoothstep, clamp=T.MathUtils.clamp;
const fade=document.querySelector("#fade"),stage=document.querySelector("#stage");
let progress=location.hash==="#lounge" ? .64:0,yaw=0,pitch=0,drag=null,playing=false,prev=0;
function draw(){
  const t=progress,z=12.05-25.8*t;
  const steps=smooth(-z,1,2.77);
  camera.position.set(1.02+1.24*smooth(t,.44,.93),1.57+steps*.42,z);
  camera.rotation.order="YXZ";
  camera.rotation.set(-.035+pitch,.77*(1-smooth(t,.03,.29))+.23*Math.sin(pi*smooth(t,.42,.89))+yaw,0);
  const opening=smooth(t,.849,.969);
  doors.forEach((o,i)=>o.position.x=lift+(i?1:-1)*(.57+opening*1.17));
  fade.style.opacity=smooth(t,.94,1);
  renderer.render(scene,camera);
}
function advance(now){
  if(!playing)return;
  progress=Math.min(1,progress+Math.min(.1,(now-prev)/1000)/10);
  prev=now;draw();
  if(progress>=1){location.assign("./room.html");return}
  requestAnimationFrame(advance);
}
function toggle(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){location.assign("./room.html");return}
  playing=!playing;
  go.textContent=playing?"一時停止":"MY ROOM へ進む　→";
  if(playing){
    yaw=pitch=0;prev=performance.now();
    stage.textContent="GRAND LOBBY   ·   50F";
    requestAnimationFrame(advance);
  }
}
go.onclick=toggle;
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,yaw,pitch};
};
canvas.onpointermove=e=>{
  if(!drag)return;
  yaw=drag.yaw+(e.clientX-drag.x)*.005;
  pitch=clamp(drag.pitch+(e.clientY-drag.y)*.005,-1.38,1.38);
  draw();
};
canvas.onpointerup=e=>{
  if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)toggle();
  drag=null;
};
canvas.onpointercancel=()=>drag=null;
function move(amount){
  if(playing)toggle();
  progress=clamp(progress+amount,0,1);draw();
  if(progress===1)location.assign("./room.html");
}
canvas.onwheel=e=>{e.preventDefault();move(e.deltaY*.00048)};
window.onkeydown=e=>{
  if(e.key==="ArrowUp")move(.04);
  if(e.key==="ArrowDown")move(-.04);
  if(e.key==="Escape"){yaw=pitch=0;draw()}
};
window.onpageshow=e=>{
  if(e.persisted){playing=false;progress=0;go.textContent="MY ROOM へ進む　→";draw()}
};
function resize(){
  renderer.setSize(innerWidth,innerHeight,false);
  camera.aspect=innerWidth/innerHeight;
  camera.fov=innerWidth<innerHeight?86:68;
  camera.updateProjectionMatrix();draw();
}
window.onresize=resize;
resize();
