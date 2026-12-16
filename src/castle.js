import { townGreen } from './town-palette.js';
import * as THREE from "three";

export function createCastle() {
  const castle = new THREE.Group();
  castle.name = "Blue spire castle";
  castle.position.set(-37, 0, -23);
  const cube = new THREE.BoxGeometry();
  const drum = new THREE.CylinderGeometry(1,1,1,32);
  const cone = new THREE.ConeGeometry(1,1,32);
  const ball = new THREE.SphereGeometry(1,16,12);
  const batches = new Map();
  const pose = new THREE.Object3D();
  const stone = "#887d73", pale = "#f6e4d0", trim = "#ffefd6";
  const blue = "#15548f", gold = "#e4b365", dark = "#283645";
  function put(shape,color,x,y,z,w,h,d,ry=0,rz=0) {
    pose.position.set(x,y,z);
    pose.scale.set(w,h,d);
    pose.rotation.set(0,ry,rz);
    pose.updateMatrix();
    if (!batches.has(shape)) batches.set(shape,[]);
    batches.get(shape).push([pose.matrix.clone(),new THREE.Color(color)]);
  }
  const box = (...args) => put(cube,...args);
  const ring = (color,x,y,z,r,h) => put(drum,color,x,y,z,r,h,r);
  function pinnacle(x,y,z,h) {
    ring(gold,x,y+h/2,z,.027,h);
    for(const t of [.15,.6,1]) put(ball,gold,x,y+t*h,z,.068,.095,.068);
  }
  function tower(x,z,start,top,r,roof,light=false) {
    const color=light?pale:stone;
    const h=top-start;
    ring(color,x,start+h/2,z,r,h);
    for(const [dy,size,height] of [[-1.7,1.06,.13],[-1.14,1.17,.19],[-.6,1.12,.94],[-.08,1.21,.16]])
      ring(dy===-.6?color:trim,x,top+dy,z,r*size,height);
    for(let i=0;i<20;i++){
      const a=i*Math.PI/10;
      const detail=(y,rad,w,height,c)=>box(c,x+Math.sin(a)*rad*r,y,z+Math.cos(a)*rad*r,w,height,.08,a);
      detail(top-1.4,1.045,r*.13,.45,trim);
      if(i%2===0) {
        detail(top-.61,1.12,r*.18,.45,dark);
        detail(top+.08,1.11,r*.33,.26,trim);
      }
      if(i%5===0 && h>4) detail(top-3,1,r*.18,.88,dark);
    }
    if(!light) {
      for(let j=1;j<(h-1.8)/.34;j++) {
        const y=start+j*.34;
        ring("#706963",x,y,z,r+.007,.018);
        for(let k=0;k<14;k++){
          const a=(k+j%2*.5)*Math.PI/7;
          box("#706963",x+Math.sin(a)*r,y+.17,z+Math.cos(a)*r,.016,.34,.022,a);
        }
      }
    }
    if (!roof) return;
    put(cone,blue,x,top+roof/2,z,r*1.12,roof,r*1.12);
    ring("#347cb0",x,top+.15,z,r*1.12,.15);
    pinnacle(x,top+roof-.08,z,roof*.22);
  }
  // The two halves of the lower wall leave the gateway open.
  box(townGreen,0,.055,0,24,.11,17.25);
  box("#b9a99b",0,.14,5.6,5,.12,6);
  for(const side of [-1,1]) {
    box(stone,side*5.8,2.26,0,8,4.4,8);
    box(stone,side*9.2,2,-2.2,1.6,4,8);
    for(let i=0;i<17;i++) box(trim,side*(2+i*.47),4.65,3.9,.29,.47,.4);
    for(let j=0;j<14;j++) {
      for(let k=0;k<11;k++) {
        const x=2.17+k*.72+(j%2)*.14;
        box(["#93867b","#847970","#9e9182"][(k*7+j*j)%3],side*x,.28+j*.3,4.02,.704,.285,.1);
      }
    }
    tower(side*8.8,1.8,.1,6.8,1.18,3.4);
    tower(side*6.8,3,.1,8,1.15,3.65);
    tower(side*4.15,4.1,.1,8.25,1.32,0);
    tower(side*4.15,4.1,7.95,9.94,.97,3.95,true);
    tower(side*5.35,-2.4,3.9,10.1,1.12,4.8,true);
    tower(side*3.12,-3,9.4,15.45,.83,3.35,true);
    tower(side*1.93,-4,13,18.28,.66,3.84,true);
    box(trim,side*2.47,.45,6.65,.34,.61,3.9);
    for(let j=0;j<6;j++) box(pale,side*2.47,.86,5.08+j*.64,.41,.25,.4);
    for(let i=0;i<3;i++) {
      const x=side*(2.87+i*3.77),z=6.1-i*.87;
      ring(gold,x,2.63,z,.037,5.1);
      pinnacle(x,5.18,z,.34);
      const c=["#823ea4","#16a3bb","#c53568"][i];
      box(c,x+side*.29,4.1,z,.54,1.96,.035);
      put(cone,c,x+side*.29,2.87,z,.28,.58,.035,0,Math.PI);
      box(gold,x+side*.29,5.09,z,.69,.06,.07);
    }
  }
  // Recessed arch with a continuous curved soffit.
  const gate=new THREE.Shape();
  gate.moveTo(-2.9,.12); gate.lineTo(-1.8,.12); gate.lineTo(-1.8,1.4);
  gate.absarc(0,1.4,1.8,Math.PI,0,true);
  gate.lineTo(1.8,.12); gate.lineTo(2.9,.12); gate.lineTo(2.9,6);
  gate.lineTo(-2.9,6); gate.closePath();
  const portal=new THREE.Mesh(new THREE.ExtrudeGeometry(gate,{depth:8.5,bevelEnabled:false}),new THREE.MeshStandardMaterial({color:"#c5b39e"}));
  portal.position.z=-4;
  portal.castShadow=portal.receiveShadow=true;
  castle.add(portal);
  box("#191d28",0,1.74,-3.96,3.7,3.35,.09);
  for(let i=0;i<23;i++){
    const a=(i+.5)*Math.PI/23;
    box(pale,1.99*Math.cos(a),1.4+1.99*Math.sin(a),4.59,.26,.38,.28,0,a-Math.PI/2);
  }
  for(const s of [-1,1]) {
    box(pale,s*2,.8,4.59,.38,1.35,.28);
    box(trim,s*2.47,5.95,4.54,.29,4.68,.33);
    put(cone,blue,s*2.47,9.06,4.54,.43,1.8,.43);
    pinnacle(s*2.47,9.95,4.54,.55);
  }
  box(pale,0,8.18,-.9,8,7.42,6.7);
  box(pale,0,13.37,-2.15,5.65,4.6,4.6);
  const hip=new THREE.ConeGeometry(1,1,4);
  for(const [y,z,r,h] of [[11.8,-.9,6.1,5.3],[15.62,-2.15,4.35,5.86],[6,3.32,3.57,5.75]]) {
    box(trim,0,y,z,r*1.44,.24,r*1.09);
    put(hip,blue,0,y+h/2,z,r,h,r*.76,Math.PI/4);
    const face = y === 6 ? 4.52 : y === 11.8 ? 2.47 : .17;
    for(let i=-4;i<=4;i++){
      const x=i*r*.143;
      box(dark,x,y-.56,face,.19,.52,.08);
      box(gold,x,y-.23,face,.27,.05,.13);
    }
  }
  tower(2.22,.05,6,19.8,.82,0,true);
  tower(2.22,.05,19.4,22.4,.51,4.6,true);
  tower(-1.92,-.7,10,16.5,.72,4,true);
  // Gable and clock over the bridge.
  const gable = new THREE.Shape();
  gable.moveTo(-2.08,5.9);
  gable.lineTo(2.08,5.9);
  gable.lineTo(0,11.28);
  gable.closePath();
  const pediment = new THREE.Mesh(
    new THREE.ExtrudeGeometry(gable,{depth:2.6,bevelEnabled:false}),
    new THREE.MeshStandardMaterial({color:pale})
  );
  pediment.position.z=2.33;
  pediment.castShadow=pediment.receiveShadow=true;
  castle.add(pediment);
  for(const s of [-1,1]) box(trim,s*1.04,8.6,4.93,.18,5.75,.22,0,s*.37);
  for(const [radius,c,z] of [[.82,gold,5],[.68,"#54b5ce",5.09]]) put(ball,c,0,7.81,z,radius,radius,.12);
  for(let i=0;i<12;i++) {
    const a=i*Math.PI/6;
    box(trim,.56*Math.sin(a),7.81+.56*Math.cos(a),5.23,.05,.13,.04,0,-a);
  }
  box(dark,-.14,7.91,5.26,.06,.38,.04,0,.94);
  box(dark,.17,7.99,5.26,.05,.52,.04,0,-.76);
  for(const [shape,items] of batches) {
    const mesh=new THREE.InstancedMesh(shape,new THREE.MeshStandardMaterial({roughness:.73}),items.length);
    items.forEach(([matrix,color],i)=>{ mesh.setMatrixAt(i,matrix); mesh.setColorAt(i,color); });
    mesh.castShadow=mesh.receiveShadow=true;
    castle.add(mesh);
  }
  return castle;
}
