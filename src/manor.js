import { townGreen } from './town-palette.js';
import * as THREE from "three";

export function createManor() {
  const estate = new THREE.Group();
  estate.name = "Stone manor and forecourt";
  // Anchor the front-left corner beside the original sidewalk.
  estate.position.set(28.35, 0, -33.905);
  estate.scale.set(2, 2.72, 2);
  const batches = new Map();
  const cube = new THREE.BoxGeometry();
  const round = new THREE.SphereGeometry(1, 16, 12);
  const pillar = new THREE.CylinderGeometry(1, 1, 1, 12);
  const pose = new THREE.Object3D();
  let seed = 235;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function part(shape, color, x,y,z, w,h,d, angle=0, shade=1) {
    pose.position.set(x,y,z);
    pose.scale.set(w,h,d);
    pose.rotation.z = angle;
    pose.updateMatrix();
    if (!batches.has(shape)) batches.set(shape, []);
    batches.get(shape).push([pose.matrix.clone(), new THREE.Color(color).multiplyScalar(shade)]);
  }
  const box = (...args) => part(cube, ...args);
  const stone = "#dfc7ac", cream = "#f6e5cd", slate = "#504841", glass = "#354653";
  // Staggered courses with individually shaded faces.
  function masonry(x,y,z,w,h,d, dark=false) {
    const base = dark ? "#514c44" : stone;
    box(dark ? "#322e29" : "#b8a38e",x,y+h/2,z,w,h,d);
    const rows = Math.ceil(h/(dark ? .18 : .24));
    const step = h/rows;
    for (let row=0; row<rows; row++) {
      let left = -w/2;
      while (left < w/2-.01) {
        let span = Math.min(w/2-left, (.36+random()*.47)*(dark?.75:1));
        if (w/2-left-span < .18) span=w/2-left;
        box(base,x+left+span/2,y+(row+.5)*step,z+d/2,span-.009,step-.009,
          dark ? .08+random()*.13 : .04+random()*.018,0,dark ? .55+random()*.85 : .92+random()*.15);
        left+=span;
      }
    }
  }
  function parapet(x,z,w,d,y,n) {
    box(slate,x,y,z,w,d*.015,d);
    box(cream,x,y+.05,z,w+.09,.1,d+.09);
    for (const side of [-1,1]) {
      const front=z+side*(d/2-.11);
      box(stone,x,y+.19,front,w,.28,.22);
      for(let i=0;i<n;i++){
        const width=w/(n-.32);
        const cx=x-w/2+width*(.34+i);
        box(stone,cx,y+.44,front,width*.68,.32,.23);
        box(cream,cx,y+.61,front,width*.68+.025,.05,.26);
      }
      const edge=x+side*(w/2-.11);
      box(stone,edge,y+.2,z,.22,.3,d);
      for(let i=1;i<Math.round(d/.8);i++)
        box(stone,edge,y+.45,z-d/2+i*d/Math.round(d/.8),.22,.3,.48);
    }
  }
  function sash(x,y,z,w,h,panes) {
    box(glass,x,y,z,w,h,.07);
    for(let i=0;i<=panes;i++)
      box(cream,x-w/2+w*i/panes,y,z+.05,.035,h,.055);
    for(let i=1;i<4;i++)
      box("#c2c1b7",x,y-h/2+i*h/4,z+.05,w,.02,.04);
    for(const sign of [-1,1]) {
      box(cream,x,y+sign*(h/2+.04),z,w+.2,.09,.19);
      box(stone,x+sign*(w/2+.05),y,z,.075,h,.11);
    }
  }
  // Rear lot. The front of the wings lies at z=0.
  box(townGreen,0,.035,-3.03,25.8,.07,33);
  for(const sign of [-1,1]) {
    const wing=sign*5.65;
    masonry(wing,.07,-3,9.8,4.38,6);
    parapet(wing,-3,9.8,6,4.45,11);
    box(cream,wing,4.15,.06,9.8,.11,.18);
    masonry(wing,.07,.01,9.8,.43,.14,true);
    for(const y of [1.35,3.28]) {
      for(const x of [2.45,4.02,7.26,9.02]) sash(sign*x,y,.06,.52,1,3);
      box(stone,wing,y,.18,1.53,1.24,.4);
      sash(wing,y,.41,1.37,1,6);
      box(cream,wing,y+.64,.19,1.73,.09,.56);
    }
    const outer=sign*11;
    masonry(outer,.07,-2.24,3,5.88,6.28);
    parapet(outer,-2.24,3,6.28,5.95,4);
    // Extend the wings around a courtyard on the former station site.
    const annex = sign * 9.5;
    box(stone,annex,2.26,-11.69,6,4.38,12.62);
    parapet(annex,-11.69,6,12.62,4.45,7);
    for (const side of [-1,1]) {
      for (const y of [1.35,3.28]) {
        for (let i=0;i<7;i++) {
          const z=-6.6-i*1.63;
          box(glass,annex+side*3.02,y,z,.06,1,.64);
          box(cream,annex+side*3.06,y,z,.06,1,.045);
          for (const dy of [-.54,0,.54])
            box(cream,annex+side*3.06,y+dy,z,.1,.065,.76);
        }
      }
    }
    box(stone,outer,3.01,-17.4,3,5.88,3);
    parapet(outer,-17.4,3,3,5.95,4);
    for(const [dx,y] of [[0,1.4],[0,3.1],[.85,4.8]]) {
      box(slate,outer+sign*dx,y,.95,.115,.67,.05);
      for(const dy of [-.36,.36]) box(cream,outer+sign*dx,y+dy,.96,.3,.07,.13);
    }
    const twin=sign*1.22;
    masonry(twin,.07,.04,1.18,6.83,2.18);
    parapet(twin,.04,1.18,2.18,6.9,3);
    box(slate,twin,6.65,1.17,.09,.29,.05);
    box(cream,twin,.35,1.18,1.25,.56,.25);
  }
  masonry(0,.07,-16.5,13,4.38,3);
  parapet(0,-16.5,13,3,4.45,14);
  for (let x=-5;x<=5;x+=2)
    for (const y of [1.35,3.28]) sash(x,y,-14.94,.85,1,4);
  masonry(0,.07,-2.77,1.5,5.2,6.56);
  parapet(0,-2.77,1.5,6.56,5.27,3);
  sash(0,3.64,.56,.92,1.1,4);
  box(slate,0,2.55,.57,.5,.42,.12);
  part(round,"#d9ad61",0,2.55,.65,.13,.15,.055);
  // Arched oak entrance with radial limestone voussoirs.
  box("#241d1a",0,.97,.58,1.19,1.1,.1);
  part(round,"#241d1a",0,1.52,.58,.595,.595,.055);
  for(let i=0;i<13;i++) {
    const a=(i+.5)*Math.PI/13;
    box(cream,.67*Math.cos(a),1.52+.67*Math.sin(a),.66,.157,.19,.23,a-Math.PI/2);
  }
  for(const s of [-1,1]) {
    box(cream,s*.67,.98,.68,.16,1.1,.23);
    box("#513528",s*.39,1.02,.65,.26,1.15,.08);
    part(round,"#c19b59",s*.28,.96,.71,.04,.04,.04);
    box(cream,s*.89,.36,1.79,.17,.62,1.3);
  }
  for(let i=0;i<6;i++) box("#c7bbaa",0,.07+(6-i)*.032,.77+i*.26,1.65,(6-i)*.064,.27);
  // Front lot. Flared gravel walk, gate piers, stone walls and topiary.
  const walk = new THREE.Shape();
  walk.moveTo(-1.09,-2.15); walk.lineTo(1.09,-2.15);
  walk.lineTo(3.18,-13.47); walk.lineTo(-3.18,-13.47); walk.closePath();
  const path = new THREE.Mesh(new THREE.ShapeGeometry(walk),new THREE.MeshStandardMaterial({color:"#e2dcd0"}));
  path.rotation.x=-Math.PI/2;
  path.position.y=.078;
  path.receiveShadow=true;
  estate.add(path);
  for(const s of [-1,1]) {
    masonry(s*7.58,.07,5.4,10.42,.84,.46,true);
    masonry(s*2.35,.07,5.4,.76,1.83,.8,true);
    box(slate,s*2.35,1.94,5.4,.91,.14,.94);
    box(cream,s*2.35,2.05,5.4,.73,.09,.76);
    part(round,stone,s*2.35,2.24,5.4,.18,.22,.18);
    for(const z of [7.25,10.6,12.95]) {
      const x=s*(3.28+z*.035);
      part(pillar,"#89745d",x,.28,z,.14,.43,.14);
      part(round,"#b39a77",x,.5,z,.28,.11,.28);
    }
    for(let i=0;i<15;i++) {
      const x=s*(3.25+i*.64);
      part(round,townGreen,x,.32,4.83,.5,.32+random()*.36,.51);
    }
    for(let i=0;i<85;i++) {
      const a=random()*Math.PI*2, t=random();
      const r=.74*Math.sqrt(1-t*t);
      part(round,townGreen,s*5.1+r*Math.cos(a),.23+t*1.21,6.41+r*Math.sin(a),.22,.24,.22);
    }
  }
  // Share geometry and draw calls across the masonry, windows and landscaping.
  for(const [shape, items] of batches) {
    const mesh=new THREE.InstancedMesh(shape,new THREE.MeshStandardMaterial({roughness:.87}),items.length);
    items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
    mesh.castShadow=mesh.receiveShadow=true;
    estate.add(mesh);
  }
  return estate;
}
