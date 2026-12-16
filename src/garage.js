import * as THREE from "three";
import { createLimousine } from "./limousine.js";

export function createGarage() {
  const garage = new THREE.Group();
  const deck = new THREE.MeshStandardMaterial({color:0x575e61});
  const stone = new THREE.MeshStandardMaterial({color:0xe7e1d2});
  const trim = new THREE.MeshStandardMaterial({color:0xa7895f,metalness:.45});
  const lights = new THREE.MeshBasicMaterial({color:0xffebc2});
  const cube = new THREE.BoxGeometry();
  function box(mat,x,y,z,w,h,d,angle=0) {
    const mesh=new THREE.Mesh(cube,mat);
    mesh.scale.set(w,h,d);
    mesh.position.set(x,y,z);
    mesh.rotation.z=angle;
    mesh.castShadow=mesh.receiveShadow=true;
    garage.add(mesh);
    return mesh;
  }
  const level=2.55;
  box(deck,-21.5,.005,12.45,32,.07,8.9);
  box(deck,-21.5,.005,6.7,31,.07,2.7);
  box(deck,-21.5,level-.11,14.5,32,.3,4.8);
  box(deck,-21.5,level-.11,10.05,6,.3,4.1);
  for(const x of [-37.25,-31,-25,-18,-12,-5.75]){
    box(stone,x,1.25,16.68,.28,2.5,.28);
    box(stone,x,1.25,12.32,.28,2.5,.28);
  }
  for(const z of [12.1,16.85]){
    box(stone,-21.5,level+.2,z,32,.42,.13);
    box(trim,-21.5,level+.45,z,32,.09,.16);
    box(lights,-21.5,level-.09,z,32,.08,.16);
  }
  // One-way ramps flank the central upper landing.
  const slope=Math.atan2(level,8);
  for(const side of [-1,1]){
    const x=-21.5+7*side;
    const angle=-side*slope;
    box(deck,x,level/2-.055,10.05,Math.hypot(8,level),.18,4.08,angle);
    for(const z of [8.08,11.97]){
      box(stone,x,level/2+.22,z,Math.hypot(8,level),.33,.12,angle);
      box(lights,x,level/2+.41,z,Math.hypot(8,level),.055,.13,angle);
    }
    if(side<0) box(stone,-37.44,level+.2,14.5,.12,.5,4.8);
  }
  const gate=box(stone,-5.56,level+.2,15,.12,.5,1.8);
  box(stone,-5.56,level+.2,13.1,.12,.5,2);
  box(stone,-5.56,level+.2,16.4,.12,.5,1);
  box(stone,-21.5,level+.2,8.08,6,.33,.12);
  const paints=[0x263242,0xeae5dc,0x191b20,0xb5b8bc,0x503038];
  const styles=["benz","coupe","touring"];
  const models=paints.map((paint,i)=>createLimousine(paint,styles[i%3]).car);
  function vehicle(i) {
    const car=models[i%models.length].clone();
    car.scale.setScalar(.88);
    garage.add(car);
    return car;
  }
  for(const y of [.04,level+.04]){
    for(let i=0;i<16;i++){
      if(y>1 && i===15) continue;
      const x=-36.5+2*i;
      box(stone,x-1,y+.01,15.16,.045,.02,3.04);
      if((i+(y>1?2:0))%3!==0) {
        const car=vehicle(i+(y>1?3:0));
        car.position.set(x,y,15.15);
        car.rotation.y=Math.PI/2;
      }
    }
  }
  function sign(x,label,color) {
    const canvas=document.createElement("canvas");
    canvas.width=512;canvas.height=128;
    const ctx=canvas.getContext("2d");
    ctx.fillStyle="#233336";ctx.fillRect(0,0,512,128);
    ctx.fillStyle=color;ctx.font="bold 76px Arial";ctx.textAlign="center";
    ctx.fillText(label,256,92);
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    const mat=new THREE.MeshBasicMaterial({map});
    for(const side of [-1,1]){
      const face=new THREE.Mesh(new THREE.PlaneGeometry(4,1),mat);
      face.position.set(x,2.72,7.6+side*.055);
      face.rotation.y=side===1?0:Math.PI;
      garage.add(face);
      box(trim,x+side*1.93,1.15,7.6,.11,2.3,.11);
    }
    box(lights,x,3.26,7.6,4.1,.08,.16);
  }
  sign(-34.9,"P   IN","#a9f5da");
  sign(-8.1,"EXIT","#ffe2a4");
  sign(-21.5,"ÉCLAT  P","#fff4dd");

  const route=new THREE.CatmullRomCurve3([
    [-8.1,7.5],[-8.6,5.1],[-11,3.95],[-21,3.95],[-32,3.95],
    [-34.3,5],[-34.9,7.5],[-34.45,9.3],[-32.5,10.05],
    [-24.5,10.05],[-18.5,10.05],[-10.5,10.05],[-8.55,9.3]
  ].map(([x,z])=>new THREE.Vector3(x,0,z)),true);
  route.arcLengthDivisions=800;
  function position(u){
    const p=route.getPointAt((u+1)%1);
    p.y=.04+(p.z>8?level*THREE.MathUtils.clamp((11-Math.abs(p.x+21.5))/8,0,1):0);
    return p;
  }
  const cars=paints.map((_,i)=>vehicle(i));
  const up=new THREE.Vector3(0,1,0);
  function update(time){
    cars.forEach((car,i)=>{
      const u=(time/22+i/cars.length)%1;
      const a=position(u-.014), b=position(u+.014);
      const forward=b.clone().sub(a).normalize();
      const lateral=new THREE.Vector3().crossVectors(forward,up).normalize();
      const normal=new THREE.Vector3().crossVectors(lateral,forward);
      car.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(forward,normal,lateral));
      car.position.copy(position(u));
      car.position.y=Math.max(car.position.y,(a.y+b.y)/2);
    });
  }
  update(0);
  return {garage,update,gate};
}
