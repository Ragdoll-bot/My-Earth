import * as T from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";

export function dining(room,marble,camera,canvas){
  const finish=(color,roughness=.46,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const white=finish(0xfffaf2),pink=finish(0xeecbd0,.85),gold=finish(0xdbae70,.28,.45);
  const trim=finish(0xe8dcd1),glass=finish(0x242530,.18),steel=finish(0x9aa2a8,.25,.38);
  const light=new T.MeshBasicMaterial({color:0xffe6b4});
  const parts=new Map();
  let offsetX=-1.36,offsetZ=2;
  function put(m,g,x,y,z){
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push((g.index?g.toNonIndexed():g).translate(x+offsetX,y,z+offsetZ));
  }
  function block(m,x,y,z,w,h,d,r=.024){
    put(m,new RoundedBoxGeometry(w,h,d,2,r),x,y,z);
  }
  function round(m,x,y,z,r,h,base=r){
    put(m,new T.CylinderGeometry(r,base,h,48),x,y,z);
  }
  function ring(m,x,y,z,r,b){
    put(m,new T.TorusGeometry(r,b,6,48).rotateX(Math.PI/2),x,y,z);
  }
  function door(x,y,w,h,z){
    block(white,x,y,z,w,h,.075);
    block(trim,x,y,z-.043,w-.1,h-.1,.024);
    block(white,x,y,z-.061,w-.155,h-.155,.03);
    block(gold,x,y,z-.112,Math.min(.38,w*.42),.037,.075);
  }
  // Galley along the window to the left of the television.
  block(white,-6.35,1.82,7.828,6.74,3.64,.12);
  block(marble,-5.63,1.85,7.728,5.24,1.48,.065);
  block(trim,-5.63,.63,7.23,5.24,1.22,1.02);
  block(gold,-5.63,.1,6.717,5.21,.072,.04);
  block(marble,-5.63,1.29,7.2,5.42,.125,1.21,.045);
  block(gold,-5.63,1.223,6.62,5.32,.027,.044);
  for(let i=0;i<5;i++){
    const x=-7.73+i*1.05;
    if(i===3){
      block(glass,x,.686,6.66,1.01,1.02,.12);
      block(steel,x,1.064,6.59,.98,.215,.04);
      block(gold,x,.91,6.53,.8,.046,.09);
      for(const dx of [-.31,.31])put(white,new T.CylinderGeometry(.066,.066,.052,16).rotateX(Math.PI/2),x+dx,1.06,6.55);
    }else if(i===2){
      for(let j=0;j<3;j++)door(x,.34+j*.35,1.025,.34,6.67);
    }else door(x,.684,1.026,1.06,6.67);
    door(x,3.06,1.026,1.07,7.039);
  }
  block(trim,-5.63,3.06,7.41,5.24,1.09,.68);
  block(white,-5.63,3.66,7.36,5.37,.14,.91);
  block(gold,-5.63,3.59,6.936,5.31,.035,.07);
  block(light,-5.63,2.49,7.14,5.15,.044,.11);
  block(steel,-4.58,2.436,7.22,1.31,.12,.91);
  block(gold,-4.58,2.414,6.75,1.34,.09,.06);
  for(const y of [1.41,2.44])block(gold,-5.63,y,7.68,5.19,.028,.035);
  for(let i=0;i<5;i++){
    const x=-7.73+i*1.05;
    for(const side of [-1,1]){
      block(gold,x+side*.434,3.06,6.96,.018,.91,.018);
      block(gold,x,3.06+side*.455,6.96,.88,.018,.018);
    }
  }
  block(glass,-4.58,1.365,7.13,1.27,.035,.83);
  for(const dx of [-.3,.3])for(const dz of [-.19,.19])ring(steel,-4.58+dx,1.387,7.13+dz,.151,.009);
  block(trim,-8.99,1.82,7.18,1.405,3.64,1.31,.095);
  for(const side of [-1,1]){
    block(white,-8.99+side*.35,2.252,6.492,.686,2.69,.16,.068);
    block(gold,-8.99+side*.1,2.06,6.373,.048,.9,.072);
  }
  block(white,-8.99,.464,6.492,1.39,.848,.16,.06);
  block(gold,-8.99,.66,6.375,.76,.048,.071);
  offsetX=offsetZ=0;
  // The sink faces the dining area, with an overhang for two stools.
  const island=-6.76;
  block(gold,island,.105,6.29,5.44,.18,1.09);
  block(white,island,.732,6.29,5.6,1.18,1.22,.085);
  for(let i=-24;i<=24;i++)
    block(i%6===0?gold:pink,island+i*.108,.73,5.673,.048,1.11,.052);
  block(light,island,1.286,5.61,5.56,.035,.09);
  block(gold,island,.186,5.63,5.54,.042,.04);
  // Porcelain pedestal bowl with a gilded lip and pink fruit.
  round(gold,-5.32,1.55,6.11,.13,.06,.24);
  round(white,-5.32,1.69,6.11,.47,.23,.12);
  ring(gold,-5.32,1.805,6.11,.47,.018);
  for(let i=0;i<7;i++){
    const a=i*Math.PI/3,r=i===6?0:.27;
    put(pink,new T.SphereGeometry(.144,16,12),-5.32+r*Math.cos(a),r?1.86:2,6.11+r*Math.sin(a));
  }
  block(gold,island,1.326,6.13,5.88,.056,1.72);
  block(marble,island,1.434,6.13,5.98,.17,1.83,.075);
  for(const side of [-1,1]){
    block(marble,island+side*2.89,.755,6.13,.18,1.51,1.81,.048);
    for(let j=0;j<2;j++)
      block(gold,island+side*(.73+j*1.31),1.06,6.93,.54,.044,.072);
  }
  block(steel,-7.79,1.531,6.35,1.52,.03,.792);
  block(glass,-7.79,1.55,6.35,1.385,.016,.68);
  const tap=new T.CatmullRomCurve3([[1.51,5.86],[2.12,5.86],[2.23,6.09],[2.11,6.29],[1.98,6.29]].map(([y,z])=>new T.Vector3(-7.79,y,z)));
  put(gold,new T.TubeGeometry(tap,32,.034,12),0,0,0);
  for(const x of [-8.22,-5.3]){
    round(gold,x,.055,4.82,.33,.09,.388);
    round(gold,x,.49,4.82,.052,.86,.092);
    ring(gold,x,.39,4.82,.274,.022);
    block(gold,x,.39,4.82,.54,.035,.034);
    round(gold,x,.924,4.82,.431,.077);
    round(pink,x,1.039,4.82,.444,.176,.432);
  }
  const crystal=new T.MeshStandardMaterial({color:0xfff4ee,emissive:0x926f58,flatShading:true,roughness:.12});
  for(const x of [-8.54,-6.76,-4.98]){
    round(gold,x,6.08,6.14,.015,3.44);
    round(gold,x,4.378,6.14,.095,.186);
    put(light,new T.SphereGeometry(.246,24,16),x,4.08,6.14);
    ring(gold,x,4.08,6.14,.246,.012);
    ring(gold,x,4.2,6.14,.48,.032);
    ring(gold,x,3.94,6.14,.35,.019);
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,c=Math.cos(a),s=Math.sin(a);
      if(i%4===0){
        const arm=new T.LineCurve3(new T.Vector3(x,4.43,6.14),new T.Vector3(x+.48*c,4.2,6.14+.48*s));
        put(gold,new T.TubeGeometry(arm,1,.014,6),0,0,0);
      }
      for(const [r,y,h] of [[.48,4.18,i%2?.32:.44],[.35,3.93,.4]]){
        put(crystal,new T.OctahedronGeometry(.076).scale(1,h/.152,1),x+r*c,y-h/2,6.14+r*s);
      }
    }
  }
  // Four place settings on an oval marble top.
  const cx=-6.76,cz=1.94;
  for(const [m,y,h,r] of [[gold,1.134,.062,1.93],[marble,1.223,.122,1.96]])
    put(m,new T.CylinderGeometry(r,r,h,80).scale(1,1,.505),cx,y,cz);
  for(const dx of [-.86,.86]){
    const x=cx+dx;
    round(gold,x,.063,cz,.4,.09,.436);
    round(white,x,.6,cz,.134,1,.244);
    round(gold,x,1.05,cz,.32,.101,.14);
    for(const side of [-1,1]){
      const z=cz+side*1.24;
      for(const a of [-.31,.31])for(const b of [-.29,.29])round(gold,x+a,.343,z+b,.045,.657,.027);
      block(pink,x,.71,z,.906,.195,.84,.098);
      block(white,x,.592,z,.9,.077,.82);
      for(let i=-2;i<=2;i++){
        const h=1.088-.058*i*i;
        block(pink,x+i*.185,.68+h/2,z+side*(.376-.018*i*i),.203,h,.17,.084);
      }
      const pz=cz+side*.505;
      round(white,x,1.316,pz,.273,.053,.226);
      ring(gold,x,1.344,pz,.254,.009);
      block(pink,x,1.36,pz,.134,.031,.32);
      for(const a of [-.34,.34])block(gold,x+a,1.307,pz,.028,.021,.37);
    }
  }
  for(const [m,list] of parts)room.add(new T.Mesh(mergeGeometries(list),m));
  const lamp=new T.PointLight(0xffe3bf,9,460,2);
  lamp.position.set(-7.31,2.32,8.85);
  room.add(lamp);
  return cottage(room,camera,canvas,cx,cz);
}

