import * as T from "three";

const V=T.Vector3, pi=Math.PI, tau=2*pi;
const smooth=T.MathUtils.smoothstep;
const color=hex=>new T.Color(hex);
const milk=color(0xfffefd),seal=color(0xab9288),taupe=color(0xeadfd6);
const white=()=>milk.clone();

export function createRagdoll(room,tower){
  let seed=343;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();
    g.position.set(x,y,z);
    parent.add(g);
    return g;
  }
  const cat=group(room), torso=group(cat), head=group(torso,0,.975,.544);
  cat.name="Ragdoll kitten";
  const size=.47, stride=.445, legReduction=.19;
  cat.scale.setScalar(size);
  head.scale.setScalar(1.145);
  head.position.set(0,.996,.552);
  const sphere=new T.SphereGeometry(1,28,20);
  const coat=new T.MeshStandardMaterial({vertexColors:true,emissive:0x544f50,roughness:.94,side:T.DoubleSide});
  // Guard hairs use the outward coat normal on both sides of each tapered strand.
  const strandsMat=coat.clone();
  strandsMat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace("#include <normal_fragment_begin>",
      T.ShaderChunk.normal_fragment_begin.replace("normal *= faceDirection;",""));
  };
  const plush=new T.MeshStandardMaterial({color:milk,emissive:0x544f50,roughness:.95});
  const materials=new Map();
  function mesh(parent,g,m,x=0,y=0,z=0){
    if(!m.isMaterial){
      if(!materials.has(m))materials.set(m,new T.MeshStandardMaterial({color:m,roughness:.53}));
      m=materials.get(m);
    }
    const obj=new T.Mesh(g,m);
    obj.position.set(x,y,z);
    parent.add(obj);
    return obj;
  }
  function oval(parent,m,x,y,z,w,h,d){
    const obj=mesh(parent,sphere,m,x,y,z);
    obj.scale.set(w,h,d);
    return obj;
  }
  function stroke(parent,m,r,points){
    return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),16,r,6),m);
  }
  // The base coat and tapered guard hairs share the same markings.
  function fur(parent,center,radii,paint,count,length){
    const [w,h,d]=radii;
    const g=new T.SphereGeometry(1,72,48),p=g.attributes.position,base=[];
    for(let i=0;i<p.count;i++)base.push(...paint(p.getX(i),p.getY(i),p.getZ(i)).toArray());
    g.setAttribute("color",new T.Float32BufferAttribute(base,3));
    mesh(parent,g.scale(w,h,d),coat,...center);
    const pos=[],norm=[],tints=[];
    for(let i=0;i<count;i++){
      const y=rand()*2-1,a=tau*rand(),r=Math.sqrt(1-y*y),x=r*Math.cos(a),z=r*Math.sin(a);
      if(parent===head && z>0 && Math.hypot((Math.abs(x*w)-.108)/.058,(y*h-.021)/.049)<1.08)continue;
      const n=new V(x/w,y/h,z/d).normalize();
      const root=new V(x*w,y*h,z*d).addScaledVector(n,-.002);
      const len=length*(.32+rand()*.8)*(parent===head?1-.85*smooth(z,.25,.87):1);
      const spread=new V(rand()-.5,rand()-.5,rand()-.5).cross(n).normalize().multiplyScalar(.001+rand()*.002);
      const tip=root.clone().addScaledVector(n,len*.66);
      tip.y-=len*(.32+rand()*.45);
      tip.x+=len*(x*.24+rand()*.19-.095);
      tip.z+=len*(rand()*.27-.24);
      const c=paint(x,y,z).multiplyScalar(.85+rand()*.32);
      pos.push(...root.clone().sub(spread).toArray(),...root.add(spread).toArray(),...tip.toArray());
      for(let j=0;j<3;j++){
        norm.push(...n.toArray());
        tints.push(...c.toArray());
      }
    }
    const strands=new T.BufferGeometry();
    for(const [name,data] of [["position",pos],["normal",norm],["color",tints]])
      strands.setAttribute(name,new T.Float32BufferAttribute(data,3));
    mesh(parent,strands,strandsMat,...center);
  }
  const saddle=(x,y,z)=>white().lerp(taupe,smooth(y,.12,.95)*(.39-.18*z));
  fur(torso,[0,.64,-.04],[.29,.302,.604],saddle,12000,.111);
  fur(torso,[0,.72,.37],[.314,.346,.289],white,9500,.127);
  fur(torso,[0,.64,-.41],[.29,.32,.31],saddle,5500,.1);
  const mask=(x,y,z)=>{
    const edge=.23-.25*y+.49*Math.max(0,-y)+.017*Math.sin(y*19);
    const patch=smooth(Math.abs(x)-edge,-.045,.085)*smooth(y,-.29,.12);
    const dark=Math.exp(-((Math.abs(x)-.43)**2+(y-.21)**2)*6);
    return white().lerp(color(0xd1c5c1).lerp(color(0x70676a),.13+.71*dark),T.MathUtils.lerp(.6,patch,smooth(z,-.3,.25)));
  };
  fur(head,[0,0,0],[.296,.251,.246],mask,14500,.062);
  // The iris follows the curvature of the face, with a shallow corneal highlight.
  const iris=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide});
  function insetEye(side){
    const eye=group(head,side*.108,.021,0);
    const shape=new T.PlaneGeometry(1,1,72,54);
    const p=shape.attributes.position;
    const hues=[];
    for(let i=0;i<p.count;i++){
      const u=p.getX(i)*2,v=p.getY(i)*2;
      const t=v*Math.pow(Math.max(0,1-u*u),.68);
      const x=u*.054,y=t*.043+side*u*.006;
      const face=.246*Math.sqrt(1-((side*.108+x)/.296)**2-((.021+y)/.251)**2);
      const r=Math.hypot(u,t);
      p.setXYZ(i,x,y,face+.004+.006*Math.max(0,1-r*r));
      const edge=Math.max(Math.abs(v),Math.abs(u)**3);
      const blue=color(0x777999).lerp(color(0x30344c),smooth(t,-.92,.46));
      const pupil=color(0x090a16).lerp(color(0x24273e),smooth(t,0,.74));
      const c=blue.lerp(pupil,1-smooth(Math.hypot(u,t-.04),.695,.765));
      c.lerp(color(0x211b24),smooth(edge,.78,.96));
      const gleam=(cx,cy,w,h)=>Math.exp(-(((u-cx)/w)**2+((t-cy)/h)**2));
      c.lerp(color(0x84baf5),.49*gleam(-.26,.47,.255,.119));
      c.lerp(color(0xf2faff),gleam(-.26,.41,.14,.125));
      c.lerp(color(0xe4f5ff),gleam(.049,.37,.062,.062));
      c.lerp(color(0xa2bede),.52*gleam(.17,-.68,.34,.053));
      hues.push(...c.toArray());
    }
    shape.setAttribute("color",new T.Float32BufferAttribute(hues,3));
    mesh(eye,shape,iris);
    for(const lid of [1,-1]){
      const line=[];
      for(let j=0;j<=24;j++){
        const u=Math.cos(pi*j/24),x=.054*u;
        const y=lid*.043*Math.pow(1-u*u,.68)+side*u*.006;
        const z=.246*Math.sqrt(1-((side*.108+x)/.296)**2-((.021+y)/.251)**2);
        line.push([x,y,z+.004]);
      }
      stroke(eye,lid===1?0x302a30:0x766266,lid===1?.0037:.0021,line);
    }
    return eye;
  }
  const eyes=[],ears=[];
  for(const side of [-1,1]){
    const ear=group(head,side*.181,.14,-.042);
    ears.push(ear);
    ear.rotation.z=-side*.34;
    const shell=new T.ConeGeometry(.132,.294,30,12).scale(1,1,.59);
    const coords=shell.attributes.position,tones=[];
    for(let i=0;i<coords.count;i++){
      const y=coords.getY(i)/.294+.5;
      coords.setX(i,coords.getX(i)*(1+.4*y));
      tones.push(...taupe.clone().lerp(color(0x6b6263),smooth(y,.08,.9)).toArray());
    }
    shell.computeVertexNormals();
    shell.setAttribute("color",new T.Float32BufferAttribute(tones,3));
    mesh(ear,shell,coat,0,.096,0);
    mesh(ear,new T.ConeGeometry(.087,.211,20).scale(1,1,.4),0xd8aaa6,0,.09,.051).rotation.x=-.23;
    for(let i=0;i<9;i++){
      const x=(i-4)*.015;
      stroke(ear,0xead6c9,.0025,[[x,0,.074],[x*.78,.059,.082],[x*.65,.083+rand()*.056,.06]]);
    }
    eyes.push(insetEye(side));
    fur(head,[side*.049,-.074,.224],[.079,.059,.056],white,1200,.019);
    for(let i=0;i<6;i++){
      const y=-.069-i*.008;
      stroke(head,0xfff9f1,.0011,[[side*.081,y,.274],[side*.186,y+.021,.315],[side*(.335+rand()*.079),y+.092-i*.031,.24+rand()*.105]]);
    }
    stroke(head,0x926b69,.0028,[[0,-.099,.27],[side*.024,-.115,.267],[side*.055,-.108,.26]]);
  }
  oval(head,plush,0,-.119,.209,.083,.046,.05);
  mesh(head,new T.ConeGeometry(.038,.041,3).rotateX(.1),0xe89e9e,0,-.056,.292).rotation.z=pi;
  oval(head,0xf1aeae,0,-.042,.29,.038,.013,.018);
  stroke(head,0xab7070,.0026,[[0,-.07,.287],[0,-.083,.284],[0,-.1,.272]]);

  const legs=[];
  for(const fore of [false,true])for(const s of [-1,1]){
    const z=fore?.35:-.382;
    const thigh=oval(cat,plush,0,0,0,1,1,1),shin=oval(cat,plush,0,0,0,1,1,1);
    const foot=group(cat);
    foot.scale.set(1.09,1,1.04);
    oval(foot,plush,0,.067,.023,.087,.067,.122);
    for(let i=-1;i<=1;i++)oval(foot,plush,i*.043,.045,.103,.04,.042,.055);
    legs.push({fore,s,z,thigh,shin,foot,offset:(s>0?.5:0)+(fore?.24:0)});
  }
  // Bend the entire plume, including its guard hairs, along one continuous arc.
  const tail=group(torso,0,.64,-.56);
  tail.scale.set(.94,.79,.82);
  fur(tail,[0,0,0],[.119,.117,.557],(x,y,z)=>taupe.clone().lerp(seal,smooth(z,-1,.76)),7800,.082);
  for(const part of tail.children){
    const p=part.geometry.attributes.position,n=part.geometry.attributes.normal;
    for(let i=0;i<p.count;i++){
      const t=p.getZ(i)/1.114+.5,a=t*2.24;
      const x=p.getX(i),y=p.getY(i),ny=n.getY(i),nz=n.getZ(i);
      p.setXYZ(i,-x,.55*(1-Math.cos(a))+y*Math.cos(a),-.55*Math.sin(a)+y*Math.sin(a));
      n.setXYZ(i,-n.getX(i),ny*Math.cos(a)+nz*Math.sin(a),ny*Math.sin(a)-nz*Math.cos(a));
    }
  }
  const shadowMap=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++)shadowMap.set([52,29,37,Math.round(132*Math.max(0,1-Math.hypot(i%64-32,Math.floor(i/64)-32)/32)**1.5)],i*4);
  const map=new T.DataTexture(shadowMap,64,64);
  map.needsUpdate=true;
  const shadow=mesh(cat,new T.PlaneGeometry(1.25,2.55),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,.013,0);
  shadow.rotation.x=-pi/2;
  const steps=tower.steps;
  const path=new T.CatmullRomCurve3([steps[0],...[[3.84,-2.36],[1.37,-1.46],[0,3.1],
    [-1.83,4.95],[-1.3,7.22],[1.6,7.46],[2.43,5.2],[2.06,1.65],[1.3,-2.61],
    [2.15,-3.83],[4.32,-3.55]].map(([x,z])=>new V(x,0,z)),steps[0]]);
  path.arcLengthDivisions=900;
  const distance=path.getLength();
  const floorAt=(x,z)=>{
    const depth=1-((x+5.05)/5.65)**2-((z+2.8)/4.23)**2;
    return (.075+.09*Math.sqrt(Math.max(0,depth)))*smooth(depth,-.08,.06);
  };
  const up=new V(0,1,0);
  function segment(o,a,b,r){
    const v=b.clone().sub(a);
    o.position.lerpVectors(a,b,.5);
    o.scale.set(r,v.length()*.58+r*.32,r*1.08);
    o.quaternion.setFromUnitVectors(up,v.normalize());
  }
  const top=steps.length-1;
  const route=Array.from({length:2*top+1},(_,i)=>top-Math.abs(i-top));
  // Keep paws in ledge coordinates: planted feet stay put as the body moves.
  function climb(low,high,f){
    const run=Math.hypot(high.x-low.x,high.z-low.z);
    const rise=high.y-low.y;
    const lip=run-.29;
    const reach=smooth(f,.09,.35);
    const pull=.36*smooth(f,.4,.53)+.64*smooth(f,.59,.83);
    const push=smooth(f,.57,.89);
    const finish=smooth(f,.79,1);
    const effort=reach*(1-push);
    const wiggle=Math.sin(f*tau*4)*effort;
    const pitch=Math.min(1.09,1.58*rise)*reach*(1-.42*pull-.58*push);
    const advance=(lip-.195)*reach+.255*pull+(run-lip-.06)*finish;
    const progress=.36*reach+.38*pull+.26*push;
    const height=rise*progress-.022*Math.sin(pi*smooth(f,0,.12))
      -.024*Math.sin(pi*smooth(f,.51,.6))+.009*wiggle;
    cat.position.lerpVectors(low,high,advance/run);
    cat.position.y=low.y+height;
    return {pitch,wiggle,effort,foot(l){
      const lag=l.s>0?.046:0;
      const start=l.z*size,end=run+start;
      let z,y;
      if(l.fore){
        const hook=smooth(f,.087+lag,.313+lag);
        const step=smooth(f,.81+lag,.946+lag);
        const grip=lip+.064;
        z=start+(grip-start)*smooth(f,.17+lag,.35+lag)+(end-grip)*step;
        y=rise*hook+.04*Math.sin(pi*hook)+.051*Math.sin(pi*step);
      }else{
        const tuck=smooth(f,.012+lag,.133+lag);
        const brace=Math.min(lip-.21,run*.42);
        const kick=smooth(f,.535+lag,.82+lag);
        const land=smooth(f,.71+lag,.912+lag);
        z=start+(brace-start)*tuck+(lip-.087-brace)*kick+(end-lip+.087)*land;
        y=.045*Math.sin(pi*tuck)+rise*kick+.073*Math.sin(pi*kick)
          +.041*Math.abs(Math.sin(2*pi*kick));
      }
      return [(y-height)/size,(z-advance)/size];
    }};
  }
  const bearing=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
  const turn=(from,to,t)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*smooth(t,0,1);
  let time=0,travel=distance*.22,phase=0,stage=-1,elapsed=0,facing=0;
  function play(){
    stage=0;
    elapsed=0;
    facing=bearing(steps[0],steps[1]);
    cat.position.copy(steps[0]);
    cat.rotation.y=facing;
    cat.userData.onTower=true;
  }
  function update(delta){
    time+=delta;
    let walking=0,climbing=null,crouch=0,swat=0,hit=false,playing=false;
    if(stage<0){
      walking=smooth(Math.abs(Math.cos(.29*time)),.09,.42);
      const speed=.49*walking*(1+.064*Math.sin(time*3.1));
      travel+=speed*delta;
      phase+=speed*delta/(size*stride);
      const u=Math.min(1,travel/distance);
      path.getPointAt(u,cat.position);
      const tangent=path.getTangentAt(u);
      cat.rotation.y=Math.atan2(tangent.x,tangent.z);
      cat.position.y=floorAt(cat.position.x,cat.position.z);
      if(u===1){
        const yaw=cat.rotation.y;
        play();
        facing=yaw;
      }
    }else{
      const before=elapsed;
      elapsed+=delta;
      const index=route[stage],last=stage===route.length-1;
      const a=steps[index],b=last?path.getPointAt(.01):steps[route[stage+1]];
      const ascending=b.y>a.y;
      const yaw=ascending||last?bearing(a,b):bearing(b,a);
      playing=stage===3;
      const wait=playing?4.9:index===top?3.6:.79;
      const duration=(ascending?1.42:1.07)+Math.abs(b.y-a.y)*.69;
      const t=smooth(elapsed,wait-.21,wait);
      const hold=playing?tower.yaw+2.31:index===top?tower.yaw+.15:yaw;
      cat.rotation.y=turn(turn(facing,hold,elapsed/.42),yaw,(elapsed-wait+.49)/.46);
      cat.position.copy(a);
      if(playing){
        for(const tap of [1.06,2.57,3.86]){
          swat+=Math.exp(-(((elapsed-tap)/.193)**2));
          if(before<tap&&elapsed>=tap)hit=true;
        }
      }
      crouch=.088*Math.sin(pi*t)+.056*Math.sin(pi*Math.min(1,elapsed/.23));
      if(elapsed>=wait){
        if(last){
          travel=0;
          stage=-1;
          cat.userData.onTower=false;
        }else{
          const f=Math.min(1,(elapsed-wait)/duration);
          climbing=ascending?climb(a,b,f):climb(b,a,1-f);
          if(f===1){
            elapsed=0;
            facing=yaw;
            stage++;
          }
        }
      }
    }
    tower.swing(delta,hit,time);
    const dir=new V(Math.sin(cat.rotation.y),0,Math.cos(cat.rotation.y));
    // Transfer weight over the planted paw before the opposite forepaw swings.
    const beat=phase*tau;
    const sway=Math.sin(beat-1.95)*walking;
    const bob=.021*Math.cos(beat*2-.74)*walking-legReduction-crouch;
    const {pitch=0,wiggle=0,effort=0}=climbing||{};
    // Pitch about the spine, not the floor under the cat.
    torso.rotation.x=-pitch;
    torso.position.set(.033*sway+.038*wiggle,bob+.005*Math.sin(time*3.4)+.64*(1-Math.cos(pitch)),.64*Math.sin(pitch));
    torso.rotation.z=-.038*sway-.067*wiggle;
    head.rotation.z=.048*sway;
    head.rotation.y=.11*Math.sin(time*1.8)+(playing?.08:.44)*(1-walking)*Math.sin(time*2);
    head.rotation.x=.72*pitch+.069*wiggle-.042+.033*Math.sin(beat*2-.6)*walking+.083*Math.sin(time*1.7);

    ears[0].rotation.x=.19*Math.sin(time*17)*Math.max(0,Math.cos(time*1.6))**20;
    for(const eye of eyes)eye.scale.y=1-.97*Math.max(0,Math.cos(time*1.61+.64))**190;
    for(const l of legs){
      const p=(phase+l.offset)%1,stance=.638;
      const swing=Math.max(0,(p-stance)/(1-stance));
      const dz=(stance*.5-p+smooth(swing,0,1))*stride*walking;
      const lift=Math.sin(pi*swing)**2*walking;
      const x=l.s*((l.fore?.15:.165)+.015*lift);
      const reach=l.fore&&l.s===-1?swat:0;
      let z=l.z+dz+.49*reach;
      const floor=stage>=0?cat.position.y:floorAt(cat.position.x+size*(x*dir.z+z*dir.x),cat.position.z+size*(-x*dir.x+z*dir.z));
      let y=(floor-cat.position.y)/size+(l.fore?.091:.066)*lift+.475*reach;
      if(climbing)[y,z]=climbing.foot(l);
      l.foot.position.set(x,y,z);
      l.foot.rotation.x=-.18*lift;
      const hip=new V(x,.63,l.z).applyQuaternion(torso.quaternion).add(torso.position);
      const ankle=new V(x,y+.102,z);
      const knee=hip.clone().lerp(ankle,.48);
      knee.z+=(l.fore?-.067:.093)+dz*.19;
      segment(l.thigh,hip,knee,l.fore?.104:.139);
      segment(l.shin,knee,ankle,.083);
    }
    tail.rotation.y=.31*Math.sin(time*1.35);
    tail.rotation.z=.29*Math.sin(time*1.35-1);
    tail.rotation.x=.92*pitch+.14*Math.cos(time*1.15);
    shadow.visible=!climbing;
    shadow.position.y=.009;
  }
  update(0);
  return {cat,update,play};
}


