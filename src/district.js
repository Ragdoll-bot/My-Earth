import { mutedBuilding } from './town-palette.js';
import * as THREE from "three";
import {townGreen} from "./town-palette.js";

// [name, west, east, north, south, building height limit, garden frequency]
// Remove a row to free that block. Individual lots can be overridden below.
export const blocks = [
  ["castle-north",-54,-3,-77,-57,28,5],
  ["hill",-54,-3,-51,-39,22,4],
  
  ["west-gate",-54,-41,8,35,9,3],

  ["south-gardens",-54,-3,58,69,6,2],
  ["park-south",3,15,43.5,69,5,2],
  ["south-east",21,54,43.5,69,10,3],
  ["park-east",46,54,8,37,12,3],

  ["east-north",74,91,-15,-6,12,3],
  ["east-south",60,91,6,15,10,3],
  ["lake",60,91,21,69,16,4],
];
// Keys are block name / column / row. Values: "empty", "garden", "office".
export const lotOverrides = {};

export function createDistrict(occupied, mansionHeight) {
  const group=new THREE.Group();
  group.name="Additional city blocks";
  const boxes=[], trees=[];
  const stone=0xe2dfd5, pavement=0xd0cfc6, brass=0xb8a88e;
  const glass=[0x698a99,0x7397aa,0x557580,0x8ca7ac,0x728292];
  const matrix=new THREE.Matrix4();
  function put(batch,color,x,y,z,w,h,d,angle=0){
    matrix.makeRotationY(angle).scale(new THREE.Vector3(w,h,d)).setPosition(x,y,z);
    batch.push([matrix.clone(),new THREE.Color(color)]);
  }
  const box=(...args)=>put(boxes,...args);
  function grove(x,z,r){
    box(0x76614f,x,.38,z,.12,.7,.12);
    put(trees,townGreen,x,.62+r*.5,z,r,r*1.27,r);
  }
  function garden(x,z,w,d,pond){
    box(townGreen,x,.09,z,w,.08,d);
    box(stone,x,.14,z,w*.95,.04,.62);
    box(stone,x,.14,z,.62,.04,d*.98);
    if(pond){
      put(trees,stone,x,.16,z,w*.23,.09,d*.21);
      put(trees,0x75b3ba,x,.2,z,w*.21,.075,d*.19);
    }
    for(const side of [-1,1])for(const end of [-1,1]){
      grove(x+w*.32*side,z+d*.28*end,.68);
      grove(x+w*.19*side,z+d*.33*end,.48);
      box(brass,x+w*.23*side,.29,z+end*.69,1.13,.25,.32);
    }
  }
  function building(x,z,w,d,limit,rand){
    const h=Math.min(limit,mansionHeight-2);
    const floors=Math.max(2,Math.floor((h-1.5)*(.48+rand()*.52)));
    const width=w*(.55+rand()*.17),depth=d*(.55+rand()*.16);
    const tint=mutedBuilding(glass[Math.floor(rand()*glass.length)]);
    const cladding=mutedBuilding(rand()<.55?stone:0xa4aeb1);
    box(cladding,x,.68,z,w*.87,1.18,d*.85);
    box(tint,x,.65,z,w*.88,.73,d*.86);
    box(tint,x,1.2+floors/2,z,width,floors,depth);
    for(let i=0;i<=floors;i++)
      box(cladding,x,1.21+i,z,width+.12,.105,depth+.12);
    for(const s of [-1,1]){
      for(let i=-2;i<=2;i++){
        box(cladding,x+width*i*.24,1.2+floors/2,z+s*(depth/2+.045),.075,floors,.095);
        box(cladding,x+s*(width/2+.045),1.2+floors/2,z+depth*i*.24,.095,floors,.075);
      }
      grove(x+s*w*.31,z+d*.44,.42);
    }
    box(0xaab5b3,x,1.33+floors,z,width*.94,.12,depth*.94);
    box(stone,x-width*.14,1.67+floors,z,width*.46,.66,depth*.42);
    box(0x536975,x+width*.29,1.45+floors,z,width*.24,.19,depth*.62);
  }
  const lots=[];
  for(const [name,x0,x1,z0,z1,limit,every] of blocks){
    const nx=Math.max(1,Math.round((x1-x0)/8)),nz=Math.max(1,Math.round((z1-z0)/9));
    const w=(x1-x0)/nx,d=(z1-z0)/nz;
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const id=[name,i,j].join("/");
      const x=x0+(i+.5)*w,z=z0+(j+.5)*d;
      if(occupied.some(([a,b])=>Math.abs(a-x)<w/2+3.4 && Math.abs(b-z)<d/2+3.4))continue;
      let seed=Array.from(id).reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0)|0,1);
      const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      const type=lotOverrides[id]??((i+j*2)%every===0?"garden":"office");
      if(type==="empty")continue;
      lots.push({id,x,z,type});
      box(pavement,x,.04,z,w-.08,.08,d-.08);
      if(type==="garden")garden(x,z,w-.7,d-.7,rand()>.45);
      else building(x,z,w-.4,d-.4,limit,rand);
    }
  }
  group.userData.lots=lots;
  for(const [list,geometry] of [[boxes,new THREE.BoxGeometry()],[trees,new THREE.SphereGeometry(1,10,7)]]){
    const mesh=new THREE.InstancedMesh(geometry,new THREE.MeshStandardMaterial({roughness:.72}),list.length);
    list.forEach(([pose,color],i)=>{mesh.setMatrixAt(i,pose);mesh.setColorAt(i,color);});
    mesh.castShadow=mesh.receiveShadow=true;
    group.add(mesh);
  }
  return group;
}
