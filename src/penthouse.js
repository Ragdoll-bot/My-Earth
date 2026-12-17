import {lounge} from "./lounge.js";
import {createCastle} from "./castle.js";
import {createMall} from "./mall.js";
import {surroundings} from "./surroundings.js";
﻿import * as THREE from "three";
import {bedroom} from "./bedroom.js";
import { addSkyline, addFacade, downtown, streets, residence } from "./skyline.js";

export function penthouse(room,box,m,floor){
  const city=new THREE.Group();
  const scale=25/7.2;
  const units=scale/residence.scale;
  city.scale.setScalar(units);
  city.position.set(-residence.x*units,-27.85*scale,-residence.z*units);
  room.add(city);
  const infill=addSkyline(city,30.22*residence.scale);
  const windows=[];
  city.traverse(o=>{
    if(o.isInstancedMesh && o.material.metalness===.25){
      windows.push(o.material);
      o.material.emissive.set("#ffd59b");
    }
  });
  const tower=new THREE.Group();
  tower.scale.setScalar(residence.scale);
  tower.position.set(residence.x,0,residence.z);
  city.add(tower);
  const glow=new THREE.MeshBasicMaterial({color:"#ffda98"});
  const pane=new THREE.MeshStandardMaterial({color:"#506679"});

  box(9.8,3.25,8.2,m.dark,0,1.625,0,tower);
  box(7.2,24.5,5.8,pane,0,15.5,0,tower);
  box(1.4,22.5,6.6,m.dark,-4.25,14.9,0,tower);
  box(7.46,.18,6.06,m.dark,0,27.74,0,tower);

  const asphalt=new THREE.MeshStandardMaterial({color:"#343e50"});
  const center=downtown({house:m.wall,glass:pane,window:glow,park:m.dark,asphalt});
  const exterior=surroundings(city);
  const mall=createMall();
  const castle=createCastle();
  city.add(center,castle,mall);
  function syncTown(){
    let settings={};
    try { settings=JSON.parse(localStorage.getItem("my-earth-town-settings")) || {}; } catch {}
    center.visible=infill.visible=settings.city!==false;
    exterior.sync(settings);
  }
  syncTown();
  window.addEventListener("storage",syncTown);
  window.addEventListener("pageshow",syncTown);
  const finishes=new Map();
  city.traverse(o=>{
    const material=o.material;
    if(material?.isMeshStandardMaterial && !Object.values(m).includes(material))
      finishes.set(material,material.color.clone());
  });
  const moonlight=new THREE.Color(.11,.16,.32);
  const lampsAt=[];
  for(const [x,z,endX,endZ] of [...streets,[-96,0,96,0],[0,-29,0,29],[0,40.6,43.3,40.6],[43.3,-5.3,43.3,42.9]]){
    const dx=endX-x,dz=endZ-z;
    box(dx+4.6,.03,dz+4.6,asphalt,x+dx/2,.016,z+dz/2,city);
    for(let i=1;i<dx+dz;i+=3)for(const side of [-2,2])
      lampsAt.push(new THREE.Matrix4().makeTranslation(x+(dx?i:side),.16,z+(dz?i:side)));
  }
  const lights=new THREE.InstancedMesh(new THREE.SphereGeometry(.125,6,4),glow,lampsAt.length);
  lampsAt.forEach((pose,i)=>lights.setMatrixAt(i,pose));
  city.add(lights);
  const batches=new Map();
  addFacade((mat,x,y,z,w,h,d)=>{
    if(!batches.has(mat)) batches.set(mat,[]);
    batches.get(mat).push(new THREE.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
  },m.dark,m.brass,pane,glow);
  for(const [mat,poses] of batches){
    const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(),mat,poses.length);
    poses.forEach((p,i)=>mesh.setMatrixAt(i,p));
    tower.add(mesh);
  }

  floor.material=m.marble.clone();
  const slab=document.createElement("canvas");
  slab.width=slab.height=1024;
  const marble=slab.getContext("2d");
  marble.fillStyle="#faf7f3";
  marble.fillRect(0,0,1024,1024);
  for(let i=0;i<10;i++){
    marble.beginPath();
    for(let x=-24;x<1050;x++){
      const y=i*143-330+x*.43+51*Math.sin(x*.009+i)+14*Math.sin(x*.032+i*5)+3*Math.cos(x*.19+i)+Math.sin(x*1.71);
      marble.lineTo(x,y);
    }
    for(const w of [25,7,2,.8]){
      marble.strokeStyle="rgba(115,106,111,"+(.16/Math.sqrt(w))+")";
      marble.lineWidth=w;
      marble.stroke();
    }
  }
  marble.strokeStyle="#dcd6d2";
  marble.strokeRect(0,0,1024,1024);
  const stone=new THREE.CanvasTexture(slab);
  stone.wrapS=stone.wrapT=THREE.MirroredRepeatWrapping;
  stone.repeat.set(6.25,5);
  stone.colorSpace=THREE.SRGBColorSpace;
  stone.anisotropy=8;
  floor.material.map=stone;
  floor.material.color.set("#ffffff");
  floor.material.roughness=.21;
  floor.material.emissive.set("#fffaf3");
  floor.material.emissiveMap=stone;
  const plaster=new THREE.MeshStandardMaterial({color:"#fffdf6",roughness:.83,emissive:"#302b25"});
  const beige=new THREE.MeshStandardMaterial({color:"#dec7a7",roughness:.86,emissive:"#281e15"});
  // Concentric plaster mouldings and elliptical petals around the pendant.
  const centre=new THREE.Group();
  centre.position.set(-.5,7.8,.2);
  room.add(centre);
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(3.58,3.58,.1,96),beige);
  disc.position.y=-.055;
  centre.add(disc);
  function relief(radius,tube,finish,y){
    const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,tube,10,96),finish);
    ring.rotation.order="YXZ";
    ring.rotation.x=Math.PI/2;
    ring.position.y=y;
    centre.add(ring);
    return ring;
  }
  for(const [r,t,mat] of [[.35,.09,plaster],[2.54,.075,plaster],[2.7,.045,plaster],[3.37,.1,plaster],[3.56,.06,beige],[5.33,.065,beige],[5.49,.09,plaster]])
    relief(r,t,mat,r>4?-.06:-.13);
  for(let i=0;i<16;i++){
    const angle=i*Math.PI/8;
    const petal=relief(1.08,.045,plaster,-.155);
    petal.position.set(1.4*Math.cos(angle),-.155,1.4*Math.sin(angle));
    petal.scale.y=.45;
    petal.rotation.y=-angle;
  }
  const beads=new THREE.InstancedMesh(new THREE.SphereGeometry(.113,12,8),plaster,64);
  for(let i=0;i<64;i++){
    const a=i*Math.PI/32;
    beads.setMatrixAt(i,new THREE.Matrix4().makeTranslation(3.03*Math.cos(a),-.11,3.03*Math.sin(a)));
  }
  centre.add(beads);
  const strip=new THREE.MeshBasicMaterial({color:"#ffe2aa"});
  for(const s of [-1,1]){
    box(25,.48,1.1,m.wall,0,7.55,s*9.45);
    box(1.1,.48,17.8,m.wall,s*11.95,7.55,0);
    box(22.8,.09,.08,strip,0,7.61,s*8.88);
    box(.08,.09,17.76,strip,s*11.38,7.61,0);
    for(const x of [-10,-6,-2,2,6,10])box(.21,.03,.21,strip,x,7.3,s*9.45);
  }
  const lamps=[];
  for(const [x,y,z] of [[-.5,4.5,.2],[4,6,-6],[-7,5,-6],[6,6,5],[-6,5,3]]){
    const lamp=new THREE.PointLight("#ffdfb4",35,1250,2);
    lamp.position.set(x,y,z);
    room.add(lamp);
    lamps.push(lamp);
  }
  const suite=new THREE.Group();
  suite.position.z=-2;
  room.add(suite);
  bedroom(suite);
  lounge(room,suite);
  return {liftTarget:city.localToWorld(exterior.liftTarget.clone()),updateTown(t){
    mall.userData.animate(t);
    exterior.update(t);
  },setLighting(night){
    for(const [mat,day] of finishes){
      mat.color.copy(day);
      if(night)mat.color.multiply(moonlight);
    }
    castle.traverse(o=>{ if(o.isMesh) o.material.color.set(night?0xb7aec9:0xffffff); });
    exterior.light(night);
    floor.material.emissiveIntensity=night?.29:.07;
    lamps.forEach(l=>l.intensity=night?85:14);
    windows.forEach(mat=>mat.emissiveIntensity=night?.88:.04);
    glow.color.set(night?"#ffda98":"#9cbbcf");
  }};
}

