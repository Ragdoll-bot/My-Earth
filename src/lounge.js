import {bedOffset,vanityX} from "./bedroom.js";
﻿import * as T from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";

export function lounge(room,suite){
  const cloth=color=>new T.MeshPhysicalMaterial({color,roughness:.88,sheen:.35,sheenColor:0xffded2});
  const rose=cloth(0xeab9bf), cream=cloth(0xfffdfa), snow=cloth(0xffffff), mauve=cloth(0xe7c2c7);
  const gold=new T.MeshStandardMaterial({color:0xd7aa6d,roughness:.35,metalness:.32});
  const green=cloth(0x788c71);
  const groups=new Map();
  const sofa=new T.Group();
  sofa.position.set(7.95,0,.98);
  sofa.rotation.y=-.105;
  room.add(sofa);
  function part(parent,m,g,x,y,z,rx=0,rz=0){
    if(!groups.has(parent))groups.set(parent,new Map());
    const map=groups.get(parent);
    if(!map.has(m))map.set(m,[]);
    map.get(m).push((g.index?g.toNonIndexed():g).rotateX(rx).rotateZ(rz).translate(x,y,z));
  }
  const oval=(p,m,x,y,z,w,h,d,rz=0)=>part(p,m,new T.SphereGeometry(1,18,12).scale(w,h,d),x,y,z,0,rz);
  const soft=(m,x,y,z,w,h,d,rx=0,rz=0)=>part(sofa,m,new RoundedBoxGeometry(w,h,d,4,.21),x,y,z,rx,rz);
  for(const side of [-1,1]){
    for(const z of [-.78,.78])part(sofa,gold,new T.CylinderGeometry(.095,.05,.29,12),side*2.2,.155,z);
    soft(snow,side*2.37,.92,.03,.48,1.14,2.08);
    part(sofa,cream,new T.CylinderGeometry(.24,.24,1.84,32),side*2.37,1.42,.04,Math.PI/2);
    oval(sofa,gold,side*2.37,1.42,.97,.055,.055,.04);
  }
  soft(gold,0,.31,0,4.9,.1,1.97);
  soft(snow,0,.52,0,5,.43,2.04);
  for(let i=-4;i<=4;i++){
    const h=1.91+.52*Math.cos(i*.38);
    soft(snow,i*.502,.5+h/2,-.76,.54,h,.55,-.12);
  }
  for(const x of [-1.4,0,1.4])soft(cream,x,.89,.22,1.405,.42,1.63);
  for(const s of [-1,1]){
    soft(mauve,s*1.6,1.53,-.04,.96,1.02,.47,-.31,-s*.22);
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9;
      oval(sofa,cream,s*1.18+.27*Math.sin(a),1.46+.27*Math.cos(a),.32,.142,.23,.18,-a);
    }
    oval(sofa,rose,s*1.18,1.46,.45,.17,.17,.095);
  }
  // Right-hand chaise, with an upholstered return and a continuous plinth.
  soft(gold,1.61,.31,2.44,1.92,.1,2.93);
  soft(snow,1.61,.52,2.46,1.96,.43,2.94);
  for(const z of [1.76,3.2])soft(cream,1.395,.89,z,1.51,.42,1.46);
  for(const z of [1.43,2.16,2.89,3.59])soft(snow,2.37,1.02,z,.48,1.43,.76);
  for(const x of [.85,2.36])part(sofa,gold,new T.CylinderGeometry(.095,.05,.29,12),x,.155,3.66);
  // Marble tea table and a posy of layered garden roses.
  for(const [r,h,y,m] of [[.74,.09,.08,gold],[.093,.66,.4,gold],[1.04,.055,.73,gold],[1.06,.09,.8,cream]])
    part(sofa,m,new T.CylinderGeometry(r,r,h,56),-.91,y,2.58);
  function posy(parent,x,y,z,k){
    oval(parent,cream,x,y+.2*k,z,.21*k,.29*k,.21*k);
    for(let i=0;i<9;i++){
      const a=i*2.4,r=.108*Math.sqrt(i)*k;
      const px=x+r*Math.cos(a),pz=z+r*Math.sin(a),py=y+(.77-.022*i)*k;
      oval(parent,green,px,py-.13*k,pz,.15*k,.18*k,.11*k,a);
      for(let j=0;j<7;j++){
        const t=j*2.4;
        oval(parent,i%3===0?cream:j<2?mauve:rose,px+.016*j*k*Math.cos(t),py-.012*j*k,pz+.016*j*k*Math.sin(t),.08*k,.104*k,.075*k,t);
      }
    }
  }
  posy(sofa,-.91,.845,2.58,.94);
  posy(suite,vanityX-1.53,1.63,-5.06,1.12);
  posy(suite,-5.44+bedOffset,1.25,-6.05,.66);
  // Bird of paradise in a fluted porcelain planter.
  const plant=new T.Group();
  plant.position.set(10.77,0,-8.02);
  room.add(plant);
  const porcelain=new T.MeshStandardMaterial({color:0xfffaf1,roughness:.27});
  const soil=new T.MeshStandardMaterial({color:0x46372d});
  const foliage=[0x38634e,0x528264,0x74956a,0x446e56].map(color=>
    new T.MeshStandardMaterial({color,roughness:.47,side:T.DoubleSide}));
  const rib=new T.MeshStandardMaterial({color:0x9eb47d});
  part(plant,porcelain,new T.CylinderGeometry(.68,.48,1.08,64),0,.64,0);
  for(const [y,r,w] of [[.08,.49,.055],[.17,.503,.017],[1.13,.68,.018],[1.19,.685,.034]])
    part(plant,gold,new T.TorusGeometry(r,w,8,64),0,y,0,Math.PI/2);
  part(plant,soil,new T.CylinderGeometry(.646,.646,.04,48),0,1.19,0);
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16;
    part(plant,porcelain,new T.CylinderGeometry(.036,.023,.91,8).rotateZ(-.18).translate(.58,.64,0).rotateY(a),0,0,0);
  }
  for(let i=0;i<15;i++){
    const a=i*2.4,t=i/14;
    const radial=new T.Vector3(Math.cos(a),0,Math.sin(a));
    const across=new T.Vector3(-Math.sin(a),0,Math.cos(a));
    const point=(d,h)=>radial.clone().multiplyScalar(d).setY(h);
    const height=2.27+1.85*t+.15*Math.cos(i*4);
    const reach=.64-.51*t;
    const midline=u=>point(reach+u*(1.01-.53*t),height+u*(.27+1.18*t)+.34*Math.sin(Math.PI*u));
    const stem=new T.CatmullRomCurve3([point(reach*.36,1.16),point(reach*.62,height*.56+.52),midline(0),midline(.28)]);
    part(plant,foliage[1],new T.TubeGeometry(stem,16,.024,6),0,0,0);
    const leaf=new T.PlaneGeometry(1,1,8,24);
    for(let j=0;j<=24;j++)for(let k=0;k<=8;k++){
      const u=j/24,v=k/4-1,span=Math.sin(Math.PI*u)**.67;
      const pos=midline(u).addScaledVector(across,v*span*(.29+.054*Math.sin(i)));
      pos.y+=span*(.11*Math.abs(v)+.028*v*Math.sin(17*u+i));
      pos.addScaledVector(radial,-.08*t*span*Math.abs(v));
      leaf.attributes.position.setXYZ(j*9+k,pos.x,pos.y,pos.z);
    }
    leaf.computeVertexNormals();
    part(plant,foliage[i%4],leaf,0,0,0);
    const vein=new T.CatmullRomCurve3(Array.from({length:12},(_,j)=>midline(j/12)));
    part(plant,rib,new T.TubeGeometry(vein,16,.011,5),0,0,0);
  }
  for(const [parent,map] of groups)for(const [m,parts] of map)parent.add(new T.Mesh(mergeGeometries(parts),m));

  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=128;
  const ctx=canvas.getContext("2d"),shadow=ctx.createRadialGradient(64,64,0,64,64,64);
  shadow.addColorStop(0,"#422234aa");
  shadow.addColorStop(.55,"#42223466");
  shadow.addColorStop(1,"#42223400");
  ctx.fillStyle=shadow;
  ctx.fillRect(0,0,128,128);
  const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false});
  for(const [parent,x,z,w,d,y] of [[plant,0,0,2.4,2.1,.012],[sofa,0,0,6.7,3.6,.17],[sofa,1.61,2.52,2.85,4.1,.015],[sofa,-.91,2.58,2.8,2.3,.17],[suite,-1+bedOffset,-3.7,8,8,.17],[suite,-1+bedOffset,0,3.9,1.94,.17],[suite,vanityX,-5,5,2.7,.01],[suite,vanityX,-3.8,2.5,1.7,.01]]){
    const plane=new T.Mesh(new T.PlaneGeometry(w,d),material);
    plane.rotation.x=-Math.PI/2;
    plane.position.set(x,y,z);
    parent.add(plane);
  }
}

