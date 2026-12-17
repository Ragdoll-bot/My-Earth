import {Reflector} from "three/examples/jsm/objects/Reflector.js";
﻿import * as T from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const bedOffset=-4.8;
export const vanityX=2.82;
export function bedroom(room){
  let shift=0;
  const mat=(color,roughness=.78,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
  const ivory=mat(0xfff9ee), silk=mat(0xfbfaff,.48), pearl=mat(0xefd8dc), panel=mat(0xefdeda);
  const gilt=mat(0xe2ba84,.32,.42);
  gilt.emissive.set(0x51371e);
  const shade=new T.MeshBasicMaterial({color:0xffecc9});
  const mirror=mat(0xdaedf8,.13,.3);
  const batches=new Map();
  function add(m,g,x=0,y=0,z=0,tilt=0){
    if(!batches.has(m))batches.set(m,[]);
    batches.get(m).push((g.index?g.toNonIndexed():g).rotateX(tilt).translate(x+shift,y,z));
  }
  function oval(m,x,y,z,w,h,d){
    add(m,new T.SphereGeometry(1,w>4?96:24,18).scale(w,h,d),x,y,z);
  }
  function pad(m,x,y,z,w,h,d,r=.08,tilt=0){
    add(m,new RoundedBoxGeometry(w,h,d,3,r),x,y,z,tilt);
  }
  function trim(m,r,points){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    add(m,new T.TubeGeometry(curve,Math.max(24,points.length*2),r,8));
  }
  function cloth(m,fn,n=96,k=48){
    const g=new T.PlaneGeometry(1,1,n,k);
    for(let j=0;j<=k;j++)for(let i=0;i<=n;i++)
      g.attributes.position.setXYZ(j*(n+1)+i,...fn(i/n,j/k));
    g.computeVertexNormals();
    add(m,g);
  }
  const pi=Math.PI, sin=Math.sin, cos=Math.cos;
  function crest(x,y,z,s){
    for(const sign of [-1,1]){
      const pts=[];
      for(let i=0;i<=40;i++){
        const a=i*.18,r=(.36-i*.007)*s;
        pts.push([x+sign*(.36*s-r*cos(a)),y+r*sin(a),z]);
      }
      trim(gilt,.037*s,pts);
    }
    for(let j=-2;j<=2;j++)add(gilt,new T.SphereGeometry(1,12,8).scale(.066*s,.24*s,.06*s)
      .translate(0,.23*s,0).rotateZ(j*.48),x,y,z);
  }
  // Continuous wall with inset panels and a gilded chair rail.
  pad(panel,0,3.9,-7.88,25,7.8,.24,.01);
  function jewel(x,y,z,r){
    oval(gilt,x,y,z,r*1.3,r*1.55,r*.52);
    oval(silk,x,y,z+r*.4,r,r*1.24,r*.58);
  }
  function garland(x,y,z,width,depth,n){
    for(let i=0;i<=n;i++){
      const t=i/n;
      const r=i===n/2?.058:.032;
      oval(silk,x+(t-.5)*width,y-depth*4*t*(1-t),z,r,r,r);
    }
  }
  for(const [x,w] of [[-10.36,1.72],[-5.8,2.55],[-1.53,1.42],[2.82,2.64],[7.22,1.48],[10.67,1.66]]){
    for(const side of [-1,1]){
      for(const [m,inset,r] of [[ivory,0,.105],[gilt,.14,.027]]){
        pad(m,x+(w-inset)*side,3.93,-7.68,r,5.5-2*inset,.13);
        pad(m,x,3.93+side*(2.75-inset),-7.68,2*(w-inset),r,.13);
      }
      pad(ivory,x+w*side,.64,-7.68,.08,.75,.13);
    }
    crest(x,6.29,-7.56,.83);
    jewel(x,6.27,-7.51,.09);
  }
  for(const y of [.22,1.06,6.93,7.16])pad(ivory,0,y,-7.65,25,.15,.19);
  for(const y of [.33,1.16,6.82])pad(gilt,0,y,-7.57,25,.032,.046);
  shift=bedOffset;
  oval(silk,-.25,.075,-.8,5.65,.09,4.23);
  oval(pearl,-.25,.055,-.8,5.74,.065,4.32);
  pad(ivory,-1,.55,-3.88,5.28,.6,5.74,.24);
  pad(silk,-1,1,-3.88,5.29,.59,5.73,.27);
  for(const z of [-6.81,-1.02]){
    const high=z<-5;
    const top=u=>(high?2.98:1.32)+(high?1.38:.72)*Math.exp(-u*u*7)+.16*cos(3*pi*u);
    cloth(pearl,(u,v)=>{
      const t=2*u-1;
      return [-1+t*2.7,.26+v*(top(t)-.26),z+.14*sin(pi*u)-.052*Math.pow(Math.abs(cos(u*5*pi)*cos(v*4*pi)),4)];
    });
    for(const [m,dy,r] of [[ivory,0,.135],[gilt,.105,.043],[ivory,-.16,.042]]){
      trim(m,r,Array.from({length:65},(_,i)=>{
        const t=i/32-1;
        return [-1+2.7*t,top(t)+dy,z+.14*cos(pi*t/2)+.04];
      }));
    }
    crest(-1,top(0)+.1,z+.21,high?1.43:.97);
    jewel(-1,top(0)+.09,z+.28,high?.17:.115);
    for(const side of [-1,1]){
      const x=-1+side*2.7;
      oval(gilt,x,top(1)+.04,z,.16,.19,.16);
      jewel(x,top(1)+.26,z,.092);
      crest(-1+side*1.77,top(.66)+.1,z+.16,.51);
      pad(gilt,x,top(1)/2,z+.124,.048,top(1),.035);
    }
    for(const s of [-1,1])pad(ivory,-1+s*2.7,top(1)/2,z,.2,top(1),.23);
    for(let i=-4;i<=4;i++)for(let j=0;j<3;j++){
      const y=(high?1.57:.52)+j*.41+(i%2===0?.2:0);
      if(y<top(i/5)-.26)oval(ivory,-1+i*.54,y,z+.17,.055,.055,.045);
    }
  }
  for(const s of [-1,1]){
    pad(silk,-1+s*1.18,1.84,-6.05,2.23,1.54,.61,.29,-.31);
    pad(ivory,-1+s*.9,1.62,-5.41,1.68,1.08,.55,.25,-.42);
  }
  cloth(silk,(u,v)=>{
    const t=u*2-1,drop=Math.max(0,Math.abs(t)-.77)/.23;
    return [-1+t*3.36,1.39-1.19*drop*drop+.072*sin(41*u+4*sin(v*5))+.044*cos(v*25+u*15),-5.15+4.03*v+.09*cos(12*u)];
  });
  for(const s of [-1,1]){
    pad(pearl,-1+s*.81,1.71,-4.96,1.24,.93,.47,.21,-.27);
    oval(gilt,-1+s*.81,1.7,-4.71,.067,.067,.04);
  }
  pad(pearl,-1,1.42,-4.87,5.38,.26,.72,.13);
  // Pleats converge at each tieback and spread again at the hem.
  function drape(x,z,s,top,width,sweep){
    cloth(silk,(u,v)=>{
      const pull=sin(pi*Math.min(v/.68,1)/2);
      const w=width*(1-.78*pull+.46*Math.max(0,(v-.68)/.32));
      return [x+s*(pull*sweep+(u-.5)*w),top*(1-v)+.05,z+.106*sin(14*pi*u)+.055*cos(28*pi*u)+.18*v];
    });
    oval(gilt,x+s*sweep,top*.32,z+.12,width*.138,.088,.235);
  }
  function swag(x,z,y,w){
    cloth(silk,(u,v)=>[x+w*(u-.5),y-.09*v-sin(pi*u)*(.28+.88*v+.055*sin(v*10*pi)),z+.1*cos(v*10*pi)*sin(pi*u)],64,64);
  }
  for(const s of [-1,1]){
    drape(-1+s*1.49,-5.16,s,5.98,2.28,1.38);

  }
  pad(ivory,-1,6.09,-6.36,5.39,.17,2.48);
  for(const side of [-1,1]){
    pad(gilt,-1+side*2.67,6.14,-6.38,.08,.14,2.54);
    pad(ivory,-1+side*2.27,5.61,-7.49,.13,.94,.39);
    trim(gilt,.055,[[-1+side*2.27,5.24,-7.43],[-1+side*2.27,5.76,-6.98],[-1+side*2.27,6,-6.41]]);
  }
  swag(-1,-4.95,5.99,2.98);
  for(const y of [5.97,6.22])pad(gilt,-1,y,-5.15,5.45,.09,.32);
  pad(ivory,-1,6.095,-5.17,5.39,.23,.29);
  for(let i=-3;i<=3;i++)crest(-1+i*.74,6.23,-4.98,i===0?1:.46);
  for(let i=-2;i<=2;i++){
    garland(-1+i*1.04,5.98,-4.89,1.04,.19,22);
    jewel(-1+i*1.04,5.72,-4.89,.055);
  }
  for(const side of [-1,1]){
    const x=-1+side*2.87;
    jewel(x,1.92,-4.86,.13);
    for(const offset of [-.09,.09]){
      trim(gilt,.021,[[x,1.92,-4.84],[x+offset,1.72,-4.81],[x+offset*1.35,1.46,-4.79]]);
      add(gilt,new T.CylinderGeometry(.037,.089,.24,12),x+offset*1.35,1.36,-4.79);
    }
  }
  crest(-1,6.4,-4.91,1.1);
  jewel(-1,6.44,-4.84,.12);
  function table(x,z,w,h){
    pad(ivory,x,h,z,w,.38,1.01);
    pad(gilt,x,h+.18,z,w+.05,.045,1.03);
    oval(gilt,x,h,z+.53,.095,.065,.065);
    for(const s of [-1,1])for(const t of [-1,1]){
      trim(ivory,.067,[0,.28,.7,1].map((v,i)=>[x+s*(w*.4+[.04,-.03,.09,0][i]),.06+v*(h-.16),z+t*.37]));
    }
  }
  for(const s of [-1,1]){
    const x=-1+s*4.01;
    table(x,-6.34,1.48,1.03);
    oval(gilt,x,1.53,-6.34,.16,.36,.16);
    add(shade,new T.CylinderGeometry(.31,.53,.61,16),x,2.11,-6.34);
    const lamp=new T.PointLight(0xffcf95,5,410,2);
    lamp.position.set(x+shift,2.04,-6.15);
    room.add(lamp);
  }
  // A central oval and two smaller wing mirrors above a bowed vanity.
  shift=0;
  table(vanityX,-5.2,4.66,1.33);
  pad(ivory,vanityX,1.575,-5.2,4.8,.1,1.15,.05);
  for(const side of [-1,1]){
    const x=vanityX+side*1.61;
    for(const y of [.77,1.1,1.43]){
      pad(ivory,x,y,-5.2,1.19,.32,.98,.055);
      pad(gilt,x,y,-4.695,1.12,.275,.04,.02);
      pad(pearl,x,y,-4.665,1.04,.207,.04,.02);
      oval(gilt,x,y,-4.61,.095,.058,.066);
    }
    crest(x,.56,-4.72,.53);
  }
  const mirrors=[];
  for(const side of [-1,0,1]){
    const x=vanityX+side*1.79, y=side?2.98:3.34;
    const w=side?.53:1.15,h=side?1.17:1.62;
    const z=side?-5.48:-5.58;
    const face=new T.CircleGeometry(1,72).scale(w,h,1).translate(x,y,0);
    mirrors.push(face.toNonIndexed());
    oval(mirror,x,y,z-.04,w,h,.055);
    for(const [r,m,size] of [[.012,gilt,.056],[.093,ivory,.054],[.155,gilt,.023]]){
      add(m,new T.TorusGeometry(w+r,size,10,80).scale(1,(h+r)/(w+r),1),x,y,z+.02);
    }
    for(let i=0;i<48;i++){
      const a=i*pi/24;
      oval(silk,x+(w+.1)*cos(a),y+(h+.1)*sin(a),z+.084,.033,.033,.031);
    }
    crest(x,y+h+.13,z+.13,side?.7:1.37);
    jewel(x,y+h+.15,z+.2,side?.081:.15);
    pad(gilt,x,1.76,z,.13,.33,.1);
  }
  const glass=new Reflector(mergeGeometries(mirrors),{textureWidth:768,textureHeight:768,color:0xf7ebdf,clipBias:.002});
  glass.position.z=-5.44;
  glass.visible=false;
  glass.name="VanityMirror";
  room.add(glass);
  for(const side of [-1,1]){
    const x=vanityX+side*1.225;
    pad(gilt,x,3.15,-5.438,.069,2.98,.073);
    for(let j=0;j<6;j++)oval(shade,x,2.24+j*.399,-5.34,.071,.071,.071);
  }
  for(const [x,h,m] of [[vanityX+.89,.37,pearl],[vanityX+1.25,.51,mirror],[vanityX+1.62,.29,ivory]]){
    oval(m,x,1.63+h/2,-4.94,.145,h/2,.12);
    add(gilt,new T.CylinderGeometry(.071,.071,.11,12),x,1.65+h,-4.94);
    jewel(x,1.77+h,-4.94,.065);
  }
  for(const [x,z,w] of [[vanityX,-3.83,1.46],[-1+bedOffset,.01,2.48]]){
    table(x,z,w,.63);
    pad(silk,x,.89,z,w+.06,.34,1.08,.17);
  }
  for(const [material,parts] of batches)room.add(new T.Mesh(mergeGeometries(parts),material));
}
