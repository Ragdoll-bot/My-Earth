import * as T from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";

export function catTower(room){
  const tower=new T.Group();
  tower.name="Ivory cat tower";
  tower.position.set(6.96,0,-4.67);
  tower.rotation.y=-.27;
  room.add(tower);
  const noise=new Uint8Array(128*128*4);
  let seed=97;
  for(let i=0;i<noise.length;i+=4){
    seed=seed*16807%2147483647;
    const n=198+seed%58;
    noise.set([n,n,n,255],i);
  }
  const pile=new T.DataTexture(noise,128,128);
  pile.wrapS=pile.wrapT=T.RepeatWrapping;
  pile.repeat.set(3,3);
  pile.generateMipmaps=true;
  pile.minFilter=T.LinearMipmapLinearFilter;
  pile.magFilter=T.LinearFilter;
  pile.needsUpdate=true;
  const wool=new T.MeshStandardMaterial({color:0xfff8e9,map:pile,bumpMap:pile,bumpScale:.014,roughness:1,side:T.DoubleSide});
  const rope=new T.MeshStandardMaterial({color:0xdecba9,roughness:1});
  const lining=new T.MeshStandardMaterial({color:0xbfae96,roughness:1,side:T.DoubleSide});
  const parts=new Map();
  function add(m,g,x,y,z){
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push((g.index?g.toNonIndexed():g).translate(x,y,z));
  }
  function pad(x,y,z,w,h,d,m=wool){
    add(m,new RoundedBoxGeometry(w,h,d,3,.044),x,y,z);
  }
  function post(x,z,b,t){
    const h=t-b;
    add(rope,new T.CylinderGeometry(.094,.094,h,24),x,(b+t)/2,z);
    const turns=Math.round(h/.032);
    const points=Array.from({length:turns*12+1},(_,i)=>{
      const a=i*Math.PI/6;
      return new T.Vector3(.094*Math.cos(a),h*i/(turns*12),.094*Math.sin(a));
    });
    add(rope,new T.TubeGeometry(new T.CatmullRomCurve3(points),turns*12,.015,5),x,b,z);
    for(const y of [b+.063,t-.063])add(wool,new T.CylinderGeometry(.117,.117,.133,24),x,y,z);
  }
  function den(x,b,z,w,h,d){
    const arch=new T.Shape();
    arch.moveTo(-w/2,0);
    arch.lineTo(-.237,0);
    arch.lineTo(-.237,.265);
    arch.absarc(0,.265,.237,Math.PI,0,true);
    arch.lineTo(.237,0);
    arch.lineTo(w/2,0);
    arch.lineTo(w/2,h);
    arch.lineTo(-w/2,h);
    arch.closePath();
    add(wool,new T.ExtrudeGeometry(arch,{depth:.045,bevelSegments:3,bevelSize:.012,bevelThickness:.012}),x,b,z+d/2-.05);
    for(const s of [-1,1])pad(x+s*(w/2-.036),b+h/2,z,.078,h,d);
    pad(x,b+h/2,z-d/2+.04,w,h,.08);
    pad(x,b+h/2,z-d/2+.084,w-.13,h-.05,.015,lining);
    pad(x,b+.038,z,w,.082,d);
    pad(x,b+h,z,w+.046,.085,d+.04);
  }
  function fabric(fn,n=48,k=18){
    const g=new T.PlaneGeometry(1,1,n,k);
    for(let j=0;j<=k;j++)for(let i=0;i<=n;i++)
      g.attributes.position.setXYZ(j*(n+1)+i,...fn(i/n,j/k));
    g.computeVertexNormals();
    add(wool,g,0,0,0);
  }
  function basket(x,y,z,r){
    fabric((u,v)=>{
      const a=u*Math.PI*2,rad=r*v*(1+.021*Math.sin(a*16));
      return [x+rad*Math.cos(a),y-.25*(1-v*v),z+rad*Math.sin(a)];
    },96);
    add(wool,new T.TorusGeometry(r,.039,10,64).rotateX(Math.PI/2),x,y,z);
  }
  const toys=[];
  function perch(x,y,z,s){
    add(wool,new T.CylinderGeometry(.56,.523,.093,64),x,y,z);
    const rim=new T.TorusGeometry(.483,.096,16,72).rotateX(Math.PI/2);
    const p=rim.attributes.position;
    for(let i=0;i<p.count;i++){
      const front=Math.max(0,p.getZ(i)/.58);
      p.setY(i,(p.getY(i)+.087)*(1.45-.89*front**4));
    }
    rim.computeVertexNormals();
    add(wool,rim,x,y,z);
    const toy=new T.Group();
    const drop=s===1?1.187:.46;
    toy.position.set(x+s*(s===1?.119:.36),y-.043,z+(s===1?.485:.31));
    const line=new T.Mesh(new T.CylinderGeometry(.007,.007,drop,8),rope);
    line.position.y=-drop/2;
    const ball=new T.Mesh(new T.SphereGeometry(.085,24,16),wool);
    ball.position.y=-drop;
    toy.add(line,ball);
    tower.add(toy);
    toys.push(toy);
  }

  pad(0,.064,0,1.81,.128,1.39);
  for(const x of [-.665,.665])for(const z of [-.475,.475])post(x,z,.125,1.22);
  fabric((u,v)=>[(u-.5)*1.33,.984-.36*Math.sin(Math.PI*u)+.055*Math.cos(2*Math.PI*v),(v-.5)*.91]);
  pad(0,1.27,0,1.86,.114,1.46);
  den(.453,1.32,.012,.843,.72,.94);
  post(-.665,.44,1.32,2.5);
  post(-.665,-.437,1.32,2.5);
  post(.69,-.29,2.07,3.56);
  pad(-.726,1.946,.44,.185,.069,.16);
  basket(-1.217,1.946,.44,.464);
  pad(.774,2.698,-.29,.188,.067,.16);
  basket(1.278,2.698,-.29,.45);
  den(-.346,2.495,0,1.108,.755,1.139);
  post(-.426,0,3.29,4.398);
  perch(-.426,4.438,0,-1);
  perch(.69,3.596,.03,1);
  pad(.69,3.52,-.13,.32,.08,.51);
  // Staggered steps along the front of the two dens.
  post(-.64,1.28,0,.586);
  pad(-.64,.041,1.28,.56,.082,.59);
  pad(-.64,.613,1.28,.748,.092,.655);
  pad(-.147,1.27,.814,.82,.114,.67);
  pad(.436,2.04,.651,.825,.085,.654);
  // Shallow intermediate shelves keep each lip within reach of a kitten.
  pad(-.22,2.641,.887,.706,.08,.748);
  pad(-.39,2.547,.649,.114,.113,.336);
  pad(.157,3.987,.532,.65,.08,.61);
  pad(-.163,3.89,.015,.624,.113,.145);
  pad(.049,3.89,.244,.135,.113,.58);
  for(const [mat,geos] of parts)tower.add(new T.Mesh(mergeGeometries(geos),mat));
  const local=(x,y,z)=>new T.Vector3(x,y,z).applyEuler(tower.rotation).add(tower.position);
  const steps=[local(-.76,0,2.06),local(-.64,.659,1.28),local(-.147,1.327,.865),
    local(.436,2.083,.706),local(-.22,2.681,.978),local(-.064,3.293,.327),
    local(.69,3.644,.03),local(.157,4.027,.532),local(-.426,4.486,0)];
  let angle=0,velocity=0;
  function swing(dt,hit,t){
    if(hit)velocity=2.38;
    velocity+=(-8.25*angle-1.48*velocity)*dt;
    angle+=velocity*dt;
    toys[0].rotation.z=.087*Math.sin(t*2.32);
    toys[1].rotation.z=.045*Math.sin(t*2.32+2)+angle;
  }
  return {steps,swing,yaw:tower.rotation.y,center:tower.position};
}

