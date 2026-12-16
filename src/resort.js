import * as THREE from "three";
import {townGreen} from "./town-palette.js";

export function createResort(pool, water, shape) {
  const zone=new THREE.Group();
  zone.position.copy(water.position);
  pool.add(zone);
  const time={value:0};
  water.material.color.set("#32bbc6");
  water.material.onBeforeCompile=shader=>{
    shader.uniforms.poolTime=time;
    shader.fragmentShader="uniform float poolTime;\n"+shader.fragmentShader.replace(
      "#include <color_fragment>",`
      #include <color_fragment>
      vec2 p = vViewPosition.xy;
      float t = poolTime;
      float ripple = sin(13.*p.x + 3.*sin(7.*p.y+t)+t) + sin(17.*p.y+2.*sin(6.*p.x-t));
      diffuseColor.rgb *= .96+.08*ripple;
      diffuseColor.rgb += vec3(.27,.41,.39)*pow(max(ripple*.5,0.),6.);
      `);
  };
  const material=color=>new THREE.MeshStandardMaterial({color,roughness:.5});
  const ivory=material("#fff2da"), teak=material("#af8057"), teal=material("#15828a");
  const coral=material("#eb805e"),gold=material("#d8ab65"),green=material(townGreen);
  const hair=material("#392b2a"),skin=[material("#e1a47b"),material("#a96c51"),material("#f2c0a0")];
  const unit=new THREE.BoxGeometry(),ball=new THREE.SphereGeometry(1,12,10);
  function add(parent,geo,mat,x,y,z){
    const m=new THREE.Mesh(geo,mat);
    m.position.set(x,y,z);parent.add(m);return m;
  }
  function form(parent,geo,mat,x,y,z,w,h,d){
    const m=add(parent,geo,mat,x,y,z);m.scale.set(w,h,d);return m;
  }
  const outline=shape.getSpacedPoints(192).slice(0,-1);
  for(const [scale,radius,mat] of [[1.025,.155,ivory],[1,.068,teal]]){
    const path=new THREE.CatmullRomCurve3(outline.map(p=>new THREE.Vector3(p.x*scale,.015,-p.y*scale)),true);
    add(zone,new THREE.TubeGeometry(path,256,radius,8,true),mat,0,0,0);
  }
  function guest(i){
    const body=new THREE.Group(), tone=skin[i%3], suit=[teal,coral,ivory][i%3];
    form(body,ball,suit,0,0,0,.205,.37,.15);
    form(body,ball,tone,0,.47,0,.177,.195,.17);
    form(body,ball,hair,0,.564,-.041,.185,.134,.171);
    const arms=[],legs=[];
    for(const s of [-1,1]){
      const arm=new THREE.Group();arm.position.set(s*.19,.225,0);body.add(arm);
      form(arm,ball,tone,0,-.26,0,.067,.32,.069);
      arms.push(arm);
      const leg=new THREE.Group();leg.position.set(s*.102,-.24,0);body.add(leg);
      form(leg,ball,tone,0,-.34,0,.084,.39,.088);
      legs.push(leg);
    }
    return {body,arms,legs};
  }
  for(const s of [-1,1]){
    const lounge=new THREE.Group();
    lounge.position.set(s*1.65,0,s*6.31);
    lounge.rotation.y=s>0?Math.PI:0;
    zone.add(lounge);
    add(lounge,new THREE.CylinderGeometry(.044,.055,2.23,10),teak,0,1.1,-.48);
    for(let j=0;j<12;j++)add(lounge,new THREE.ConeGeometry(1.36,.49,3,1,true,j*Math.PI/6,Math.PI/6),j%2?ivory:teal,0,2.16,-.48);
    form(lounge,ball,gold,0,2.43,-.48,.09,.105,.09);
    for(const x of [-.8,.8]){
      form(lounge,unit,teak,x,.105,0,.8,.22,2.05);
      form(lounge,unit,ivory,x,.265,.32,.75,.12,1.41);
      form(lounge,unit,ivory,x,.52,-.66,.75,.14,.82).rotation.x=.55;
      form(lounge,unit,coral,x,.346,.74,.76,.04,.26);
    }
    const {body,legs}=guest(s+3);
    lounge.add(body);body.position.set(.8,.63,-.36);body.rotation.x=-1.02;
    legs.forEach(leg=>leg.rotation.x=-.55);
    for(const x of [-3.25,3.25]){
      add(lounge,new THREE.CylinderGeometry(.34,.23,.5,12),ivory,x,.21,.42);
      for(let j=0;j<7;j++){
        const a=j*2.4;
        const leaf=form(lounge,ball,green,x+.21*Math.cos(a),.72,.42+.21*Math.sin(a),.105,.46,.125);
        leaf.rotation.order="YXZ";leaf.rotation.y=Math.PI/2-a;leaf.rotation.x=.63;
      }
    }
  }
  const swimmers=[-2.18,1.25,2.87].map((z,i)=>{
    const person=guest(i), group=new THREE.Group();
    zone.add(group);group.add(person.body);
    person.body.rotation.x=1.27;
    const wake=add(group,new THREE.TorusGeometry(.5,.018,6,32),ivory,0,.025,-.33);
    wake.rotation.x=Math.PI/2;wake.scale.y=1.55;
    return {...person,group,wake,z};
  });
  const floats=[[-5.4,.48],[3.95,-.45],[.65,-.49]].map(([x,z],i)=>{
    const group=new THREE.Group();zone.add(group);
    const {body,arms}=guest(i+1);group.add(body);
    body.position.y=.19;body.rotation.x=-.32;
    arms.forEach((arm,j)=>arm.rotation.z=j?1.13:-1.13);
    for(let j=0;j<8;j++){
      const arc=add(group,new THREE.TorusGeometry(.47,.15,8,8,Math.PI/4),j%2?ivory:i===1?teal:coral,0,.08,0);
      arc.rotation.set(Math.PI/2,0,j*Math.PI/4);
    }
    return {group,x,z};
  });
  return t=>{
    time.value=t;
    swimmers.forEach(({group,arms,legs,wake,z},i)=>{
      const a=t*.43+i*2;
      group.position.set((i===0?1.52:0)+(i===0?3.45:4.62)*Math.sin(a),.045,z+.23*Math.cos(a));
      group.rotation.y=Math.atan2(Math.cos(a),-.065*Math.sin(a));
      arms.forEach((arm,j)=>arm.rotation.x=t*4+j*Math.PI);
      legs.forEach((leg,j)=>leg.rotation.x=.24*Math.sin(t*7+j*Math.PI));
      wake.scale.x=.94+.12*Math.sin(t*4);
    });
    floats.forEach(({group,x,z},i)=>{
      group.position.set(x+.19*Math.sin(t*.5+i),.023*Math.cos(t*2+i),z+.13*Math.cos(t*.5+i));
      group.rotation.y=i*2+.42*Math.sin(t*.35+i);
    });
  };
}
