import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function createLimousine(paint=0x191e28,style="benz") {
  const car = new THREE.Group();
  const lacquer = new THREE.MeshPhysicalMaterial({color:paint,metalness:.48,roughness:.22,clearcoat:1});
  const chrome = new THREE.MeshStandardMaterial({color:0xe4d4ad,metalness:.5,roughness:.24});
  const glass = new THREE.MeshStandardMaterial({color:0x496070,roughness:.14});
  const rubber = new THREE.MeshStandardMaterial({color:0x141519});
  const leds = new THREE.MeshBasicMaterial({color:0xfff9df});
  const brakes = new THREE.MeshBasicMaterial({color:0x941421});
  function add(geometry,material,x,y,z) {
    const mesh = new THREE.Mesh(geometry,material);
    mesh.position.set(x,y,z);
    mesh.castShadow=true;
    car.add(mesh);
    return mesh;
  }
  function panel(mat,x,y,z,w,h,d,r=.015) {
    return add(new RoundedBoxGeometry(w,h,d,2,r),mat,x,y,z);
  }
  panel(lacquer,0,.47,0,2.84,.55,1.12,.15);
  const coupe=style==="coupe", touring=style==="touring";
  const roofHeight=coupe?.97:touring?1.21:1.06;
  panel(glass,touring?-.31:-.17,(roofHeight+.58)/2,0,touring?2.02:1.65,roofHeight-.53,1,.21);
  panel(lacquer,touring?-.32:-.2,roofHeight,0,coupe?1.02:touring?1.8:1.28,.1,.93,.05);
  panel(chrome,1.415,.49,0,.05,.37,.55);
  if(style==="benz"){
    panel(rubber,1.448,.49,0,.01,.32,.51);
    for(const y of [.4,.49,.58]) panel(chrome,1.46,y,0,.018,.018,.51);
    add(new THREE.TorusGeometry(.115,.012,6,24),chrome,1.48,.49,0).rotation.y=Math.PI/2;
    for(let i=0;i<3;i++){
      const a=i*2*Math.PI/3;
      panel(leds,1.485,.49+.055*Math.cos(a),.055*Math.sin(a),.018,.114,.018).rotation.x=a;
    }
  } else {
    for(let i=-4;i<=4;i++) panel(rubber,1.448,.49,i*.055,.01,.31,.029);
  }
  for(const side of [-1,1]){
    panel(leds,1.39,.6,side*.402,.06,.088,.23);
    panel(brakes,-1.39,.58,side*.39,.06,.115,.28);
    panel(chrome,0,.71,side*.529,2.57,.035,.043);
    panel(lacquer,-.15,(roofHeight+.71)/2,side*.5,.072,roofHeight-.71,.03);
    panel(lacquer,.49,.84,side*.59,.19,.09,.17,.04);
    for(const x of [-.91,.92]){
      add(new THREE.CylinderGeometry(.234,.234,.135,24),rubber,x,.234,side*.53).rotation.x=Math.PI/2;
      add(new THREE.CylinderGeometry(.15,.15,.02,20),chrome,x,.234,side*.601).rotation.x=Math.PI/2;
      add(new THREE.CylinderGeometry(.076,.076,.022,16),rubber,x,.234,side*.607).rotation.x=Math.PI/2;
    }
  }
  // Separate curves allow a smooth stop at the doors without overshooting.
  const route = points => new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,.05,z)));
  const inbound=route([[-21,-3.95],[-19,-3.95],[-17.4,-4.4],[-16.45,-6.25],[-16.1,-9.1],[-15.45,-10.65],[-13.6,-11.34],[-11.2,-11.34]]);
  const outbound=route([[-11.2,-11.34],[-5,-11.34],[-3.35,-10.7],[-2.5,-9.1],[-2.16,-6.2],[-1.16,-4.48],[.55,-3.95],[3,-3.95]]);
  function update(elapsed,enabled) {
    car.visible=enabled;
    const time=elapsed%19.6;
    const entering=time<4;
    const waiting=time>=4 && time<=8;
    brakes.color.setHex(time>2.6 && time<=8 ? 0xff2533 : 0x941421);
    if(time<12) {
      const curve=entering?inbound:outbound;
      const t=entering?time/4:Math.max(0,(time-8)/4);
      const u=entering?1.5*t-.5*t*t*t:1.5*t*t-.5*t*t*t;
      car.position.copy(curve.getPointAt(u));
      const tangent=curve.getTangentAt(u);
      car.rotation.y=waiting?0:Math.atan2(-tangent.z,tangent.x);
    } else {
      const x=3+(time-12)*5;
      car.position.set(x>31?x-62:x,.05,-3.95);
      car.rotation.y=0;

    }
    return time;
  }
  return {car,update};
}
