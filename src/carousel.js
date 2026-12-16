import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { townGreen } from "./town-palette.js";

// Hand-painted oval landscapes inside scalloped gilded frames.
function panel(index) {
  const canvas=document.createElement("canvas");
  canvas.width=512; canvas.height=256;
  const c=canvas.getContext("2d");
  const outline=new Path2D("M0 68 Q42 9 102 42 Q179 1 221 25 Q256 -17 291 25 Q333 1 410 42 Q470 9 512 68 L512 211 Q447 249 395 219 Q334 246 289 222 Q256 277 223 222 Q178 246 117 219 Q65 249 0 211Z");
  c.fillStyle="#fff2d6";c.fill(outline);
  for(const [w,color] of [[13,"#884729"],[6,"#efc779"]]){
    c.lineWidth=w;c.strokeStyle=color;c.stroke(outline);
  }
  c.beginPath();c.ellipse(256,131,175,75,0,0,Math.PI*2);
  c.save();c.clip();
  const sky=c.createLinearGradient(0,54,0,167);
  sky.addColorStop(0,["#82cceb","#ddafba","#95bdcf"][index]);sky.addColorStop(1,"#ffe1b4");
  c.fillStyle=sky;c.fillRect(0,0,512,256);
  c.fillStyle=townGreen;c.beginPath();c.moveTo(0,170);c.quadraticCurveTo(185,69,510,165);c.lineTo(510,250);c.lineTo(0,250);c.fill();
  for(let j=0;j<11;j++){
    const x=93+j*31,h=26+17*Math.sin(j*4+index)+((j+index)%5===0?30:0);
    c.fillStyle=j%2?"#efe2bf":"#e2a982";c.fillRect(x,161-h,29,h);
    c.fillStyle="#6a4650";c.beginPath();c.moveTo(x-3,161-h);c.lineTo(x+14,143-h);c.lineTo(x+32,161-h);c.fill();
    for(let k=0;k<3;k++) c.fillRect(x+4+k*8,167-h,4,8);
  }
  c.fillStyle="#5dabb9";c.fillRect(0,161,512,60);
  c.fillStyle="#fff1be";for(let i=0;i<18;i++)c.fillRect(96+i*17,166+i*13%33,24,2);
  c.restore();c.beginPath();c.ellipse(256,131,178,76,0,0,Math.PI*2);
  c.strokeStyle="#c59043";c.lineWidth=8;c.stroke();
  for(const s of [-1,1]){
    c.save();c.translate(256,0);c.scale(s,1);
    for(const y of [48,213])for(let j=0;j<5;j++){
      c.beginPath();c.arc(35+j*38,y,12,0,Math.PI*1.7);c.lineWidth=4;c.stroke();
    }
    c.restore();
  }
  for(const [y,col] of [[31,"#338999"],[223,"#c65750"]]){
    c.fillStyle=col;c.beginPath();c.arc(256,y,16,0,Math.PI*2);c.fill();c.stroke();
  }
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({map,alphaTest:.4,side:THREE.DoubleSide});
}

function horse(coat,saddle) {
  const parts=[];
  function oval(color,x,y,z,a,b,d,angle=0) {
    const g=new THREE.SphereGeometry(1,10,8);
    g.scale(a,b,d);g.rotateZ(angle);g.translate(x,y,z);
    const tint=new THREE.Color(color),colors=[];
    for(let i=0;i<g.attributes.position.count;i++)colors.push(...tint.toArray());
    g.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
    parts.push(g);
  }
  const mane="#49303b",gold="#efb451";
  oval(coat,0,0,0,.34,.15,.135);
  oval(coat,.244,.158,0,.103,.268,.108,-.43);
  oval(coat,.375,.34,0,.164,.089,.091,-.41);
  oval(mane,.148,.24,0,.055,.195,.105,-.46);
  oval(mane,-.373,-.087,0,.067,.232,.062,-.51);
  oval(saddle,-.035,.073,0,.2,.134,.155);
  oval("#743c31",-.04,.19,0,.165,.046,.124);
  oval(gold,.21,.095,0,.045,.138,.139,.4);
  oval(saddle,.444,.31,0,.023,.091,.086,-.41);
  for(const s of [-1,1]){
    oval(coat,.304,.437,s*.052,.026,.071,.025,.16);
    oval("#211929",.377,.368,s*.084,.017,.017,.012);
    oval(gold,-.03,.056,s*.15,.052,.053,.012);
    oval(saddle,.29,.244,s*.099,.116,.013,.011,.61);
    for(const end of [-1,1]){
      const dx=s*.092+end*.045;
      const knee=.215*end+dx, y=s===end?-.197:-.239;
      oval(coat,.215*end+dx/2,y/2,s*.077,.053,.16,.047,Math.atan2(dx,-y));
      const foot=knee-.075,fy=y-.14;
      oval(coat,knee-.037,y-.07,s*.077,.032,.103,.032,-.49);
      oval(mane,foot,fy,s*.077,.049,.039,.041);
    }
  }
  return mergeGeometries(parts);
}

