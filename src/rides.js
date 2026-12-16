import * as THREE from "three";
import { createLimousine } from "./limousine.js";

function carriage() {
  const car = new THREE.Group();
  const legs = [], wheels = [];
  const gold = "#eac575", wine = "#79284b", ivory = "#fff4d9";
  function piece(parent, geo, color, x,y,z) {
    const mesh = new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color}));
    mesh.position.set(x,y,z);
    mesh.castShadow=true;
    parent.add(mesh);
    return mesh;
  }
  function box(parent,c,x,y,z,w,h,d) {
    return piece(parent,new THREE.BoxGeometry(w,h,d),c,x,y,z);
  }
  function oval(c,x,y,z,w,h,d) {
    const o=piece(car,new THREE.SphereGeometry(1,16,12),c,x,y,z);
    o.scale.set(w,h,d);
    return o;
  }
  box(car,wine,-.82,.73,0,2,.55,1.23);
  box(car,gold,-.82,1,0,2.06,.08,1.29);
  oval(wine,-.82,1.92,0,1.21,.33,.83);
  oval(gold,-.82,2.28,0,.12,.15,.12);
  for(const s of [-1,1]){
    for(const x of [-1.6,-.04]){
      box(car,gold,x,1.4,s*.55,.085,1,.085);
      const hub=new THREE.Group();
      hub.position.set(x,.45,s*.72);
      car.add(hub);
      wheels.push(hub);
      piece(hub,new THREE.TorusGeometry(.41,.045,8,24),gold,0,0,0);
      for(let i=0;i<6;i++) box(hub,gold,0,0,0,.035,.8,.035).rotation.z=i*Math.PI/6;
    }
    box(car,gold,.95,.82,s*.38,2,.06,.055);
    box(car,ivory,2.1,1.97,s*.11,.075,.22,.075);
    for(const x of [1.06,1.91]){
      const leg=new THREE.Group();
      leg.position.set(x,.89,s*.17);
      car.add(leg);
      legs.push({leg,phase:s*(x>1.5?1:-1)});
      box(leg,ivory,0,-.4,0,.13,.8,.12);
      box(leg,"#443233",.02,-.83,0,.17,.12,.14);
    }
  }
  oval(ivory,1.46,1,0,.83,.39,.33);
  oval(ivory,1.99,1.42,0,.24,.58,.24).rotation.z=-.38;
  oval(ivory,2.31,1.73,0,.37,.21,.19).rotation.z=-.4;
  oval("#a99783",.7,.81,0,.11,.48,.12).rotation.z=-.26;
  for(const s of [-1,1]) oval("#292021",2.33,1.8,s*.18,.04,.04,.04);
  box(car,wine,1.64,1.12,0,.15,.55,.67);
  return {car, move(distance,speed){
    for(const wheel of wheels) wheel.rotation.z=-distance/.45;
    for(const {leg,phase} of legs) leg.rotation.z=phase*Math.sin(distance*4)*.42*speed;
  }};
}

export function dropOff(world,person,x,z,doorZ,seatX=0) {
  world.add(person);
  const height=person.scale.x;
  return (seconds,visible=true)=>{
    person.visible=visible && seconds>=0 && seconds<3.5;
    if(!person.visible) return;
    const t=THREE.MathUtils.smoothstep(seconds,0,3.5);
    person.position.set(x+seatX*(1-t),.04+(doorZ < -15 ? .15 : 0),z-.62+(doorZ-z+.62)*t);
    person.rotation.y=Math.PI;
    person.scale.setScalar(height*THREE.MathUtils.smoothstep(seconds,0,.42)*(1-THREE.MathUtils.smoothstep(seconds,3.1,3.5)));
    person.userData.leftLeg.rotation.x=Math.sin(seconds*11)*.48;
    person.userData.rightLeg.rotation.x=-person.userData.leftLeg.rotation.x;
  };
}

export function estateRide(world,person,isCoach,offset=0) {
  const ride=isCoach?carriage():createLimousine();
  const {car}=ride;
  if(!isCoach) car.scale.x=1.55;
  world.add(car);
  const x=isCoach?-37:28.35;
  const z=isCoach?-12:-19;
  const roadZ=-3.95;
  const points=isCoach ? Array.from({length:24},(_,i)=>{
    const a=i*Math.PI/12;
    return [x+3.65*Math.sin(a),z+2.1*(1-Math.cos(a))];
  }) : [[x,z],[x+3,z+1.6],[x+3.6,z+4],[x+5,roadZ-.6],
    [46,roadZ],[49,0],[46,3.8],[24,3.8],[21,0],[23,roadZ],
    [x-4,roadZ-1],[x-3.6,z+4],[x-3,z+1.6]];
  const curve=new THREE.CatmullRomCurve3(points.map(([a,b])=>new THREE.Vector3(a,0,b)),true);
  curve.arcLengthDivisions=1000;
  const length=curve.getLength();
  const walk=dropOff(world,person,x,z,isCoach?-18.7:-29.3,isCoach?-.82:-.4);
  const duration=isCoach?15:25;
  return elapsed=>{
    const t=(elapsed+offset+duration-(isCoach?7:5))%(duration+5);
    const u=Math.min(t/duration,1);
    // Ease only at the stop, keeping road speed constant.
    const ramp=.12;
    const f=u<ramp?u*u/(2*ramp):u>1-ramp?1-ramp-(1-u)**2/(2*ramp):u-ramp/2;
    const progress=f/(1-ramp);
    const p=curve.getPointAt(progress);
    const direction=curve.getTangentAt(progress);
    car.position.copy(p);
    car.position.y=.05+(isCoach?0:.13*THREE.MathUtils.smoothstep(-p.z,5,8));
    car.rotation.y=Math.atan2(-direction.z,direction.x);
    ride.move?.(length*progress,Math.min(1,u/ramp,(1-u)/ramp));
    walk(t-duration-.38);
  };
}
