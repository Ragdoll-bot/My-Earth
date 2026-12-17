import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export function createChandelier(){
  const fixture=new T.Group();
  const batches=new Map();
  const gold=new T.MeshStandardMaterial({color:0xf1d19b,metalness:.48,roughness:.24,emissive:0x795739});
  const ivory=new T.MeshStandardMaterial({color:0xffefd5,emissive:0x98764b});
  const glass=new T.MeshPhysicalMaterial({color:0xfff7ed,roughness:.09,clearcoat:1,flatShading:true,
    transparent:true,opacity:.52,depthWrite:false,side:T.DoubleSide,emissive:0x887e77});
  const flame=new T.MeshBasicMaterial({color:0xfff5d7,toneMapped:false});
  const glint=new T.MeshBasicMaterial({color:0xfffafa,toneMapped:false});
  function place(mat,geo,x,y,z=0,angle=0){
    if(!batches.has(mat)) batches.set(mat,[]);
    const shape=geo.index?geo.toNonIndexed():geo;
    shape.translate(x,y,z).rotateY(angle);
    batches.get(mat).push(shape);
  }
  const turn=(profile,n=32)=>new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n);
  const ring=(r,w)=>new T.TorusGeometry(r,w,6,40).rotateX(Math.PI/2);
  function bead(x,y,z,r,a){
    place(glass,new T.OctahedronGeometry(r,1),x,y,z,a);
    place(glint,new T.OctahedronGeometry(r*.27),x+r*.55,y+r*.55,z,a);
  }
  function pendant(x,y,z,size,a){
    place(gold,new T.TorusGeometry(.035,.007,5,12),x,y,z,a);
    bead(x,y-.08,z,.052,a);
    place(glass,turn([[0,-.46],[.078,-.4],[.102,-.31],[.077,-.21],[.018,0],[0,.01]],8)
      .scale(size,size,size),x,y-.13,z,a);
    place(glint,new T.OctahedronGeometry(.024).scale(.7,2,.7),x+.069*size,y-.43*size,z,a);
  }
  // Canopy, alternating oval links and fluted central column.
  place(gold,turn([[0,-.2],[.11,-.19],[.18,-.1],[.31,-.06],[.31,0],[0,0]]),0,7.67);
  for(let i=0;i<6;i++)place(gold,new T.TorusGeometry(.078,.016,6,20).scale(.82,1.57,1),0,7.4-i*.16,0,i*Math.PI/2);
  place(gold,new T.CylinderGeometry(.042,.055,2.07,16),0,5.59);
  place(glass,turn([[0,4.54],[.32,4.7],[.49,4.9],[.48,4.96],[.13,5.03],[.11,5.37],
    [.26,5.72],[.31,5.91],[.25,6.04],[.11,6.13],[.21,6.21],[.17,6.4],[.34,6.58],[0,6.61]],16),0,0);
  for(const [y,r] of [[6.61,.31],[6.43,.18],[6.14,.16],[5.06,.16],[4.95,.49],[4.68,.27],[4.54,.11]])
    place(gold,ring(r,.025),0,y);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    bead(.3,6.59,0,.075,a);
    if(i%2===0)pendant(.31,6.56,0,.57,a);
    pendant(.44,4.88,0,i%2?.84:1.21,a);
  }
  for(let i=0;i<7;i++)bead(0,4.48-i*.115,0,.063,0);
  place(glass,new T.IcosahedronGeometry(.19,1),0,3.59);
  place(gold,ring(.084,.017),0,3.76);

  const data=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++){
    const r=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32;
    data.set([255,209,139,Math.round(190*Math.max(0,1-r)**3)],i*4);
  }
  const map=new T.DataTexture(data,64,64);
  map.needsUpdate=true;
  const halo=new T.SpriteMaterial({map,blending:T.AdditiveBlending,depthWrite:false,transparent:true});
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3+.18;
    const curve=new T.CatmullRomCurve3([[.12,4.96],[.32,5.28],[.54,5.33],[.86,4.98],[1.16,4.91],[1.44,5.04],[1.53,5.45]]
      .map(([x,y])=>new T.Vector3(x,y,0)));
    place(gold,new T.TubeGeometry(curve,48,.036,10,false),0,0,0,a);
    for(const t of [.46,.7,.9]){
      const point=curve.getPointAt(t);
      pendant(point.x,point.y-.035,0,t===.7?1.26:.86,a);
    }
    place(glass,turn([[0,-.14],[.16,-.1],[.36,.025],[.37,.08],[.15,.02],[0,.02]],24),1.53,5.43,0,a);
    place(gold,ring(.34,.012),1.53,5.49,0,a);
    for(let j=0;j<16;j++){
      const t=j*Math.PI/8;
      bead(1.53+.336*Math.cos(t),5.5,.336*Math.sin(t),.052,a);
    }
    place(gold,new T.CylinderGeometry(.12,.09,.19,20),1.53,5.39,0,a);
    place(ivory,new T.CylinderGeometry(.103,.115,.42,20),1.53,5.7,0,a);
    place(glass,turn([[0,0],[.11,.04],[.14,.24],[.09,.46],[0,.64]],16),1.53,5.89,0,a);
    place(flame,turn([[0,0],[.08,.06],[.083,.2],[0,.48]],16),1.53,5.89,0,a);
    const sprite=new T.Sprite(halo);
    sprite.position.set(1.53*Math.cos(a),6.07,-1.53*Math.sin(a));
    sprite.scale.setScalar(1.28);
    fixture.add(sprite);
  }
  for(const [material,parts] of batches){
    fixture.add(new T.Mesh(mergeGeometries(parts),material));
  }
  return fixture;
}
