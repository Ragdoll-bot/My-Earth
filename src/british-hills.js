import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const canvas=document.querySelector("canvas"),button=document.querySelector("#tour");
const renderer=new T.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.12;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.035,65);
const pi=Math.PI, tau=pi*2;
let seed=347;
function random(){return (seed=seed*16807%2147483647)/2147483647}
function texture(draw,n=512){
  const el=document.createElement("canvas");el.width=el.height=n;
  const c=el.getContext("2d");draw(c,n);
  const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;
  return map;
}
const mat=(color,options={})=>new T.MeshStandardMaterial({color,...options});
const grain=texture((c,n)=>{
  c.fillStyle="#ac6541";c.fillRect(0,0,n,n);
  for(let i=0;i<3600;i++){
    const x=random()*n;c.strokeStyle=random()<.5?"#36100826":"#ffd38216";
    c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x-9,100,x+8,280,x,512);c.stroke();
  }
});
const rugMap=texture((c,n)=>{
  c.fillStyle="#233e54";c.fillRect(0,0,n,n);
  for(const i of [6,16,49,56,67,74,438,445,456,463,496,506]){
    c.fillStyle=i%2?"#af8960":"#9caeae";c.fillRect(i,0,3,n);
  }
  function flower(x,y,r){
    c.save();c.translate(x,y);
    for(let k=0;k<12;k++){
      c.rotate(pi/6);c.fillStyle=k%2?"#dac29a":"#859990";c.beginPath();
      c.ellipse(0,r*.61,r*.14,r*.38,0,0,tau);c.fill();
    }
    c.fillStyle="#b97854";c.beginPath();c.arc(0,0,r*.29,0,tau);c.fill();c.restore();
  }
  for(let y=0;y<=512;y+=32){
    flower(33,y,14);flower(479,y,14);
    for(let x=96;x<425;x+=32)flower(x,y,9);
  }
  for(let y=0;y<=512;y+=128){
    flower(256,y,58);flower(148,y+64,42);flower(364,y+64,42);
    c.strokeStyle="#d7b17d";c.lineWidth=3;c.beginPath();c.moveTo(256,y-73);c.lineTo(401,y);c.lineTo(256,y+73);c.lineTo(111,y);c.closePath();c.stroke();
  }
  for(let i=0;i<42000;i++){c.fillStyle=random()<.5?"#120a153b":"#ecd7ab34";c.fillRect(random()*n,random()*n,2,2)}
},512);
rugMap.repeat.set(1,9);
const carpet=mat(0xffffff,{map:rugMap});
const wood=mat(0x935343,{map:grain,roughness:.46}),dark=mat(0x321916,{map:grain}),gold=mat(0xd1a45d,{metalness:.37,roughness:.29});
const ivory=mat(0xffedd2),cream=mat(0xe8cfaa),rose=mat(0xd2a48c),wine=mat(0x742435),velvet=mat(0xa94b59),blush=mat(0xc27873),blue=mat(0x283246);
const bulb=new T.MeshBasicMaterial({color:0xfff1c6,toneMapped:false});
const crystal=mat(0xfff2db,{emissive:0x77512b,roughness:.12});
const sky=new T.MeshBasicMaterial({color:0xe8f6ff,toneMapped:false});
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,16,12),rod=new T.CylinderGeometry(1,1,1,12);
const batches=new Map(),pose=new T.Object3D();
function part(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ry,rz);pose.updateMatrix();
  const key=g.uuid+m.uuid;
  if(!batches.has(key))batches.set(key,{g,m,poses:[]});
  batches.get(key).poses.push(pose.matrix.clone());
}
const box=(...v)=>part(cube,...v),oval=(...v)=>part(ball,...v);
const pole=(m,x,y,z,r,h)=>part(rod,m,x,y,z,r,h,r);
function mesh(g,m,x,y,z){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o;
}
function cushion(m,x,y,z,w,h,d,r=.09){
  return mesh(new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z);
}
function ring(m,x,y,z,r,width){
  const o=mesh(new T.TorusGeometry(r,width,8,72),m,x,y,z);o.rotation.x=pi/2;return o;
}
function light(x,y,z,power,reach,color=0xffc888){
  const l=new T.PointLight(color,power,reach,1.65);l.position.set(x,y,z);scene.add(l);
}
const halo=texture(c=>{
  const g=c.createRadialGradient(256,256,0,256,256,256);
  g.addColorStop(0,"#fff8d4");g.addColorStop(.2,"#ffd68d80");g.addColorStop(1,"#ffca7000");
  c.fillStyle=g;c.fillRect(0,0,512,512);
},512);
const glow=new T.SpriteMaterial({map:halo,opacity:.48,blending:T.AdditiveBlending,depthWrite:false,transparent:true});
function candle(x,y,z,s){
  pole(ivory,x,y,z,.023*s,.18*s);
  oval(bulb,x,y+.13*s,z,.04*s,.082*s,.04*s);
  const o=new T.Sprite(glow);o.position.set(x,y+.13*s,z);o.scale.setScalar(.64*s);scene.add(o);
}
function chandelier(x,ceiling,z,s,count){
  const y=ceiling-1.1*s;
  pole(gold,x,y+.52*s,z,.026*s,1.15*s);
  for(const h of [.03,.22,.68,1.05])oval(gold,x,y+h*s,z,.12*s,.085*s,.12*s);
  for(let i=0;i<count;i++){
    const a=i*tau/count,dx=Math.cos(a),dz=Math.sin(a);
    const v=(r,h)=>new T.Vector3(x+dx*r*s,y+h*s,z+dz*r*s);
    const curve=new T.CatmullRomCurve3([v(0,.1),v(.26,-.02),v(.46,.01),v(.49,.19)]);
    mesh(new T.TubeGeometry(curve,14,.015*s,6),gold,0,0,0);
    const p=v(.49,.29);candle(p.x,p.y,p.z,s);
    for(let j=0;j<=13;j++){
      const t=j/13;
      const q=v(.45*t,-.035-.24*Math.sin(t*pi));
      oval(crystal,q.x,q.y,q.z,.018*s,.024*s,.018*s);
      if(j%2===0){
        const b=v(.17*Math.sin(t*pi),.09+t*.67);
        oval(crystal,b.x,b.y,b.z,.032*s,.054*s,.032*s);
      }
    }
    const drop=v(.45,-.085);
    oval(crystal,drop.x,drop.y,drop.z,.026*s,.086*s,.026*s);
  }
}
scene.add(new T.HemisphereLight(0xfff1e2,0xb69c99,1.13));
const sun=new T.DirectionalLight(0xffeddc,1.12);sun.position.set(-4,6,3);scene.add(sun);
// Mahogany gallery, looking down the runner toward the double doors.
box(cream,0,-.07,10,4.4,.14,20);
box(carpet,0,.009,10,2.38,.018,20);
box(ivory,0,3.69,10,4.5,.16,20);
box(wood,0,1.8,20,4.5,3.6,.14);
for(const s of [-1,1]){
  box(wood,s*2.22,1.8,10,.12,3.6,20);
  for(const h of [.1,1.02,3.26,3.49])box(dark,s*2.1,h,10,.2,.14,20);
  for(let i=0;i<20;i++){
    const z=i+.5;
    for(const [y,h] of [[.56,.72],[2.13,1.94]]){
      box(dark,s*2.145,y,z,.065,h,.94);
      box(wood,s*2.1,y,z,.07,h-.09,.83);
      for(const k of [-1,1]){
        box(dark,s*2.05,y,z+k*.35,.035,h-.24,.023);
        box(dark,s*2.05,y+k*(h-.24)/2,z,.035,.024,.72);
      }
    }
  }
}
for(let i=0;i<5;i++){
  const z=2+4*i;
  box(dark,0,3.51,z-2,4.35,.22,.23);
  box(gold,0,3.39,z-2,4.1,.018,.14);
  for(const s of [-1,1])box(dark,s*2,1.8,z-2,.23,3.6,.24);
  box(sky,-2.025,2.08,z,.04,2.5,2.12);
  for(const side of [-1,1]){
    for(let k=0;k<6;k++)oval(wine,-1.95+.04*(k%2),2.12,z+side*(.85+k*.059),.115,1.56,.09);
    oval(wine,-1.91,3.3,z+side*.51,.13,.24,.58);
  }
  box(wood,-1.8,.16,z,.53,.32,1.82);
  cushion(velvet,-1.79,.47,z,.56,.37,1.85);
  cushion(wine,-1.98,.83,z,.16,.65,1.85);
  chandelier(0,3.59,z,.79,7);
  light(-1.44,2.33,z,5.2,5,0xffe2bd);
  box(gold,1.98,2.21,z,.12,.4,.14);
  for(const s of [-1,1])candle(1.82,2.33,z+s*.13,.85);
  for(const k of [-1,1])box(dark,1.72,.24,z+.49*k,.09,.48,.09);
  cushion(wine,1.72,.53,z,.48,.15,1.28,.05);
}
for(const s of [-1,1]){
  box(wood,s*1.63,1.82,0,1.16,3.64,.19);
  box(dark,s*1.06,1.51,.1,.15,3.02,.32);
}
box(wood,0,3.3,0,2.1,.69,.2);
box(gold,0,3.21,.124,.84,.17,.04);
const doors=[-1,1].map(s=>{
  const door=new T.Group();door.position.set(s*1.01,0,0);scene.add(door);
  function piece(m,x,y,z,w,h,d){
    const o=new T.Mesh(cube,m);o.position.set(-s*x,y,z);o.scale.set(w,h,d);door.add(o);
  }
  piece(wood,.5,1.47,0,1,2.94,.1);
  for(const y of [.51,1.48,2.45]){
    piece(dark,.5,y,.06,.83,.8,.045);
    piece(wood,.5,y,.088,.73,.69,.045);
  }
  piece(gold,.86,1.13,.15,.07,.24,.1);return door;
});
// Suite: ornamental ceiling, tall sash windows and garnet half-tester bed.
const rug=rugMap.clone();rug.repeat.set(2,3);rug.needsUpdate=true;
box(mat(0xddd0bc,{map:rug}),0,-.05,-5.5,10,.1,11);
box(rose,0,2.29,-11.05,10,4.58,.1);
box(ivory,0,4.56,-5.5,10,.12,11);
for(const s of [-1,1]){
  box(rose,s*5.04,2.25,-5.5,.1,4.5,11);
  box(rose,s*3,2.25,.07,4,4.5,.1);
  for(const [h,m,w] of [[.44,wood,.88],[.91,dark,.08],[4.09,cream,.28],[4.38,dark,.22]]){
    box(m,s*4.94,h,-5.5,.14,w,11);
    if(s<0) box(m,0,h,-10.94,10,w,.105);
    else for(const side of [-1,1])box(m,side*3,h,-.018,4,w,.105);
  }
}
// Keep the doorway clear when looking back.
box(rose,0,3.76,.03,2,1.5,.16);
for(const z of [-3,-7.85]){
  box(sky,-4.84,2.37,z,.08,2.96,2.84);
  for(const k of [-1,0,1])box(ivory,-4.77,2.37,z+k*.89,.055,3,.045);
  box(ivory,-4.76,2.52,z,.07,.045,2.86);
  for(const s of [-1,1]){
    for(let k=0;k<8;k++){
      oval(k%2?ivory:cream,-4.64+.055*(k%2),2.04,z+s*(1.24+.061*k),.155,2.18,.096);
    }
    for(let k=0;k<5;k++)oval(cream,-4.48,3.96+k*.064,z+s*.71,.13,.32,.81);
    box(gold,-4.58,1.36,z+s*1.45,.4,.09,.56);
  }
  light(-4.21,2.25,z,6.5,6,0xc4dfff);
}
for(const [x,z] of [[-4.63,-5.4],[-.76,-10.62],[4.6,-5.5]]){
  oval(gold,x,2.87,z,.1,.22,.115);
  for(const s of [-1,1])candle(x+s*.15,3,z+s*.075,1);
  light(x,3,z,2.3,2.9);
}
const cx=-.55,cz=-5.9;
pole(cream,cx,4.46,cz,2.26,.095);
for(const [r,m] of [[.29,gold],[1.78,ivory],[1.85,gold],[2.13,ivory],[2.26,cream],[3.54,cream],[3.64,ivory]]){
  ring(m,cx,4.392,cz,r,.038);
}
for(let i=0;i<16;i++){
  const a=i*pi/8;
  const loop=ring(ivory,cx+.88*Math.cos(a),4.38,cz+.88*Math.sin(a),.86,.022);
  loop.scale.y=.49;loop.rotation.order="YXZ";loop.rotation.y=-a;
  ring(cream,cx+2.81*Math.cos(a),4.45,cz+2.81*Math.sin(a),.57,.036);
  oval(gold,cx+2.26*Math.cos(a),4.37,cz+2.26*Math.sin(a),.066,.058,.066);
}
for(let i=0;i<160;i++){
  const a=i*tau/160;
  oval(ivory,cx+2.205*Math.cos(a),4.38,cz+2.205*Math.sin(a),.042,.047,.042);
}
chandelier(cx,4.4,cz,1.47,12);
light(cx,3.47,cz,5.8,7);
const dustyRose=mat(0xc77e84),roseSilk=mat(0xdfaaa2),roseTrim=mat(0x9e4858);
const bx=2.35;
box(dark,bx,.39,-9.15,3.4,.54,3.6);
cushion(dustyRose,bx,.87,-9.14,3.52,.59,3.64,.22);
cushion(roseSilk,bx,1.15,-8.7,3.56,.19,2.78);
cushion(blue,bx,1.54,-10.66,3.63,1.84,.24,.12);
oval(blue,bx,2.23,-10.6,1.36,.69,.15);
for(const s of [-1,1]){
  cushion(dustyRose,bx+s*.79,1.42,-10.05,1.41,.46,.74,.19).rotation.x=.3;
  for(const z of [-10.63,-7.42]){
    pole(dark,bx+s*1.73,1.99,z,.074,3.96);
    for(const y of [.78,1.2,3.8,4])oval(gold,bx+s*1.73,y,z,.11,.14,.11);
  }
  for(let i=0;i<10;i++){
    const k=i*.057;
    box(i%2?wine:dark,bx+s*(1.59+k),2.27,-9.91+.045*(i%2),.079,3.68,.14,0,0,s*.17);
    box(gold,bx+s*(1.59+k),2.27,-9.82,.012,3.68,.012,0,0,s*.17);
  }
  box(roseTrim,bx+s*1.78,3.86,-9.01,.16,.45,3.68);
}
box(roseTrim,bx,4,-9,3.84,.14,3.74);
for(let i=-22;i<=22;i++){
  oval(roseTrim,bx+i*.085,3.79,-7.17,.077,.3,.118);
  oval(gold,bx+i*.085,3.51,-7.17,.029,.033,.028);
}
function table(x,z,w,d,h){
  box(wood,x,h,z,w,.105,d);
  for(const a of [-1,1])for(const b of [-1,1])pole(dark,x+a*w*.43,h/2,z+b*d*.39,.041,h);
}
function lamp(x,y,z){
  oval(ivory,x,y+.24,z,.15,.26,.15);
  pole(gold,x,y+.51,z,.043,.34);
  mesh(new T.CylinderGeometry(.14,.38,.34,32),mat(0xffe5aa,{emissive:0x9e6532}),x,y+.77,z);
  oval(gold,x,y+.977,z,.036,.055,.036);
}
table(.01,-9.95,1.02,1.04,.75);lamp(0,.82,-9.95);
table(2.34,-6.52,2.43,.67,.43);
cushion(cream,2.34,.57,-6.52,2.52,.26,.72);
table(-.14,-4.68,3.66,.77,.9);
for(const s of [-1,1])lamp(-.14+s*1.45,.96,-4.68);
oval(cream,-.14,1.23,-4.68,.247,.35,.247);
pole(gold,-.14,1.49,-4.68,.192,.075);
const floral=[mat(0xf6ead4),mat(0xe4b4a1),wine,mat(0x44543a)];
for(let i=0;i<69;i++){
  const a=i*2.39996,r=Math.sqrt(random())*.64;
  const x=-.14+r*Math.cos(a),y=1.62+.44*(.68-r)+random()*.13,z=-4.68+r*.67*Math.sin(a);
  const dir=new T.Vector3(x+.14,y-1.36,z+4.68);
  const stem=mesh(new T.CylinderGeometry(.009,.011,dir.length(),5),floral[3],(x-.14)/2,(y+1.36)/2,(z-4.68)/2);
  stem.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
  oval(floral[3],x,y-.065,z,.065,.146,.039,0,a,1.08);
  const petal=floral[i%3];
  for(let k=0;k<5;k++){
    const t=k*tau/5;
    oval(petal,x+.043*Math.cos(t),y+.038*Math.sin(t),z,.039,.038,.051,0,t);
  }
  oval(gold,x,y,z+.045,.018,.018,.018);
}
for(let i=0;i<11;i++){
  const a=i*pi/10;
  oval(gold,bx+.86*Math.cos(a),2.18+.56*Math.sin(a),-10.426,.031,.05,.03);
}
for(let i=0;i<8;i++){
  const a=i*pi/4;
  oval(gold,bx+.115*Math.cos(a),2.29+.115*Math.sin(a),-10.43,.041,.11,.021,0,0,a-pi/2);
}
// Tufted Chesterfield, lounge chairs and console mirror.
cushion(roseTrim,-.2,.34,-3.62,3.52,.49,1.24,.19);
for(let i=-1;i<=1;i++)cushion(roseSilk,-.2+i*.96,.617,-3.52,.95,.22,.88);
for(let i=-10;i<=10;i++)cushion(dustyRose,-.2+i*.15,.85,-4.04,.23,.78,.34,.11);
for(const s of [-1,1]){
  cushion(dustyRose,-.2+s*1.61,.68,-3.54,.38,.75,1.27,.18);
  cushion(roseSilk,-.2+s*.99,.91,-3.71,.74,.64,.24,.11).rotation.set(-.24,s*.25,.14*s);
}
for(let i=-8;i<=8;i++)for(const y of [.79,1.065])oval(wine,-.2+i*.19,y,-3.864,.032,.032,.023);
for(const z of [-6.24,-8.46]){
  cushion(velvet,-3.39,.53,z,1,.24,.83);
  cushion(wine,-3.39,1,z+(z<-7?-.37:.37),1,.97,.2);
  for(const s of [-1,1])for(const k of [-1,1])pole(dark,-3.39+s*.41,.24,z+k*.3,.042,.5);
}
pole(wood,-3.38,.75,-7.32,.76,.09);pole(dark,-3.38,.39,-7.32,.095,.78);
box(dark,-4.46,1.45,-5.41,.16,2.88,1.25);
box(mat(0x938c83,{metalness:.3}),-4.36,1.52,-5.41,.044,2.41,1.04);
for(const {g,m,poses} of batches.values()){
  const batch=new T.InstancedMesh(g,m,poses.length);
  poses.forEach((p,i)=>batch.setMatrixAt(i,p));scene.add(batch);
}
let progress=location.hash==="#suite"?1:0,target=progress,yaw=0,pitch=0,drag=null;
const clamp=T.MathUtils.clamp;
function draw(){
  const suite=T.MathUtils.smoothstep(progress,.81,1);
  const open=T.MathUtils.smoothstep(progress,.57,.82);
  doors.forEach((door,i)=>door.rotation.y=(i?-1:1)*open*1.51);
  camera.position.set(0,1.58+.07*suite,16.84-18.02*progress);
  camera.rotation.order="YXZ";
  camera.rotation.set(pitch-.046+suite*.224,yaw+suite*.12,0);
  camera.fov=(innerWidth<innerHeight?79:64)+suite*11;
  camera.updateProjectionMatrix();
  renderer.render(scene,camera);
  button.textContent=target>.5?"←　廊下へ戻る":"客室へ進む　→";
}
let last=0,request=0;
function advance(now){
  const step=Math.min(.1,(now-last)/1000)/6;
  last=now;
  progress+=clamp(target-progress,-step,step);
  draw();
  request=progress===target?0:requestAnimationFrame(advance);
}
function travel(value){
  target=clamp(value,0,1);
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)progress=target;
  if(!request){last=performance.now();request=requestAnimationFrame(advance)}
}
function toggle(){yaw=pitch=0;travel(target>.5?0:1)}
button.onclick=toggle;
canvas.onwheel=e=>{e.preventDefault();travel(target+e.deltaY*.001)};
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,yaw,pitch};
};
canvas.onpointermove=e=>{
  if(!drag)return;
  yaw=drag.yaw+(e.clientX-drag.x)*.005;
  pitch=clamp(drag.pitch+(e.clientY-drag.y)*.005,-1.35,1.36);
  draw();
};
canvas.onpointerup=e=>{
  if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5&&progress<.98)toggle();
  drag=null;
};
canvas.onpointercancel=()=>drag=null;
window.onkeydown=e=>{
  if(e.key==="ArrowUp")travel(target+.1);
  if(e.key==="ArrowDown")travel(target-.1);
  if(e.key==="Escape"){yaw=pitch=0;draw()}
};
function resize(){
  renderer.setSize(innerWidth,innerHeight,false);
  camera.aspect=innerWidth/innerHeight;
  draw();
}
window.onresize=resize;
resize();
