import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { townGreen } from "./town-palette.js";

export function createPromenade(makeGuest) {
  const garden=new THREE.Group();
  garden.position.set(-28.5,0,46.5);
  const mat=color=>new THREE.MeshStandardMaterial({color,roughness:.47});
  const white=mat("#f7f1e2"),stone=mat("#d7ccbc"),green=mat(townGreen);
  const bronze=mat("#bb9266"),dark=mat("#283741"),wood=mat("#986649");
  const glow=new THREE.MeshBasicMaterial({color:"#a4fcff"});
  const water=new THREE.MeshPhysicalMaterial({color:"#48aab3",clearcoat:1,roughness:.13});
  const glass=new THREE.MeshPhysicalMaterial({color:"#acdbe5",transparent:true,opacity:.24,depthWrite:false,roughness:.1});
  function add(parent,geo,material,x,y,z){
    const mesh=new THREE.Mesh(geo,material);
    mesh.position.set(x,y,z);parent.add(mesh);
    return mesh;
  }
  const cube=new THREE.BoxGeometry(), sphere=new THREE.SphereGeometry(1,16,10);
  function scaled(geo,material,x,y,z,w,h,d){
    const part=add(garden,geo,material,x,y,z);
    part.scale.set(w,h,d);
    return part;
  }
  scaled(cube,green,0,.065,0,51,.13,11.7);
  scaled(cube,stone,0,.15,0,49,.04,1.45);
  const benchSlat=new RoundedBoxGeometry(2.42,.085,.135,2,.034);
  const tableTop=new THREE.CylinderGeometry(.54,.54,.075,32);
  const post=new THREE.CylinderGeometry(.05,.075,.61,12);
  const pad=new THREE.CylinderGeometry(1,1,.06,48);
  let visitor=12;
  function terrace(x,z,angle){
    const terrace=new THREE.Group();
    terrace.position.set(x,.19,z);
    terrace.rotation.y=angle;
    garden.add(terrace);
    add(terrace,pad,stone,0,-.03,0).scale.set(1.95,1,1.41);
    for(let i=0;i<4;i++)
      add(terrace,benchSlat,wood,0,.39,-.77+i*.15);
    for(let i=0;i<3;i++)
      add(terrace,benchSlat,wood,0,.55+i*.145,-.86-i*.024).rotation.x=1.4;
    for(const s of [-1,1]){
      add(terrace,cube,dark,s*.96,.18,-.55).scale.set(.09,.38,.53);
      add(terrace,cube,bronze,s*.96,.56,-.87).scale.set(.065,.68,.065);
    }
    add(terrace,post,bronze,0,.305,.55);
    add(terrace,tableTop,white,0,.65,.55);
    add(terrace,tableTop,bronze,0,.607,.55).scale.set(1.02,.46,1.02);
    for(const s of [-1,1]){
      add(terrace,post,white,s*.24,.77,.41).scale.set(1.05,.24,1.05);
      const guest=makeGuest(visitor++);
      guest.scale.setScalar(.81);
      guest.position.set(s*.46,.065,-.54);
      for(const leg of [guest.userData.leftLeg,guest.userData.rightLeg]){
        const shin=leg.clone();
        shin.position.set(leg.position.x,.285,.42);
        shin.scale.y=.83;
        guest.add(shin);
        leg.rotation.x=-Math.PI/2;
        leg.position.set(leg.position.x,.54,.21);
        leg.scale.y=.68;
      }
      terrace.add(guest);
    }
  }
  for(const side of [-1,1]){
    scaled(cube,stone,side*7,.15,0,1.65,.045,11.7);
    for(const s of [-1,1]){
      terrace(side*12.35,s*1.46,s>0?Math.PI:0);
      for(let i=0;i<3;i++)
        scaled(sphere,green,side*(14.1+i*.47),.43,s*1.17,.44,.51-i*.07,.5);
    }
    const x=side*20;
    terrace(x,0,side*Math.PI/2);
    for(const dx of [-1,1])scaled(cube,bronze,x,1.22,dx*1.38,.09,2.18,.09);
    const canopy=scaled(sphere,white,x,2.28,0,1.6,.13,1.86);
    canopy.rotation.z=side*.13;
  }  scaled(sphere,white,0,.19,0,5.85,.29,2.32);
  scaled(sphere,water,0,.29,0,5.58,.25,2.13);
  for(const side of [-1,1]){
    const ring=add(garden,new THREE.TorusGeometry(1.64,.135,12,64),side>0?white:bronze,side*.75,1.98,0);
    ring.rotation.set(.13,side*.56,side*.32);
    ring.scale.y=1.14;
  }
  const shell=new RoundedBoxGeometry(1.52,.55,2.92,3,.24);
  const dome=new THREE.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2);
  const pods=Array.from({length:6},(_,i)=>{
    const pod=new THREE.Group();
    garden.add(pod);
    pod.scale.setScalar(.76);
    const thruster=add(pod,new THREE.TorusGeometry(.51,.046,6,24),glow,0,.218,0);
    thruster.rotation.x=Math.PI/2;
    thruster.scale.y=2.12;
    add(pod,shell,white,0,.5,0).castShadow=true;
    add(pod,shell,dark,0,.69,0).scale.set(.99,.58,.98);
    add(pod,dome,glass,0,.76,0).scale.set(.77,1.19,1.44);
    for(const s of [-1,1]){
      add(pod,cube,glow,s*.762,.55,0).scale.set(.035,.07,2.29);
      const guest=makeGuest(2*i+(s+1)/2);
      guest.scale.setScalar(.63);
      guest.position.set(s*.31,.61,-.16);
      for(const leg of [guest.userData.leftLeg,guest.userData.rightLeg]){
        leg.rotation.x=-Math.PI/2;leg.position.set(leg.position.x,.54,.28);
      }
      pod.add(guest);
    }
    return pod;
  });
  // The clearance includes the corner radius of a pod at any heading.
  const radius=1.28;
  const obstacles=[[0,0,5.86,2.33]];
  for(const s of [-1,1]){
    obstacles.push([12.35*s,0,1.98,2.88],[15*s,0,.55,1.7],[20*s,0,1.6,1.96]);
  }
  function clear(x,z,pod){
    if(Math.abs(x)>25.5-radius || Math.abs(z)>5.85-radius)return false;
    for(const [cx,cz,w,d] of obstacles){
      const dx=Math.max(0,Math.abs(x-cx)-w),dz=Math.max(0,Math.abs(z-cz)-d);
      if(dx*dx+dz*dz<radius*radius)return false;
    }
    return pods.every(other=>other===pod ||
      (other.position.x-x)**2+(other.position.z-z)**2>4*radius*radius);
  }
  function chooseTarget(pod){
    for(let i=0;i<60;i++){
      const x=Math.random()*48-24,z=Math.random()*9-4.5;
      if(clear(x,z,pod)&&Math.hypot(x-pod.position.x,z-pod.position.z)>5){
        pod.userData.goal={x,z};return;
      }
    }
  }
  const starts=[[-22.9,1],[-14,-4.33],[-7.95,2],[.5,-4.1],[8.4,-1],[18,3.85]];
  pods.forEach((pod,i)=>{
    pod.position.set(starts[i][0],.37,starts[i][1]);
    pod.rotation.y=i%2?Math.PI/2:-Math.PI/2;
    pod.userData={goal:{x:0,z:4},speed:1.65+i*.15,turn:0,stuck:0};
  });
  pods.forEach(chooseTarget);
  let last=0;
  function update(t){
    const dt=Math.min(.1,t-last);
    last=t;
    if(dt<=0)return;
    for(const [i,pod] of pods.entries()){
      const state=pod.userData,{x,z}=pod.position;
      if(Math.hypot(state.goal.x-x,state.goal.z-z)<1 || state.stuck>1.1){
        chooseTarget(pod);state.stuck=0;
      }
      const desired=Math.atan2(state.goal.x-x,state.goal.z-z);
      // Score open headings by clearance, target direction and steering effort.
      let best=-Infinity,heading=pod.rotation.y;
      for(let k=-12;k<12;k++){
        const a=pod.rotation.y+k*Math.PI/12;
        const vx=Math.sin(a),vz=Math.cos(a);
        let free=0;
        for(const d of [.17,.46,.9,1.55,2.35]){
          if(!clear(x+vx*d,z+vz*d,pod))break;
          free=d;
        }
        const score=free+Math.cos(a-desired)*1.1+Math.cos(a-pod.rotation.y)*.45;
        if(score>best){best=score;heading=a;}
      }
      const turn=THREE.MathUtils.clamp(heading-pod.rotation.y,-2.35*dt,2.35*dt);
      pod.rotation.y+=turn;
      const step=dt*state.speed*Math.max(.12,Math.cos(heading-pod.rotation.y));
      const nx=x+Math.sin(pod.rotation.y)*step,nz=z+Math.cos(pod.rotation.y)*step;
      if(clear(nx,nz,pod)){
        pod.position.x=nx;pod.position.z=nz;
        state.stuck=step<dt*.55?state.stuck+dt:0;
      }else state.stuck+=dt;
      pod.position.y=.37+.063*Math.sin(t*1.85+i);
      pod.rotation.z=THREE.MathUtils.damp(pod.rotation.z,-turn/dt*.028,5,dt);
    }
  }
  return {garden,update};
}
