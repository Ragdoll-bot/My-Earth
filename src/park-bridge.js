import * as THREE from "three";

export function parkBridge() {
  const bridge = new THREE.Group();
  const brass = new THREE.MeshStandardMaterial({color:0xb79a69});
  const ivory = new THREE.MeshStandardMaterial({color:0xf0e6d7});
  const glass = new THREE.MeshPhysicalMaterial({color:0x88b6b6,transparent:true,opacity:.55});
  const light = new THREE.MeshBasicMaterial({color:0xffe4ab});
  const cube = new THREE.BoxGeometry();
  function box(parent,mat,x,y,z,w,h,d) {
    const part=new THREE.Mesh(cube,mat);
    part.position.set(x,y,z);
    part.scale.set(w,h,d);
    part.castShadow=mat!==glass;
    parent.add(part);
    return part;
  }
  const span=new THREE.Group(), landing=new THREE.Group(), stairs=new THREE.Group();
  bridge.add(span,landing);
  landing.add(stairs);
  span.position.set(-5.5,0,15);
  box(span,ivory,.5,2.47,0,1,.24,1.8);
  for(const s of [-1,1]){
    box(span,glass,.5,2.96,s*.87,1,.74,.055);
    box(span,brass,.5,3.36,s*.87,1,.075,.09);
    box(span,light,.5,2.48,s*.91,1,.055,.025);
    box(bridge,ivory,s*2.55,1.18,15,.32,2.36,1.66);
    box(landing,brass,s*.86,1.29,15,.13,2.58,.13);
  }
  box(landing,ivory,0,2.47,15,1.8,.24,1.8);
  box(landing,glass,0,2.96,14.13,1.8,.74,.055);
  box(landing,glass,.87,2.96,15,.055,.74,1.8);
  for(let i=0;i<14;i++){
    const h=1-i/14;
    box(stairs,ivory,0,h/2,16.05+.3*i,1.8,h,.3);
    for(const s of [-1,1]){
      box(stairs,brass,s*.85,h+.15,16.05+.3*i,.05,.3,.05);
    }
  }
  for(const s of [-1,1]){
    const rail=box(stairs,brass,s*.85,.84,18,.08,.035,Math.hypot(4.2,1));
    rail.rotation.x=Math.atan2(1,4.2);
  }
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#214247';ctx.fillRect(0,0,512,128);
  ctx.fillStyle='#ffedbf';ctx.font='bold 62px sans-serif';ctx.textAlign='center';
  ctx.fillText('遊園地 →',256,88);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.8),new THREE.MeshBasicMaterial({map}));
  sign.position.set(-3.86,3.05,15.92);
  bridge.add(sign);
  return {bridge,fit(park){
    bridge.visible=park.visible;
    const edge=park.position.x-14.5*park.scale.x;
    landing.position.x=edge+.92;
    span.scale.x=landing.position.x+5.5-.9;
    stairs.position.y=.28*park.scale.y;
    stairs.scale.y=2.59-stairs.position.y;
  }};
}
