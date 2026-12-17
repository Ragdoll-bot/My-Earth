import * as T from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {townGreen} from "./town-palette.js";

export const valleySite = {x:128,z:-51};
export const summitSite = {x:valleySite.x+124,z:valleySite.z-190};
export function createMountain(){
  const group=new T.Group(),v=(...a)=>new T.Vector3(...a);
  const peak=v(summitSite.x,92,summitSite.z),base=v(valleySite.x,0,valleySite.z);
  const run=base.z-peak.z, rise=peak.x-base.x;
  const yaw=-Math.atan2(rise,run);
  const across=v(Math.cos(yaw),0,-Math.sin(yaw));
  const mat=(color,roughness=.7)=>new T.MeshStandardMaterial({color,roughness});
  const steel=mat("#354345"),roof=mat("#3a514c"),white=mat("#f4e4ca"),cedar=mat("#956442");
  const enamel=new T.MeshPhysicalMaterial({color:0x114f48,roughness:.21,clearcoat:1});
  const gold=new T.MeshStandardMaterial({color:0xe4c288,metalness:.42,roughness:.23});
  const glass=new T.MeshPhysicalMaterial({color:0x315261,roughness:.14,clearcoat:1});
  const lit=new T.MeshBasicMaterial({color:0xffeab8});
  const cube=new T.BoxGeometry(),bar=new T.CylinderGeometry(1,1,1,10);
  function place(parent,g,m,p){
    const o=new T.Mesh(g,m);o.position.copy(p);parent.add(o);return o;
  }
  function box(parent,m,x,y,z,w,h,d){
    const o=place(parent,cube,m,v(x,y,z));o.scale.set(w,h,d);return o;
  }
  function beam(a,b,r,m=steel){
    const o=place(group,bar,m,a.clone().lerp(b,.5));
    o.scale.set(r,a.distanceTo(b),r);
    o.quaternion.setFromUnitVectors(v(0,1,0),b.clone().sub(a).normalize());
  }
  function height(x,z){
    const dx=x-peak.x,dz=z-peak.z;
    const radius=Math.hypot(dx/43,dz/47);
    const ridge=1.35*Math.sin(dx*.55+dz*.2)+Math.sin(dz*.72-dx*.38)+.52*Math.cos(dx*1.43+dz);
    const r=radius+.055*ridge*Math.sin(Math.min(1,radius)*Math.PI);
    const h=peak.y*(1-T.MathUtils.smoothstep(r,.14,1));
    return Math.max(h,peak.y*(1-T.MathUtils.smoothstep(Math.hypot(dx,dz),8,22)));
  }
  const geo=new T.PlaneGeometry(86,94,160,180);
  geo.rotateX(-Math.PI/2);geo.translate(peak.x,0,peak.z);
  const positions=geo.attributes.position,colors=[];
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),z=positions.getZ(i),y=height(x,z);
    positions.setY(i,y+.035);
    const c=new T.Color(townGreen).multiplyScalar(.67+.25*Math.sin(z*.52+x*.2)+.24*y/peak.y);
    colors.push(c.r,c.g,c.b);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const terrain=place(group,geo,new T.MeshStandardMaterial({vertexColors:true}),v());
  terrain.receiveShadow=true;
  let seed=29;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const trees=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),mat(0xffffff),6800);
  const pose=new T.Object3D();
  for(let i=0;i<trees.count;i++){
    const x=peak.x-42+rand()*84,z=peak.z-46+rand()*92,h=height(x,z);
    if(h<.16||h>peak.y-1||Math.abs(x-peak.x+(z-peak.z)*rise/run)<6.4){i--;continue}
    const size=.68+rand()*1.34;
    pose.position.set(x,h+.31,z);pose.scale.set(size,size*(1+rand()*.94),size);
    pose.rotation.y=rand()*6;pose.updateMatrix();trees.setMatrixAt(i,pose.matrix);
    trees.setColorAt(i,new T.Color(townGreen).multiplyScalar(.43+rand()*.83));
  }
  group.add(trees);
  // Keep the former hillside open under the cable as a landscaped approach.
  const lawn=mat(townGreen);
  box(group,lawn,75.5,.035,-49,31,.07,55);
  const walk=new T.CatmullRomCurve3([
    v(66,.12,-21.5),v(68,.12,-31),v(81,.12,-42),
    v(73,.12,-55),v(84,.12,-65),v(87,.12,-76.5)
  ]);
  const path=new T.TubeGeometry(walk,100,1.08,12,false);
  path.scale(1,.045,1);
  place(group,path,white,v(0,.104,0));
  const grove=new T.InstancedMesh(trees.geometry,lawn,170);
  const trail=walk.getPoints(65);
  for(let i=0;i<grove.count;i++){
    const x=62+rand()*27,z=-74+rand()*50;
    if(trail.some(p=>Math.hypot(p.x-x,p.z-z)<2.8) ||
       Math.abs(x-base.x+(z-base.z)*rise/run)<2.3){i--;continue}
    const r=.51+rand()*.91;
    pose.position.set(x,.52,z);
    pose.scale.set(r,r*(1.3+rand()),r);
    pose.rotation.y=rand()*6;pose.updateMatrix();
    grove.setMatrixAt(i,pose.matrix);
    grove.setColorAt(i,new T.Color().setScalar(.52+rand()*.66));
  }
  group.add(grove);
  const stations=[];
  for(const origin of [base,peak]){
    const station=new T.Group();station.position.copy(origin);group.add(station);stations.push(station);
    // Open central train shed, with a pair of glazed lounges.
    const summit=origin===peak;
    station.rotation.y=yaw;
    if(!summit)station.scale.set(.9,1,.58);
    const ceiling=summit?5.8:7.52;
    const facade=summit?-1:1;
    box(station,steel,0,.12,0,13.6,.24,8.1);
    box(station,white,0,.33,0,13.8,.19,8.28);
    for(const side of [-1,1]){
      const x=side*5.42;
      box(station,glass,x,2.52,0,2.42,4.16,6.94);
      box(station,cedar,x,4.78,0,2.65,.49,7.22);
      box(station,gold,x,4.57,0,2.78,.09,7.28);
      for(const k of [-1,1]){
        box(station,white,x+k*1.2,ceiling/2,3.56,.24,ceiling,.37);
        box(station,white,x+k*1.2,ceiling/2,-3.56,.24,ceiling,.37);
        for(let j=-2;j<=2;j++)
          box(station,gold,x+j*.47,2.5,k*3.49,.048,4.08,.08);
      }
      for(let j=-4;j<=4;j++){
        box(station,gold,side*6.67,2.5,j*.76,.1,4.18,.07);
        box(station,lit,side*6.73,2.52,j*.76,.04,3.84,.034);
      }
      for(const z of [-3,0,3]){
        box(station,cedar,side*4.08,ceiling/2,z,.25,ceiling,.25);
        box(station,lit,side*3.94,ceiling/2,z,.04,ceiling-.66,.095);
      }
      box(station,roof,side*3.54,ceiling+.92,0,7.52,.28,8.74).rotation.z=-side*.235;
      box(station,gold,side*3.54,ceiling+.92,facade*4.4,7.52,.16,.14).rotation.z=-side*.235;
      if(!summit){
        box(station,glass,x,6,0,2.4,2.1,6.8);
        box(station,lit,x,6.99,0,2.52,.08,6.96);
        box(station,gold,side*3.68,6.36,4.2,.09,1.84,.09);
      }
    }
    for(let k=0;k<3;k++){
      box(station,white,0,.35-k*.12,facade*(4.29+k*.3),8.1,.14,.32);
    }
    box(station,gold,0,ceiling+1.85,0,.29,.24,8.9);
    box(station,cedar,0,ceiling-.12,0,14.45,.32,8.5);
    box(station,lit,0,ceiling-.29,0,14.42,.052,8.45);
    box(station,enamel,0,5.32,facade*4.22,7.88,1.12,.22);
    for(const y of [4.77,5.87])box(station,gold,0,y,facade*4.36,7.99,.072,.08);
    const sign=document.createElement("canvas");sign.width=1024;sign.height=128;
    const ctx=sign.getContext("2d");
    ctx.fillStyle="#fff2ce";ctx.font="68px Georgia";ctx.textAlign="center";
    ctx.fillText(summit?"H E R B   G A R D E N":"S K Y   R O P E W A Y",512,90);
    const map=new T.CanvasTexture(sign);map.colorSpace=T.SRGBColorSpace;
    const plaque=place(station,new T.PlaneGeometry(7.54,.94),new T.MeshBasicMaterial({map,transparent:true}),v(0,5.32,facade*4.36));
    plaque.rotation.y=summit?Math.PI:0;
  }
  box(group,cedar,64.5,.04,-7.37,6,.08,3.85);
  // A taller first span clears the roof. The summit approach is nearly level.
  const supports=[0,.115,.23,.345,.46,.575,.69,.8,.9,1];
  function point(t,side){
    const p=base.clone().lerp(peak,t);
    p.addScaledVector(across,side*1.48);
    p.y=4.65+peak.y*(t+.31*Math.sin(Math.PI*t));
    return p;
  }
  function cable(t,side){
    const i=Math.max(1,supports.findIndex(n=>n>=t));
    const a=supports[i-1],b=supports[i],u=(t-a)/(b-a);
    const p=point(a,side).lerp(point(b,side),u);
    p.y-=.42*Math.sin(Math.PI*u);
    return p;
  }
  for(const t of supports.slice(1,-1)){
    const p=point(t,0),foot=height(p.x,p.z);
    beam(v(p.x,foot,p.z),p,.29);
    for(const s of [-1,1]){
      beam(v(p.x,p.y-3,p.z),point(t,s),.09);
      const wheel=point(t,s);
      box(group,steel,wheel.x,wheel.y-.16,wheel.z,.33,.23,1.45).rotation.y=yaw;
    }
    box(group,steel,p.x,p.y-.27,p.z,4,.2,.35).rotation.y=yaw;
  }
  for(const s of [-1,1]){
    const line=new T.CatmullRomCurve3(Array.from({length:121},(_,i)=>cable(i/120,s)));
    place(group,new T.TubeGeometry(line,180,.043,6,false),steel,v());
  }
  const shell=new RoundedBoxGeometry(2.08,2.22,2.03,3,.38);
  const windowGeo=new RoundedBoxGeometry(2.13,1.27,2.09,3,.21);
  const cabins=Array.from({length:6},()=>{
    const cabin=new T.Group();group.add(cabin);
    place(cabin,shell,enamel,v(0,-2.24,0));
    place(cabin,windowGeo,glass,v(0,-2.15,0));
    box(cabin,steel,0,-.57,0,.13,1.28,.13);
    box(cabin,steel,0,0,0,.32,.16,.65);
    for(const s of [-1,1]){
      box(cabin,gold,0,-2.15,s*1.048,.067,1.28,.04);
      box(cabin,gold,s*1.066,-2.15,0,.038,1.28,.08);
      box(cabin,gold,0,-2.86,s*1.017,1.78,.068,.043);
      box(cabin,gold,s*1.035,-2.86,0,.045,.068,1.78);
      box(cabin,lit,0,-1.48,s*1.02,1.71,.043,.045);
    }
    return cabin;
  });
  function update(phase){
    cabins.forEach((c,i)=>{
      const u=(phase+i/3)%2;
      const lane=u<=1?-1:1;
      const t=u<=1?u:2-u;
      c.position.copy(cable(t,lane));
      const turn=Math.min(t,1-t);
      if(turn<.04){
        const angle=(1-turn/.04)*Math.PI/2;
        c.position.addScaledVector(across,lane*1.48*(Math.cos(angle)-1));
        const offset=(t<.5?1:-1)*1.42*Math.sin(angle);
        c.position.x+=Math.sin(yaw)*offset;
        c.position.z+=Math.cos(yaw)*offset;
      }
      c.rotation.y=yaw;
    });
  }
  return {group,stations,cabins,peak,base,update,cable,height};
}