// A repeatable crumb pattern, with darker pores recessed into the biscuit.
function crumbTexture(){
  const tile=document.createElement("canvas");
  tile.width=tile.height=256;
  const ctx=tile.getContext("2d"),pixels=ctx.createImageData(256,256);
  let seed=712;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<pixels.data.length;i+=4){
    const v=175+80*random();
    pixels.data.set([v,v,v,255],i);
  }
  ctx.putImageData(pixels,0,0);
  for(let i=0;i<950;i++){
    ctx.fillStyle="rgba(77,44,19,.32)";
    ctx.beginPath();
    ctx.arc(random()*256,random()*256,.3+random()**3*1.9,0,Math.PI*2);
    ctx.fill();
  }
  const map=new T.CanvasTexture(tile);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.repeat.set(2,2);
  return map;
}

function cottage(room,camera,canvas,x,z){
  const cake=new T.Group();
  cake.position.set(x,1.285,z-.14);
  room.add(cake);
  const color=c=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.16,roughness:.36});
  const cream=color(0xfff9ef),berry=color(0xe689a7);
  const crumbs=crumbTexture();
  const cookie=new T.MeshStandardMaterial({color:0xffbd78,map:crumbs,bumpMap:crumbs,bumpScale:.0018,roughness:.88});
  const mint=color(0x96dec5),lilac=color(0xc9adee),jam=color(0xd83256);
  const sweets=[color(0xff92ac),mint,lilac,cream];
  berry.bumpMap=crumbs;
  berry.bumpScale=.00045;
  const cocoa=color(0x59353e),blush=color(0xffbfd2),rose=color(0xf77899);
  const gold=color(0xe5ad64),glow=new T.MeshBasicMaterial({color:0xffe3ac});
  function add(parent,geometry,material,x,y,z){
    const obj=new T.Mesh(geometry,material);
    obj.position.set(x,y,z);
    parent.add(obj);
    return obj;
  }
  const sphere=new T.SphereGeometry(1,16,12);
  function bead(p,m,x,y,z,r,h=r,d=r){
    const obj=add(p,sphere,m,x,y,z);
    obj.scale.set(r,h,d);
    return obj;
  }
  const box=(p,m,x,y,z,w,h,d)=>add(p,new RoundedBoxGeometry(w,h,d,2,.012),m,x,y,z);
  // Six fluted ridges twist up to the tip of each piped cream swirl.
  const swirl=new T.SphereGeometry(1,36,16);
  const pos=swirl.attributes.position;
  for(let i=0;i<pos.count;i++){
    const y=pos.getY(i),a=Math.atan2(pos.getZ(i),pos.getX(i));
    const r=Math.sqrt(1-y*y)*(1-.48*y)*(1+.19*Math.cos(6*a-5*y));
    pos.setXYZ(i,r*Math.cos(a)+.33*Math.max(0,y)**3,y*1.32,r*Math.sin(a));
  }
  swirl.computeVertexNormals();
  function whip(p,x,y,z,r){
    const dollop=add(p,swirl,cream,x,y,z);
    dollop.scale.setScalar(r);
    return dollop;
  }
  function macaron(p,x,y,z,m){
    bead(p,cream,x,y,z,.054,.019,.054);
    for(const s of [-1,1])bead(p,m,x,y+s*.022,z,.057,.021,.057);
  }
  function peppermint(p,x,y,z,r){
    bead(p,cream,x,y,z,r,r,.021);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      bead(p,rose,x+Math.cos(a)*r*.56,y+Math.sin(a)*r*.56,z+.014,r*.44,r*.139,.01).rotation.z=a+.36;
    }
    bead(p,gold,x,y,z+.023,r*.14);
  }
  function blossom(parent,x,y,z,r){
    for(let i=0;i<5;i++){
      const a=i*Math.PI*2/5;
      bead(parent,cream,x+r*Math.sin(a),y+r*Math.cos(a),z,r*.82);
    }
    bead(parent,gold,x,y,z+r*.6,r*.72);
  }
  box(cake,gold,0,.014,.12,1.04,.022,.93);
  box(cake,cream,0,.033,.12,1.04,.022,.93);
  for(let i=-12;i<=12;i++){
    for(const edge of [-.337,.58])bead(cake,sweets[(i+12)%4],i*.041,.034,edge,.022);
  }
  for(const s of [-1,1]){
    box(cake,cookie,s*.28,.293,.267,.3,.5,.036);
    box(cake,cookie,s*.412,.293,0,.036,.5,.53);
    box(cake,cream,s*.142,.249,.29,.026,.412,.036);
  }
  box(cake,cookie,0,.495,.267,.28,.096,.036);
  box(cake,cookie,0,.293,-.267,.86,.5,.036);
  box(cake,cream,0,.536,0,.82,.02,.52);
  box(cake,cream,0,.46,.29,.31,.031,.036);

  // A miniature tea room behind the working door.
  const wallpaper=color(0xffddca),velvet=color(0xe598ab);
  const lantern=new T.MeshBasicMaterial({color:0xffefbe});
  box(cake,wallpaper,0,.288,-.245,.8,.49,.012);
  for(let i=-9;i<=9;i++)box(cake,blush,i*.042,.289,-.237,.013,.48,.006);
  box(cake,cream,0,.075,-.225,.8,.066,.023);
  bead(cake,velvet,0,.045,0,.315,.009,.203);
  for(let i=0;i<36;i++){
    const a=i*Math.PI/18;
    bead(cake,cream,.31*Math.cos(a),.051,.20*Math.sin(a),.018,.008,.018);
  }
  for(const s of [-1,1]){
    const u=s*.222;
    box(cake,cream,u,.344,-.22,.195,.202,.02);
    box(cake,lantern,u,.344,-.207,.168,.176,.012);
    box(cake,gold,u,.344,-.195,.01,.18,.01);
    box(cake,gold,u,.344,-.195,.17,.01,.01);
    for(const side of [-1,1]){
      bead(cake,velvet,u+side*.089,.348,-.187,.026,.119,.024);
      bead(cake,gold,u+side*.089,.327,-.183,.029,.009,.027);
    }
  }
  box(cake,velvet,-.235,.151,-.152,.213,.177,.06);
  box(cake,blush,-.235,.102,-.091,.218,.076,.147);
  for(const s of [-1,1]){
    box(cake,velvet,-.235+s*.099,.145,-.09,.04,.074,.145);
    bead(cake,cream,-.235+s*.019,.187,-.101,.031,.046,.02).rotation.z=-s*.65;
  }
  add(cake,new T.CylinderGeometry(.019,.047,.103),gold,.226,.099,-.068);
  add(cake,new T.CylinderGeometry(.105,.105,.018,40),cream,.226,.155,-.068);
  macaron(cake,.24,.206,-.098,berry);
  add(cake,new T.CylinderGeometry(.029,.018,.043,24),blush,.18,.186,-.021);
  add(cake,new T.TorusGeometry(.012,.004,8,20),gold,.207,.191,-.021);
  bead(cake,cocoa,.18,.208,-.021,.026,.002,.026);
  box(cake,gold,0,.49,-.139,.008,.08,.008);
  add(cake,new T.CylinderGeometry(.026,.066,.055,32),lantern,0,.451,-.139);
  bead(cake,lantern,0,.425,-.139,.023);
  const warm=new T.PointLight(0xffce93,160,65,2);
  warm.position.set(0,.395,.108);
  cake.add(warm);
  const gable=new T.Shape();
  gable.moveTo(-.43,0);gable.lineTo(0,.36);gable.lineTo(.43,0);
  add(cake,new T.ExtrudeGeometry(gable,{depth:.57,bevelEnabled:false}),cookie,0,.54,-.285);
  for(const s of [-1,1]){
    box(cake,berry,s*.236,.716,0,.66,.076,.73).rotation.z=-s*.697;
    for(let i=0;i<10;i++){
      whip(cake,s*.477,.51,-.33+i*.073,.043);
      bead(cake,i%2?cream:berry,s*.414,.07+i*.048,.283,.033);
    }
    for(let i=0;i<7;i++){
      if(i||s===1)for(const edge of [-.36,.36])whip(cake,s*i*.077,.94-i*.064,edge,.044);
    }
    for(let i=0;i<5;i++)for(let j=0;j<6;j++){
      const x=s*(.085+i*.086),y=.926-i*.072,z=j*.104-.26;
      bead(cake,sweets[(i+j)%4],x,y,z,.062,.026,.052).rotation.z=-s*.697;
      bead(cake,cream,x+s*.023,y+.024,z,.011);
    }
    for(let i=0;i<21;i++)bead(cake,i%2?cream:blush,s*.51,.04,-.303+i*.042,.023);
    const side=new T.Group();
    side.rotation.y=s*Math.PI/2;
    side.position.x=s*.43;
    cake.add(side);
    peppermint(side,0,.306,.012,.12);
    for(const dir of [-1,1]){
      for(let j=0;j<8;j++)bead(side,j%2?cream:berry,dir*.235,.09+j*.054,.012,.031);
      blossom(side,dir*.16,.394,.02,.029);
      blossom(side,dir*.16,.202,.02,.029);
    }
    for(let j=0;j<5;j++)macaron(side,j*.114-.228,.087,.041,sweets[j%4]);
    box(cake,cream,s*.267,.302,.29,.188,.202,.038);
    box(cake,glow,s*.267,.302,.312,.154,.165,.016);
    box(cake,gold,s*.267,.302,.326,.013,.17,.013);
    box(cake,gold,s*.267,.302,.326,.16,.013,.013);
    box(cake,berry,s*.267,.17,.324,.19,.063,.066);
    for(let j=-1;j<=1;j++)blossom(cake,s*.267+j*.062,.206,.356,.019);
    for(let j=0;j<5;j++)whip(cake,s*(.187+j*.04),.417,.319,.021);
    for(let j=0;j<3;j++)macaron(cake,s*(.21+j*.115),.086,.357,sweets[j]);
    for(let j=0;j<3;j++)blossom(cake,s*(.055+j*.11),.51+.034*j,.302,.029);
    for(let j=0;j<6;j++)bead(cake,gold,s*(.055+j*.061),.795-j*.051,.302,.012);
    bead(cake,rose,s*.034,.684,.302,.052,.081,.024).rotation.z=-s*.68;
  }
  for(let j=0;j<7;j++){
    const z=j*.094-.282;
    whip(cake,0,.96,z,.051);
    bead(cake,jam,0,1.016,z,.034,.037,.034);
    bead(cake,mint,.018,1.05,z,.023,.008,.013).rotation.z=.45;
  }
  const back=new T.Group();
  back.rotation.y=Math.PI;
  back.position.z=-.285;
  cake.add(back);
  peppermint(back,0,.626,.017,.117);
  for(let i=-3;i<=3;i++){
    macaron(back,i*.122,.089,.046,sweets[(i+3)%4]);
    blossom(back,i*.119,.452,.028,.028);
  }
  for(let i=-1;i<=1;i++){
    const x=i*.268;
    bead(back,cream,x,.284,.008,.115,.117,.025);
    bead(back,glow,x,.284,.022,.088,.088,.021);
    box(back,gold,x,.284,.045,.014,.178,.012);
    box(back,gold,x,.284,.045,.178,.014,.012);
    for(const s of [-1,1])bead(back,rose,x+s*.025,.286,.053,.036,.055,.012).rotation.z=-s*.65;
  }
  // Batch fixed decorations, keeping the hinged door and elf independent.
  cake.updateMatrixWorld(true);
  const batches=new Map(),inverse=cake.matrixWorld.clone().invert();
  cake.traverse(o=>{
    if(!o.isMesh)return;
    const key=o.geometry.uuid+o.material.uuid;
    if(!batches.has(key))batches.set(key,[]);
    batches.get(key).push(o);
  });
  for(const list of batches.values()){
    if(list.length<2)continue;
    const batch=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);
    list.forEach((o,i)=>{
      batch.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld));
      o.removeFromParent();
    });
    cake.add(batch);
  }
  const hinge=new T.Group();
  cake.add(hinge);
  hinge.position.set(-.13,.045,.332);
  box(hinge,blush,.13,.2,0,.26,.407,.025);
  box(hinge,gold,.13,.111,.013,.199,.149,.01);
  box(hinge,blush,.13,.111,.02,.185,.135,.01);
  bead(hinge,gold,.222,.18,.031,.023);
  blossom(hinge,.13,.236,.044,.014);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    bead(hinge,i%2?cream:berry,.13+.055*Math.cos(a),.293+.055*Math.sin(a),.022,.018);
  }
  const elf=new T.Group();
  cake.add(elf);
  const skin=color(0xffd6be),hair=color(0xab674e);
  bead(elf,berry,0,.103,0,.075,.078,.063);
  bead(elf,cream,0,.115,.04,.049,.056,.028);
  bead(elf,hair,0,.227,-.012,.103,.096,.091);
  bead(elf,skin,0,.222,.013,.099,.087,.087);
  bead(elf,gold,0,.14,.07,.009);
  const shoes=[];
  const arm=new T.Group(),forearm=new T.Group();
  elf.add(arm);
  arm.position.set(.05,.14,.039);
  arm.add(forearm);
  forearm.position.y=-.027;
  bead(arm,berry,0,-.013,0,.021,.026,.021);
  bead(forearm,cream,0,-.012,0,.019,.009,.019);
  bead(forearm,skin,0,-.032,0,.021,.022,.021);
  arm.rotation.z=.48;
  forearm.rotation.z=.24;
  const otherArm=arm.clone();
  otherArm.position.x=-arm.position.x;
  otherArm.rotation.z=-arm.rotation.z;
  otherArm.children[0].rotation.z=-forearm.rotation.z;
  elf.add(otherArm);
  for(const s of [-1,1]){
    shoes.push(bead(elf,berry,s*.035,.024,.009,.029,.024,.043));
    bead(elf,cocoa,s*.036,.226,.094,.012,.016,.008);
    bead(elf,cream,s*.036-.003,.232,.101,.004);
    bead(elf,rose,s*.058,.205,.084,.016,.009,.008);
    bead(elf,hair,s*.082,.244,.057,.021,.033,.022);
    bead(elf,blush,s*.016,.148,.069,.019,.012,.009);
  }
  add(elf,new T.TorusGeometry(.012,.0026,8,20,Math.PI),cocoa,0,.202,.098).rotation.z=Math.PI;
  add(elf,new T.ConeGeometry(.099,.136,32),berry,0,.335,0);
  bead(elf,cream,0,.284,0,.109,.022,.106);
  blossom(elf,.065,.295,.085,.017);
  bead(elf,cream,0,.405,0,.025);
  elf.visible=false;

  const ray=new T.Raycaster(),mouse=new T.Vector2();
  let start=null,down,button;
  const origin=new T.PerspectiveCamera(),close=new T.PerspectiveCamera();
  function play(){
    if(start!==null)return;
    origin.copy(camera,false);
    start=performance.now();
    button.textContent="戻る";
  }
  function stop(){
    if(start===null)return;
    start=null;
    camera.position.copy(origin.position);
    camera.quaternion.copy(origin.quaternion);
    camera.fov=origin.fov;
    camera.updateProjectionMatrix();
    elf.visible=false;
    hinge.rotation.y=0;
    button.textContent="お菓子の家";
  }
  canvas.addEventListener("pointerdown",e=>{down=[e.clientX,e.clientY]});
  canvas.addEventListener("click",e=>{
    if(!button||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;
    const rect=canvas.getBoundingClientRect();
    mouse.set(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height);
    ray.setFromCamera(mouse,camera);
    if(ray.intersectObject(cake).length)play();
  });
  window.addEventListener("keydown",e=>{if(e.key==="Escape")stop()});
  const ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b);
  return ()=>{
    if(!button){
      const menu=document.querySelector(".suite-views");
      if(!menu)return;
      button=document.createElement("button");
      button.textContent="お菓子の家";
      button.onclick=()=>start===null?play():stop();
      menu.addEventListener("click",e=>{if(e.target!==button)stop()},true);
      menu.append(button);
    }
    if(start===null)return;
    const t=(performance.now()-start)/1000;
    if(t>=13)return stop();
    const zoom=ease(t,0,1.35)-ease(t,11.65,13);
    const inside=ease(t,4.65,6.85)-ease(t,9.15,10.95);
    const target=cake.localToWorld(new T.Vector3(0,.43,.16));
    close.position.copy(target).addScaledVector(new T.Vector3(.14,.27,1),Math.max(183,154/camera.aspect));
    close.lookAt(target);
    close.position.lerp(cake.localToWorld(new T.Vector3(0,.252,.282)),inside);
    close.quaternion.slerp(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.025),inside);
    camera.position.lerpVectors(origin.position,close.position,zoom);
    camera.quaternion.slerpQuaternions(origin.quaternion,close.quaternion,zoom);
    camera.fov=T.MathUtils.lerp(origin.fov,46,zoom)+inside*(Math.max(76,Math.min(104,2*Math.atan(.54/camera.aspect)*180/Math.PI))-46);
    camera.updateProjectionMatrix();
    const walk=ease(t,2,4),enter=ease(t,4.5,6.35);
    const step=Math.sin((walk*4+enter*6)*Math.PI);
    elf.visible=true;
    elf.scale.setScalar(ease(t,1.3,1.7)*(1-.13*ease(t,4.2,4.95)));
    elf.position.set(.39*(1-walk),.045+.009*enter+.012*Math.abs(step),.48-.515*enter);
    elf.rotation.y=-Math.PI*((ease(t,1.85,2.4)+ease(t,3.7,4.45))/2+ease(t,6.35,7.15));
    const raised=ease(t,7.15,7.55)*(1-ease(t,8.85,9.15));
    const wave=Math.sin(6*Math.PI*T.MathUtils.clamp((t-7.55)/1.3,0,1));
    elf.rotation.z=.045*raised;
    arm.rotation.z=.48+raised*(1.53+.1*wave);
    forearm.rotation.z=.24+raised*(.44+.32*wave);
    shoes[0].position.z=.01+.033*step;
    shoes[1].position.z=.01-.033*step;
    hinge.rotation.y=-1.56*(ease(t,3.25,4.15)-ease(t,10.95,11.6));
  };
}