export function createCarousel(){
  const base=new THREE.Group(), rotor=new THREE.Group();
  base.position.set(6,.28,3);base.scale.setScalar(.94);base.add(rotor);
  const gold=new THREE.MeshStandardMaterial({color:"#e6ad53",metalness:.5,roughness:.29});
  const milk=new THREE.MeshStandardMaterial({color:"#fff4de"});
  const blue=new THREE.MeshStandardMaterial({color:"#72bbdf"});
  const red=new THREE.MeshStandardMaterial({color:"#a23535"});
  const glow=new THREE.MeshBasicMaterial({color:"#fff2bb"});
  function mesh(parent,geometry,material,x,y,z){
    const o=new THREE.Mesh(geometry,material);o.position.set(x,y,z);parent.add(o);return o;
  }
  function drum(r,b,h,y,m){
    return mesh(rotor,new THREE.CylinderGeometry(r,b,h,64),m,0,y,0);
  }
  drum(2.26,2.3,.18,.1,gold);
  drum(2.28,2.28,.12,.23,red);
  drum(2.24,2.24,.04,.31,milk);
  drum(.46,.66,1.37,1,milk);
  drum(.89,.46,.65,2, milk);
  drum(2.29,.87,.34,2.48,milk);
  for(const [r,y] of [[.67,.39],[.48,1.69],[.9,2.32],[2.31,2.64]])drum(r,r,.055,y,gold);
  const faces=[0,1,2].map(panel);
  const horses=[],paints=[horse("#fff7e7","#d14e5c"),horse("#fffafa","#4381a9"),horse("#382b3a","#c33e54")];
  const enamel=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35});
  const pole=new THREE.CylinderGeometry(.019,.019,2.34,10);
  const board=new THREE.PlaneGeometry(1.27,.74);
  const lights=[];
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12;
    mesh(rotor,new THREE.ConeGeometry(2.33,1.22,4,1,true,a,Math.PI/12),i%2?milk:blue,0,3.25,0);
    if(i%2===0){
      const x=Math.sin(a),z=Math.cos(a);
      mesh(rotor,board,faces[i/2%3],2.316*x,2.73,2.316*z).rotation.y=a;
      mesh(rotor,pole,gold,1.78*x,1.49,1.78*z);
      const figure=mesh(rotor,paints[i/2%3],enamel,1.78*x,1,1.78*z);
      figure.rotation.y=a;figure.castShadow=true;horses.push(figure);
      const rib=mesh(rotor,pole,gold,.555*x,1,.555*z);
      rib.scale.y=.58;rib.rotation.order="YXZ";rib.rotation.y=a;rib.rotation.x=-.14;
    }
    for(let j=0;j<4;j++){
      const t=a+j*Math.PI/48;
      for(const [r,y] of [[2.298,.226],[2.305,2.397]]) lights.push(new THREE.Vector3(r*Math.sin(t),y,r*Math.cos(t)));
    }
  }
  const bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(.027,7,5),glow,lights.length);
  lights.forEach((v,i)=>bulbs.setMatrixAt(i,new THREE.Matrix4().setPosition(v)));
  rotor.add(bulbs);
  drum(.108,.164,.1,3.86,red);
  mesh(rotor,new THREE.SphereGeometry(.158,24,16),gold,0,4.055,0);
  const silver=new THREE.MeshStandardMaterial({color:"#e5e1d8",metalness:.38});
  for(const y of [.08,.69]){
    const rail=mesh(base,new THREE.TorusGeometry(2.51,.022,6,96,Math.PI*1.82),silver,0,y,0);
    rail.rotation.set(Math.PI/2,0,Math.PI*.59);
  }
  const posts=new THREE.InstancedMesh(new THREE.CylinderGeometry(.013,.013,.69,6),silver,111);
  for(let i=0;i<=110;i++){
    const a=Math.PI*(.59+1.82*i/110);
    posts.setMatrixAt(i,new THREE.Matrix4().makeTranslation(2.51*Math.cos(a),.345,2.51*Math.sin(a)));
  }
  base.add(posts);
  const riderEye=new THREE.Object3D();
  riderEye.position.set(.08,.72,.06);
  riderEye.rotation.set(-.26,-Math.PI/2-.18,0,"YXZ");
  horses[0].add(riderEye);
  mesh(base,new THREE.CylinderGeometry(2.35,2.45,3.2,32),
    new THREE.MeshBasicMaterial({visible:false}),0,1.6,0);
  return {base,riderEye,update(t){
    rotor.rotation.y=t*.29;
    horses.forEach((o,i)=>o.position.y=1.03+.155*Math.sin(t*2.25+i*Math.PI/2));
  }};
}
