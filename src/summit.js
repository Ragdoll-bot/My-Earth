import {createMarket} from "./market.js";
import * as T from "three";
import {townGreen} from "./town-palette.js";
const canvas=document.querySelector("canvas"), renderer=new T.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
const scene=new T.Scene(), camera=new T.PerspectiveCamera(64,1,.04,780);
const pi=Math.PI,tau=2*pi,V=(...a)=>new T.Vector3(...a);
let seed=1814;
const rand=()=> (seed=seed*16807%2147483647)/2147483647;
scene.fog=new T.FogExp2(0xd3e7f0,.0044);
const ambient=new T.HemisphereLight(0xfff9ee,0xd5e2d8,1.68);
scene.add(ambient);
const night={value:false};
const sun=new T.DirectionalLight(0xfff0cf,1.73);
sun.position.set(40,52,-25);scene.add(sun);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
sun.castShadow=true;
sun.target.position.set(-4,24,5);scene.add(sun.target);
Object.assign(sun.shadow.camera,{left:-36,right:36,top:29,bottom:-29,near:1,far:105});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.mapSize.set(2048,2048);
sun.shadow.normalBias=.035;
sun.shadow.bias=-.00015;
const mat=color=>new T.MeshStandardMaterial({color,roughness:.76});
const cream=mat("#fff5d9"),oak=mat("#b7804d"),steel=mat("#254748"),green=mat(townGreen),grass=mat("#87a864");
const glass=new T.MeshPhysicalMaterial({color:0xb7e7f6,transparent:true,opacity:.19,roughness:.19,side:T.DoubleSide,depthWrite:false});
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,14,10),rod=new T.CylinderGeometry(1,1,1,12);
const pose=new T.Object3D(),batches=new Map();
function batch(g,m){
  const key=g.uuid+m.uuid;
  if(!batches.has(key))batches.set(key,{g,m,poses:[]});
  pose.updateMatrix();batches.get(key).poses.push(pose.matrix.clone());
}
function shape(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ry,rz);batch(g,m);
}
const box=(...a)=>shape(cube,...a),ball=(...a)=>shape(sphere,...a);
function beam(m,a,b,r){
  const dir=b.clone().sub(a);
  pose.position.lerpVectors(a,b,.5);pose.scale.set(r,dir.length(),r);
  pose.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());batch(rod,m);
}
function mesh(g,m,x,y,z){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o;
}
const sky=new T.ShaderMaterial({
  uniforms:{night},
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 p;uniform bool night;
  void main(){
    vec3 n=normalize(p);
    vec3 col=mix(vec3(.78,.92,1.),vec3(.075,.38,.78),smoothstep(-.03,.64,n.y));
    float s=max(0.,dot(n,normalize(vec3(.58,.44,-1.))));
    gl_FragColor=vec4(col+vec3(1.,.91,.68)*(.42*pow(s,48.)+1.5*pow(s,2300.)),1.);
    if(night){
      float r=length(n-normalize(vec3(.31,.22,-1.)));
      vec3 dusk=mix(vec3(.097,.085,.19),vec3(.002,.006,.031),smoothstep(-.06,.34,n.y));
      gl_FragColor=vec4(dusk+vec3(.84,.9,1.)*(1.-smoothstep(.022,.024,r)+.23*exp(-16.*r)),1.);
    }
    #include <colorspace_fragment>
  }`
});
mesh(new T.SphereGeometry(470,48,24),sky,0,0,0);
const cloud=new T.MeshBasicMaterial({color:0xf3faff,transparent:true,opacity:.13,depthWrite:false});
for(let i=0;i<22;i++){
  const x=rand()*480-240,y=45+rand()*58;
  for(let j=0;j<8;j++)ball(cloud,x+j*3.7,y+rand()*3,-184-rand()*10,9,2+rand()*5,6);
}
const water=new T.ShaderMaterial({
  uniforms:{night,t:{value:0},nearColor:{value:new T.Color("#4fc1c8")},farColor:{value:new T.Color("#337faf")}},
  vertexShader:`varying vec3 p;
  void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 p;uniform bool night;uniform float t;uniform vec3 nearColor,farColor;
  void main(){
    float d=distance(cameraPosition,p);
    vec2 q=p.xz;
    float w=sin(q.y*3.7+t+sin(q.x*1.3))+sin(q.y*9.-t*.8+sin(q.x*.8+t))+sin(q.y*15.+q.x*2.4+t);
    float shimmer=pow(max(w/3.,0.),5.);
    vec3 col=mix(nearColor,farColor,smoothstep(0.,110.,d));
    col+=vec3(.014*w+shimmer*(.17+.65*exp(-abs(q.x+q.y*.45)*.04)))*(1.-smoothstep(95.,220.,d));
    gl_FragColor=vec4(mix(col,vec3(.65,.86,.99),smoothstep(95.,330.,d)),1.);
    if(night){
      float x=q.x+.31*q.y+w*.64;
      float lights=pow(.5+.5*sin(q.x*2.3+w*.8),6.)*smoothstep(48.,112.,-q.y);
      gl_FragColor=vec4(vec3(.005,.019,.054)+vec3(.48,.66,.95)*exp(-abs(x)*.17)*(.09+shimmer)
        +vec3(.94,.49,.14)*lights*(.08+shimmer),1.);
    }
    #include <colorspace_fragment>
  }`
});
mesh(new T.PlaneGeometry(720,720),water,0,0,0).rotation.x=-pi/2;
// Layered shorelines and distant ridges.
const ridges=[];
for(let k=0;k<4;k++){
  const g=new T.PlaneGeometry(540,1,220,1),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i);
    const h=9+8*k+5*Math.sin(.067*x+k)+6*Math.cos(.114*x+k*4)+rand()*2;
    p.setXYZ(i,x,p.getY(i)>0?h:-1,-123-k*39+7*Math.sin(x*.051));
  }
  g.computeVertexNormals();
  const color=[0x739c96,0x59849b,0x6184ac,0x4b7290][k];
  ridges.push({color,m:mesh(g,new T.MeshBasicMaterial({color,side:T.DoubleSide}),0,0,0).material});
}
for(const s of [-1,1])for(let i=0;i<28;i++){
  const x=s*(58+rand()*62),z=-11-rand()*98;
  ball(green,x,-2,z,12+rand()*18,6+rand()*17,11+rand()*19);
}
for(let i=0;i<160;i++){
  const x=rand()*87-44;
  box(i%2?cream:steel,x,1,-114+rand()*5,1+rand()*2,1+rand()*4,2);
}
const sailShape=new T.Shape();
sailShape.moveTo(0,0);sailShape.lineTo(0,3.1);sailShape.lineTo(1.56,0);
const sails=[];
for(const [x,z] of [[-18,-52],[14,-72],[3,-36],[35,-91]]){
  const boat=new T.Group();boat.position.set(x,.22,z);scene.add(boat);
  const sail=new T.Mesh(new T.ShapeGeometry(sailShape),new T.MeshBasicMaterial({color:0xfff9de,side:T.DoubleSide}));
  const hull=new T.Mesh(cube,cream);hull.scale.set(3,.42,1.1);boat.add(hull,sail);sails.push(boat);
}
const hillside=new T.PlaneGeometry(145,126,130,100);
hillside.rotateX(-pi/2);hillside.translate(0,0,30);
const hp=hillside.attributes.position;
for(let i=0;i<hp.count;i++){
  const x=hp.getX(i),z=hp.getZ(i);
  const edge=-9.5+1.2*Math.sin(x*.14);
  const h=24-26*T.MathUtils.smoothstep(edge-z,0,13);
  hp.setY(i,h-.08);
}
hillside.computeVertexNormals();mesh(hillside,grass,0,0,0);
for(let i=0;i<380;i++){
  const x=rand()*112-56,z=rand()*53-23;
  if(x>-34&&x<24&&z<21)continue;
  const y=24-26*T.MathUtils.smoothstep(-9.5+1.2*Math.sin(x*.14)-z,0,13);
  const r=.8+rand()*2.2;
  ball(i%3?green:grass,x,y+r*.45,z,r,r*1.52,r);
}
// Curved lavender beds and the path into the conservatory.
const flowerColors=["#784aaf","#a889dc","#f8e4cd","#eed56f","#bc75ac","#7150a1"].map(mat);
const bud=new T.IcosahedronGeometry(1,0);
const pathX=z=>-18+1.55*Math.sin(z*.38);
// Draw individual stems, leaf pairs and whorls at several stages of bloom.
const spray=new T.PlaneGeometry(1,1);
function herb(tone){
  const sheet=document.createElement("canvas");
  sheet.width=256;sheet.height=384;
  const c=sheet.getContext("2d");
  for(let j=0;j<32;j++){
    const x=30+rand()*196,y=65+rand()*128;
    const dx=(128-x)*.52+rand()*34-17;
    c.save();c.translate(x,y);c.rotate(-Math.atan2(dx,384-y));
    c.fillStyle=["#436042","#78915a","#647d59"][j%3];c.fillRect(-1,0,2.5,365);
    for(let k=0;k<10;k++){
      c.fillStyle=k<4?"#91a779":k<7?"#58764d":"#344f39";
      c.beginPath();c.ellipse(k%2?10:-10,52+k*25,4,29,k%2?.45:-.45,0,tau);c.fill();
    }
    for(let k=0;k<22;k++){
      c.fillStyle=tone;c.beginPath();
      c.ellipse((rand()-.5)*(6+k*.55),-55+k*3,3+rand()*2,5,rand(),0,tau);c.fill();
      c.fillStyle="rgba(255,245,238,.42)";c.fillRect(-3+rand()*6,-58+k*3,3,3);
    }
    c.restore();
  }
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;
  return new T.MeshStandardMaterial({map,alphaTest:.38,side:T.DoubleSide,roughness:1});
}
const herbs=["#9979cc","#7054ad","#fff1ca","#604197","#cc739f"].map(herb);
const stones=["#c9b698","#d7c6aa","#cebea5"].map(mat);
// Mottled limestone flags with staggered joints and fine mineral grains.
const paving=document.createElement("canvas");
paving.width=paving.height=512;
const pc=paving.getContext("2d");
pc.fillStyle="#80766a";pc.fillRect(0,0,512,512);
for(let row=0;row<8;row++)for(let col=-1;col<4;col++){
  const x=128*col+64*(row%2),y=row*64;
  pc.fillStyle=["#c2b49e","#b8ab9a","#cec1ac","#baac94"][Math.floor(rand()*4)];
  pc.fillRect(x+1,y+1,126,62);
  pc.fillStyle="#ffffff55";pc.fillRect(x+1,y+1,126,2);
}
for(let i=0;i<48000;i++){
  pc.fillStyle=i%2?"#fff8df30":"#49342723";
  pc.fillRect(rand()*512,rand()*512,1+rand()*3,1+rand());
}
const flags=new T.CanvasTexture(paving);
flags.colorSpace=T.SRGBColorSpace;flags.anisotropy=4;
const pathMat=new T.MeshStandardMaterial({map:flags,bumpMap:flags,bumpScale:.016});
const walkSurface=new T.PlaneGeometry(2.2,21,1,180);
walkSurface.rotateX(-pi/2);walkSurface.translate(0,24.03,2.5);
const vertices=walkSurface.attributes.position;
flags.wrapT=T.RepeatWrapping;flags.repeat.y=9.5;
for(let i=0;i<vertices.count;i++)vertices.setX(i,vertices.getX(i)+pathX(vertices.getZ(i)));
mesh(walkSurface,pathMat,0,0,0);
const shade=document.createElement("canvas");
shade.width=shade.height=128;
const sc=shade.getContext("2d"),fade=sc.createRadialGradient(64,64,0,64,64,64);
fade.addColorStop(0,"#211e17aa");fade.addColorStop(1,"#211e1700");
sc.fillStyle=fade;sc.fillRect(0,0,128,128);
const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false});
function groundShade(x,z,w,d,y=24.038){
  shape(spray,shadow,x,y,z,w,d,1,-pi/2);
}
for(let i=0;i<90;i++){
  const z=-8+i*.234;
  for(const side of [-1,1])groundShade(pathX(z)+side*1.16,z,.76,.78);
  for(const side of [-1,1])ball(stones[i%3],pathX(z)+side*1.1,24.02,z,.12,.08+rand()*.06,.16);
}
for(const s of [-1,1])for(let row=0;row<5;row++){
  const tint=herbs[row];
  for(let i=0;i<125;i++){
    const z=-8+i*.151;
    const x=pathX(z)+s*(1.7+row*1.06);
    if(x>-10.64)continue;
    if(Math.hypot(x+14,z-1)<1.55)continue;
    ball(green,x,24.02,z,.54,.21,.36);
    const h=.64+rand()*.29+.09*Math.sin(z*2+row);
    const angle=rand()*pi;
    for(let j=0;j<2;j++)
      shape(spray,tint,x+(rand()-.5)*.64,23.92+h/2,z,.76,h,1,0,angle+j*pi/2);
  }
}
const houseX=-19.45;
box(cream,houseX,24,15.8,9,.18,8);
for(const s of [-1,1]){
  const x=houseX+s*4.5;
  box(glass,x,25.7,15.8,.04,3.4,8);
  box(glass,houseX+s*2.25,28.33,15.8,4.92,.046,8,0,0,-s*.408);
  for(let i=0;i<=8;i++){
    const z=11.8+i;
    box(steel,x,25.75,z,.068,3.5,.068);
    beam(steel,V(x,27.46,z),V(houseX,29.39,z),.049);
  }
  for(const z of [11.8,19.8]){
    box(steel,houseX+s*1.2,25.76,z,.08,3.52,.08);
    box(glass,houseX+s*2.86,25.73,z,3.25,3.45,.036);
    box(steel,houseX,27.44,z,9,.075,.08);
  }
  for(let i=0;i<7;i++){
    const z=12.7+i;
    box(oak,houseX+s*3,24.46,z,1.41,.73,.93);
    box(steel,houseX+s*3,24.84,z,1.33,.04,.89);
    for(let k=0;k<7;k++){
      const px=houseX+s*3+rand()-.5,pz=z+rand()*.64-.32;
      const h=.48+rand()*.44;
      for(const a of [0,pi/2])shape(spray,herbs[i%5],px,24.84+h/2,pz,.58,h,1,0,a);
    }
    if(i%2===0){
      const px=houseX+s*2.25;
      for(const dx of [-.19,.19])beam(steel,V(px+dx,26.44,z),V(px,28.35,z),.012);
      shape(rod,oak,px,26.38,z,.23,.19,.23);
      for(let j=0;j<12;j++){
        const a=tau*j/12;
        ball(green,px+.23*Math.sin(a),26.4,z+.23*Math.cos(a),.08,.14+rand()*.32,.07);
      }
    }
  }
}
const wood=mat("#38252a"),red=mat("#c31a32"),pine=mat("#13584a"),pane=mat("#354858");
const bulb=new T.MeshBasicMaterial({color:0xffdf92});
const brick=["#995344","#ae604c","#934b40"].map(mat);
box(stones[1],17,23.95,9,14,.1,24);
for(let i=0;i<40;i++){
  const y=24.125+i*.25,gap=i<12?2:Math.sqrt(Math.max(0,4-(y-27)**2));
  for(const s of [-1,1]){
    for(let a=gap;a<4;){
      const w=Math.min(4-a,a===gap&&i%2?.26:.52);
      box(brick[Math.floor(rand()*3)],17+s*(a+w/2),y,14,w-.008,.242,1.4);
      a+=w;
    }
    if(i<12)box(cream,17+s*2.04,y,14,.28,.246,1.55);
  }
}
const brass=mat("#b88c47");
for(let i=0;i<23;i++){
  const a=pi*i/23;
  const block=new T.RingGeometry(1.89,i===11?2.46:2.22,6,1,a+.003,pi/23-.006);
  mesh(block,i%3?cream:stones[2],17,27,14.81);
}
mesh(new T.TorusGeometry(1.9,.04,8,64,pi),stones[1],17,27,14.8);
for(let i=-8;i<=8;i++)box(cream,17+i*.46,33.77,14.78,.16,.36,.36);
box(cream,17,33.59,14.74,8.12,.09,.24);
box(wood,17,34,14,8.45,.24,1.95);
box(cream,17,32,14.76,2.36,4,.16);
box(wood,17,31,14.88,1.94,1.73,.1);
for(const s of [-1,1]){
  for(let j=0;j<6;j++)box(j%2?wood:steel,17+s*(.09+j*.16),31,14.94,.152,1.71,.021);
  for(const y of [30.42,31,31.58]){
    box(brass,17+s*.49,y,14.97,.84,.04,.035);
    for(const k of [.14,.48,.82])ball(wood,17+s*k,y,15,.016,.016,.016);
  }
  shape(rod,wood,17+s*2.94,24.35,15.46,.38,.7,.38);
  shape(rod,brass,17+s*2.94,24.65,15.46,.4,.06,.4);
  shape(rod,oak,17+s*2.94,25,15.46,.06,.8,.06);
  for(let j=0;j<45;j++){
    const a=j*2.4,r=.45*Math.sin(j*pi/45);
    shape(bud,j%3?pine:green,17+s*2.94+r*Math.cos(a),25.65+.45*Math.cos(j*pi/45),15.46+r*Math.sin(a),.23,.24,.22);
  }
}
const dial=document.createElement("canvas");
dial.width=dial.height=768;
const pen=dial.getContext("2d");
pen.translate(384,384);
pen.fillStyle="#f4e6c7";pen.fillRect(-384,-384,768,768);
pen.fillStyle="#232829";pen.font="bold 74px Georgia";pen.textAlign="center";pen.textBaseline="middle";
for(let j=0;j<60;j++){
  pen.fillRect(-3,-371,6,j%5?14:24);
  if(j%5===0)pen.fillText(["XII","I","II","III","IV","V","VI","VII","VIII","IX","X","XI"][j/5],0,-296);
  pen.rotate(tau/60);
}
const face=new T.CanvasTexture(dial);face.colorSpace=T.SRGBColorSpace;
mesh(new T.CircleGeometry(.83,80),new T.MeshStandardMaterial({map:face}),17,33,15.02);
for(const r of [.52,.83,.89])mesh(new T.TorusGeometry(r,r===.83?.04:.014,8,80),r===.89?brass:steel,17,33,15.04);
const hands=[.46,.69].map((length,i)=>{
  const g=new T.BoxGeometry(i?.031:.057,length,.026);
  g.translate(0,length/2-.06,0);
  return mesh(g,i?wood:steel,17,33,15.08+i*.04);
});
ball(brass,17,33,15.16,.073,.073,.04);
function setClock(){
  const now=new Date();
  hands[0].rotation.z=-tau*(now.getHours()+now.getMinutes()/60)/12;
  hands[1].rotation.z=-tau*now.getMinutes()/60;
}
setClock();
setInterval(setClock,10000);
function bow(x,y,z){
  for(const s of [-1,1])ball(red,x+s*.22,y,z,.27,.15,.1,0,0,s*.24);
  ball(red,x,y,z,.13,.14,.13);
}
for(let i=0;i<72;i++){
  const a=i*tau/72,x=17+.89*Math.cos(a),y=27.63+.89*Math.sin(a);
  ball(pine,x,y,14.88,.21,.2,.17);
  if(i%2)ball(bulb,x,y,15.05,.037,.037,.037);
}
bow(17,28.45,15.12);
for(const side of [-1,1]){
  box(red,17+side*.32,27.88,15.13,.25,1.06,.065,0,0,side*.21);
  for(let i=0;i<3;i++){
    const end=V(17+side*(1.7+i*.58),26.1,15.24);
    const top=V(17,29.94,15.24);
    beam(oak,top,end,.009);
    for(let j=0;j<24;j++){
      const p=top.clone().lerp(end,j/24);
      ball(bulb,p.x,p.y,p.z,.024,.024,.024);
    }
  }
}
for(let j=0;j<5;j++){
  const starPoint=k=>V(17+.4*Math.sin(k*tau/5),30+.4*Math.cos(k*tau/5),15.25);
  beam(bulb,starPoint(j),starPoint(j+2),.023);
}
const walls=[mat("#fff0d6"),mat("#fff0d6")];
for(let i=0;i<3;i++){
  const x=13+4*i,m=walls[i%2];
  box(m,x,27,-1,4,6,4);
  for(let k=0;k<20;k++)box(m,x,30+k*.13,-1,4-k*.2,.14,4);
  for(const s of [-1,1]){
    box(wood,x+s,31.33,-1,3.58,.16,4.46,0,0,-s*.92);
    for(let k=0;k<21;k++)ball(bulb,x+s*k*.103,32.72-k*.135,1.25,.04,.04,.04);
    box(wood,x+s*1.95,27,1.05,.13,6,.14);
    box(wood,x+s*.91,28.5,1.09,1.24,2.14,.16);
    box(cream,x+s*.91,28.5,1.19,1.06,1.96,.06);
    box(pane,x+s*.91,28.5,1.24,.89,1.79,.05);
    for(const dx of [-.23,.23])box(cream,x+s*.91+dx,28.5,1.29,.025,1.8,.04);
    for(const y of [28.12,28.9])box(cream,x+s*.91,y,1.29,.9,.035,.04);
    box(wood,x+s*.91,27.47,1.42,1.28,.17,.39);
    for(let k=-5;k<=5;k++)ball(pine,x+s*.91+k*.105,27.61,1.48,.11,.12,.12);
    beam(wood,V(x+s*1.87,30,1.16),V(x+s*.06,32.43,1.16),.071);
    box(wood,x+s*1.55,25.25,2.6,.09,2.5,.09);
  }
  box(wood,x,29.7,1.08,.12,5.65,.12);
  for(const y of [27,30,31])box(wood,x,y,1.08,y===31?2.6:4,.14,.14);
  box(wood,x,25.4,1.03,3.6,2.8,.13);
}
createMarket({box,ball,beam,shape,mesh,rod,bud,mat,cream,red,pine,wood,oak,bulb,brass,V,rand});
const parasol=new T.ConeGeometry(1.56,.59,10);
for(const x of [12,22])for(const z of [9.3,12.6]){
  shape(rod,steel,x,25.2,z,.04,2.4,.04);
  shape(rod,oak,x,24.81,z,.8,.09,.8);
  for(const s of [-1,1])box(wood,x+s,24.26,z,.42,.52,1);
  shape(parasol,pine,x,26.58,z,1,1,1);
  shape(rod,red,x,26.28,z,1.55,.06,1.55);
  bow(x,26.95,z);
}
// Rose bed and bronze sculpture beside the lavender walk.
const bronze=mat("#38413d");
shape(rod,bronze,-14,24.21,1,1.35,.48,1.35);
for(const s of [-1,1])ball(bronze,-14+s*.32,25.25,1,.28,1.2+s*.16,.35,0,0,s*.08);
mesh(new T.TorusGeometry(.79,.09,10,44),bronze,-14,25.65,1).rotation.x=pi/2;
for(let i=0;i<130;i++){
  const a=i*2.4,r=.65+rand()*.63;
  ball(flowerColors[i%5],-14+r*Math.cos(a),24.49+rand()*.07,1+r*Math.sin(a),.1,.08,.1);
}
for(const s of [-1,1]){
  for(const y of [25.1,26.4,27.4])box(steel,houseX+s*4.5,y,15.8,.08,.06,8);
  for(let j=0;j<8;j++)beam(steel,V(houseX+s*4.5,26.4,11.8+j),V(houseX+s*4.5,27.4,12.8+j),.035);
}
// Stepped hillside beyond the lavender, with a flight of stone stairs.
const foliage=["#345334","#597641","#77934f","#48643d"].map(mat);
const rock=["#877963","#9e907a","#776d5c","#ab9983"].map(mat);
const bark=mat("#5b4836"),soil=mat("#554632");
for(let tier=0;tier<4;tier++){
  const x=-26.6-tier*1.65,y=24.38+tier*.46;
  for(const side of [-1,1]){
    const z=1+side*5.5;
    box(soil,x,(y+23.88)/2,z,1.7,y-23.88,9);
    for(let j=0;j<15;j++){
      const p=z-4.2+j*.6;
      for(let k=0;k<2;k++)box(rock[Math.floor(rand()*4)],x+.81,y-.11-k*.23,p,.22,.22,.587);
      box(stones[j%3],x+.81,y+.035,p,.33,.07,.597);
      ball(foliage[j%4],x-.39,y+.19,p,.52,.24+rand()*.31,.47);
      shape(spray,herbs[(tier+2)%5],x+.33,y+.29,p,.91,.7,1,0,pi/2);
    }
  }
  for(let j=0;j<3;j++){
    const h=tier*.46+(j+1)*.46/3;
    box(rock[j],x+.55-j*.55,23.94+h/2,1,.56,h+.12,2);
  }
}
for(const z of [.09,1.91]){
  beam(steel,V(-25.77,24.9,z),V(-32.3,26.74,z),.037);
  for(let j=0;j<5;j++)shape(rod,steel,-25.77-j*1.63,24.46+j*.46,z,.031,.9,.031);
}
for(const [x,z,y] of [[-26,-5,24.4],[-28,6,24.8],[-31,-2,25.7],[-12,8,24],[-12,-5,24],[-25,10,24]]){
  beam(bark,V(x,y,z),V(x+.13,y+3,z),.14);
  for(let j=0;j<9;j++){
    const a=j*2.4,r=1+rand(),tip=V(x+r*Math.cos(a),y+3+rand()*1.7,z+r*Math.sin(a));
    beam(bark,V(x+.1,y+1.6+j*.12,z),tip,.055);
    for(let k=0;k<10;k++)
      shape(bud,foliage[(j+k)%4],tip.x+rand()-.5,tip.y+rand()-.5,tip.z+rand()-.5,.45+rand()*.49,.53,.72,rand(),a);
  }
  if(y===24)groundShade(x,z,5,4,23.94);
}
for(const z of [-3,5]){
  for(const dz of [-.72,.72]){
    box(steel,-25.25,24.17,z+dz,.5,.48,.07);
    box(steel,-25.5,24.5,z+dz,.065,.97,.07);
  }
  for(let j=0;j<4;j++){
    box(oak,-25.48+.14*j,24.43,z,.126,.062,1.95);
    box(oak,-25.45,24.57+.133*j,z,.06,.116,1.95);
  }
  groundShade(-25.25,z,1.5,2.8,23.94);
}
// Individual daisies and slender stems along both edges of the walk.
const petal=mat("#fff8e3"),pollen=mat("#dfa02c");
for(let i=0;i<180;i++){
  const z=rand()*17-7,s=i%2?1:-1;
  
  const x=pathX(z)+s*(1.22+rand()*.22),y=24.48+rand()*.4;
  beam(foliage[0],V(x+s*.14,24,z),V(x,y,z),.007);
  for(let k=0;k<8;k++){
    const a=k*pi/4;
    shape(bud,petal,x+.043*Math.cos(a),y+.027*Math.sin(a),z-.032*Math.sin(a),.045,.016,.021,-.86,0,a);
  }
  shape(bud,pollen,x,y+.009,z+.01,.03,.025,.025);
}
const windows=[];
for(const [cx,z,width] of [[-11,-69,48],[14,-43,30]]){
  box(steel,cx,.04,z,width,.26,9);
  for(let i=0;i<width;i++){
    const x=cx-width/2+i+.5,h=.8+rand()**3*5;
    box(pane,x,h/2,z,.91,h,2);
    for(let y=.45;y<h;y+=.33)for(const dx of [-.27,0,.27])
      if(rand()<.62)windows.push(V(x+dx,y,z+1.02));
    windows.push(V(x,.28,z+4.43));
  }
}
for(const {g,m,poses} of batches.values()){
  const batch=new T.InstancedMesh(g,m,poses.length);
  batch.castShadow=batch.receiveShadow=m.isMeshStandardMaterial&&!m.transparent;
  poses.forEach((p,i)=>batch.setMatrixAt(i,p));scene.add(batch);
}
const views=[
  {x:0,z:1.45,y:26.45,tilt:-.29},
  {x:pathX(6),z:6,y:25.64,tilt:-.24},
  {x:houseX,z:17.7,y:25.71,tilt:.02},
  {x:17,z:22,y:25.65,tilt:.41},
  {x:17,z:11.55,y:25.84,tilt:.075}
];
const evening=new T.Group();scene.add(evening);
for(const x of [13,17,21]){
  const lamp=new T.PointLight(0xffd49a,9,5);
  lamp.position.set(x,26.08,3.87);evening.add(lamp);
}
const squareFloor=mesh(new T.PlaneGeometry(14,24),pathMat.clone(),17,24.008,9);
squareFloor.rotation.x=-pi/2;
squareFloor.material.map=flags.clone();
squareFloor.material.map.wrapS=T.RepeatWrapping;
squareFloor.material.map.repeat.set(6,10);
squareFloor.material.bumpMap=squareFloor.material.map;
squareFloor.receiveShadow=true;
function lights(points,color,size){
  const g=new T.BufferGeometry().setFromPoints(points);
  evening.add(new T.Points(g,new T.PointsMaterial({color,size,fog:false})));
}
lights(Array.from({length:1400},()=>V(rand()*600-300,34+rand()*210,-230)),0xddeaff,.64);
lights(windows,0xffe2ae,.185);
for(const color of [0xffba68,0xffe6ac,0xc2eaff]){
  lights(Array.from({length:260},()=>V(rand()*88-44,.65+rand()**2*2.8,-107-rand())),color,.46);
}
const buttons=[...document.querySelectorAll("nav button")];
const shops=document.querySelector("#shops");
let shop=0;
function visitShop(index){
  shop=index;
  walk=yaw=pitch=0;
  [...shops.children].forEach((b,k)=>b.setAttribute("aria-pressed",String(k===index)));
  locate();
}
[...shops.children].forEach((b,i)=>b.onclick=()=>visitShop(i));
let selected=0,walk=0,yaw=0,pitch=0,drag=null;
const clamp=T.MathUtils.clamp;
function locate(){
  const view=views[selected];
  camera.position.set(selected===1?pathX(view.z-walk):view.x,selected===0?view.y-.1*walk+(night.value?2.6:0):view.y,view.z-walk);
  camera.rotation.order="YXZ";
  const tilt=selected===3?T.MathUtils.lerp(view.tilt,.12,T.MathUtils.smoothstep(walk,2,7)):view.tilt;
  const turn=selected===1?Math.atan(.589*Math.cos((view.z-walk)*.38)):0;
  camera.rotation.set(clamp(tilt+pitch,-1.36,1.36),yaw+turn,0);
  if(selected===4&&shop){
    camera.position.set(9+4*shop,25.58,6.32-walk);
    camera.rotation.x=clamp(pitch-.04,-1.36,1.36);
  }
}
function select(i,dark=false){
  night.value=evening.visible=dark;
  walls.forEach((m,k)=>m.emissive.set(dark?(k?0xcc6547:0x36865a):0));
  ambient.intensity=dark?.25:1.68;
  sun.intensity=dark?.14:1.73;
  cloud.visible=!dark;
  scene.fog.color.set(dark?0x182043:0xd3e7f0);
  ridges.forEach(({m,color},k)=>m.color.set(dark?[0x081126,0x101932,0x19203c,0x242943][k]:color));
  sails.forEach(b=>b.visible=!dark);
  buttons.forEach((b,k)=>b.setAttribute("aria-pressed",String(k===i)));
  selected=i;walk=yaw=pitch=0;
  shops.hidden=i!==4;
  if(i===4)visitShop(0);
  if(dark&&i===0){pitch=-.04;walk=5.7}
  locate();
}
buttons.forEach((b,i)=>b.onclick=()=>select(i,i===0||i===4));
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,yaw,pitch};
};
canvas.onpointermove=e=>{
  if(!drag)return;
  yaw=drag.yaw+(e.clientX-drag.x)*.005;
  pitch=clamp(drag.pitch+(e.clientY-drag.y)*.005,-1.2,1.3);
  locate();
};
canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
function stroll(delta){
  if(selected===4&&shop)walk=clamp(walk+delta,-.18,1.86);
  else walk=clamp(walk+delta,[-5.8,-4.9,-1.6,0,0][selected],[7.2,13,5.5,17,7.1][selected]);
  locate();
}
canvas.onwheel=e=>{e.preventDefault();stroll(e.deltaY*.005)};
window.onkeydown=e=>{
  if(e.key==="ArrowUp")stroll(.48);
  if(e.key==="ArrowDown")stroll(-.48);
  if(e.key==="Escape")select(selected,night.value);
};
function resize(){
  renderer.setSize(innerWidth,innerHeight,false);
  camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?80:61;
  camera.updateProjectionMatrix();
}
window.onresize=resize;resize();
select(({"#night":0,"#garden":1,"#glasshouse":2,"#gate":3,"#market":4})[location.hash]??1,["#night","#market"].includes(location.hash));
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
renderer.setAnimationLoop(ms=>{
  const t=reduced?0:ms*.001;
  water.uniforms.t.value=t;
  sails.forEach((boat,i)=>{boat.rotation.z=.045*Math.sin(t+i);});
  renderer.render(scene,camera);
});
