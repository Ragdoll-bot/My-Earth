import * as THREE from "three";
import { townGreen } from "./town-palette.js";

export function createFerrisWheel() {
  const base = new THREE.Group();
  const rotor = new THREE.Group();
  const radius = 5.1, height = 6.12, count = 48;
  base.position.set(4.45,0,-2.35);
  rotor.position.y = height;
  base.add(rotor);
  const white = new THREE.MeshStandardMaterial({color:0xfffefd,roughness:.37,emissive:0x262728});
  const steel = new THREE.MeshStandardMaterial({color:0x879ba6,metalness:.38});
  const glass = new THREE.MeshPhysicalMaterial({color:0x59788b,roughness:.15,clearcoat:1});
  const enamel = new THREE.MeshStandardMaterial({roughness:.36});
  const colors = ["#da929d","#e5ab83","#f1d584",townGreen,"#9bcdd5","#93aed4","#b5a5d4","#dd9bb7"];
  const beams = new Map([[base,[]],[rotor,[]]]);
  const v=(...args)=>new THREE.Vector3(...args);
  const vertical=v(0,1,0);
  function beam(parent,a,b,r) {
    const d=b.clone().sub(a);
    const size=v(r,d.length(),r);
    const q=new THREE.Quaternion().setFromUnitVectors(vertical,d.normalize());
    beams.get(parent).push(new THREE.Matrix4().compose(a.clone().lerp(b,.5),q,size));
  }
  const polar=(i,r,z)=>v(Math.cos(i*2*Math.PI/count)*r,Math.sin(i*2*Math.PI/count)*r,z);
  for(const s of [-1,1]) {
    const z=s*.33;
    for(const r of [1.38,2.6,3.76,4.6,5.1]){
      const hoop=new THREE.Mesh(new THREE.TorusGeometry(r,r===radius?.042:.022,6,144),white);
      hoop.position.z=z;
      rotor.add(hoop);
    }
    for(let i=0;i<count;i++){
      if(i%2===0)beam(rotor,v(0,0,s*.56),polar(i,radius,z),.024);
      beam(rotor,polar(i,4.6,z),polar(i+1,radius,z),.018);
      beam(rotor,polar(i,radius,z),polar(i+1,4.6,z),.018);
      if(i%2===0)beam(rotor,polar(i,3.76,z),polar(i+1,3.76,-z),.019);
    }
    const top=v(0,height,s*.83);
    for(const side of [-1,1]){
      const foot=v(side*2.47,.31,s*1.37);
      beam(base,foot,top,.095);
      beam(base,v(side*1.9,.31,s*1.37),top,.052);
      beam(base,foot,v(side*2.47,.31,-s*1.37),.06);
    }
    const leg=(side,t)=>v(side*2.47,.31,s*1.37).lerp(top,t);
    for(const t of [.05,.25,.45]){
      beam(base,leg(-1,t),leg(1,t),.043);
      for(const side of [-1,1])beam(base,leg(side,t),leg(-side,t+.2),.028);
    }
  }
  for(let i=0;i<count;i++)beam(rotor,polar(i,radius,-.36),polar(i,radius,.36),.032);
  beam(base,v(0,height,-1),v(0,height,1),.24);
  for(const [parent,poses] of beams){
    const tubes=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1,1,8),white,poses.length);
    poses.forEach((m,i)=>tubes.setMatrixAt(i,m));
    tubes.castShadow=true;
    parent.add(tubes);
  }
  const platform=new THREE.Mesh(new THREE.BoxGeometry(2.2,.18,2.35),steel);
  platform.position.y=.37;
  base.add(platform);
  // Each cabin pivots freely below its axle, independent of the wheel angle.
  const parts=[];
  function cabin(top,bottom,h,offset,material){
    const batch=new THREE.InstancedMesh(new THREE.CylinderGeometry(top,bottom,h,12),material,count);
    batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    batch.frustumCulled=false;
    if(material===enamel)for(let i=0;i<count;i++)batch.setColorAt(i,new THREE.Color(colors[Math.floor(i/6)]));
    parts.push({batch,offset});
    base.add(batch);
  }
  cabin(.025,.025,.09,-.045,white);
  cabin(.14,.213,.075,-.105,enamel);
  cabin(.188,.188,.195,-.24,glass);
  cabin(.2,.145,.108,-.39,enamel);
  cabin(.196,.196,.018,-.335,white);
  const m=new THREE.Matrix4();
  function update(t){
    rotor.rotation.z=t*.105;
    for(let i=0;i<count;i++){
      const a=i*2*Math.PI/count+rotor.rotation.z;
      const x=radius*Math.cos(a), y=height+radius*Math.sin(a);
      for(const {batch,offset} of parts)batch.setMatrixAt(i,m.makeTranslation(x,y+offset,0));
    }
    for(const {batch} of parts)batch.instanceMatrix.needsUpdate=true;
  }
  update(0);
  return {base,update};
}
