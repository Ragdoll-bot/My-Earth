import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function createRoadster(color) {
  const car=new THREE.Group();
  const paint=new THREE.MeshPhysicalMaterial({color,metalness:.38,roughness:.19,clearcoat:1});
  const finish=color=>new THREE.MeshStandardMaterial({color,roughness:.42});
  const black=finish(0x181a20), leather=finish(0xc7834c), alloy=finish(0xdadce1);
  const glass=new THREE.MeshPhysicalMaterial({color:0x96c9dc,transparent:true,opacity:.46,side:THREE.DoubleSide});
  const head=new THREE.MeshBasicMaterial({color:0xfff8df});
  const tail=new THREE.MeshBasicMaterial({color:0xff3328});
  function part(geo,mat,x,y,z){
    const mesh=new THREE.Mesh(geo,mat);
    mesh.position.set(x,y,z);
    mesh.castShadow=true;
    car.add(mesh);
    return mesh;
  }
  const box=(m,x,y,z,w,h,d,r=.02)=>part(new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z);
  box(black,0,.22,0,3.04,.13,1.23,.06);
  box(paint,0,.37,0,3.18,.35,1.25,.14);
  box(paint,.97,.54,0,1.18,.21,1.18,.1).rotation.z=-.105;
  box(paint,-1.14,.55,0,.84,.27,1.23,.12);
  box(black,-.2,.56,0,1.25,.09,1.06);
  box(black,1.58,.34,0,.035,.15,.84);
  box(tail,-1.556,.534,0,.032,.043,1.04);
  box(black,-1.44,.68,0,.14,.043,1.19);
  box(glass,.35,.787,0,.03,.51,1.08).rotation.z=.58;
  box(black,.21,1,0,.055,.04,1.13);
  for(const s of [-1,1]){
    box(paint,0,.53,s*.57,2.87,.26,.19,.09);
    box(black,.35,.79,s*.54,.048,.53,.047).rotation.z=.58;
    box(paint,.34,.692,s*.7,.18,.076,.124,.035);
    box(head,1.51,.49,s*.458,.09,.058,.265).rotation.y=s*.38;
    box(black,-.6,.414,s*.664,.33,.11,.022).rotation.z=.23;
    box(leather,-.51,.772,s*.26,.14,.41,.39,.064).rotation.z=.18;
    box(leather,-.56,.99,s*.26,.13,.15,.236,.05);
    part(new THREE.TorusGeometry(.135,.028,6,16,Math.PI),alloy,-.68,.861,s*.26).rotation.y=Math.PI/2;
    for(const x of [-1.02,1.04]){
      part(new THREE.CylinderGeometry(.253,.253,.16,24),black,x,.253,s*.587).rotation.x=Math.PI/2;
      part(new THREE.TorusGeometry(.174,.02,6,24),alloy,x,.253,s*.672);
      for(let i=0;i<3;i++)box(alloy,x,.253,s*.674,.326,.024,.015).rotation.z=i*Math.PI/3;
    }
  }
  box(finish(0x334159),-.307,.78,.26,.25,.325,.32,.09);
  part(new THREE.SphereGeometry(.134,16,12),finish(0xd99870),-.292,1.006,.26);
  part(new THREE.SphereGeometry(.143,16,10,0,Math.PI*2,0,1.46),black,-.306,1.037,.26);
  part(new THREE.TorusGeometry(.126,.018,6,16),black,.035,.8,.26).rotation.y=1.27;
  return car;
}
