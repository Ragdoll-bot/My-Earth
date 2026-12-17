import {Vector3} from "three";
﻿import {vanityX} from "./bedroom.js";
﻿export function windowViews(camera,controls,canvas,mirror,liftTarget,ragdoll,tower){
  const {cat}=ragdoll;
  const menu=document.createElement("nav");
  menu.className="suite-views";
  menu.setAttribute("aria-label","眺めを選ぶ");
  const home=camera.position.clone(), focus=controls.target.clone();
  const views={room:"お部屋",vanity:"ドレッサー"};
  views.cat="ねこ";
  views.tower="タワー";
  let start=null,following=false,azimuth=.32,elevation=.21;
  const aim=new Vector3(),eye=new Vector3();
  function followCat(){
    if(!following)return;
    aim.set(0,.59,.29);
    eye.set(2.88*Math.sin(azimuth)*Math.cos(elevation),.59+2.88*Math.sin(elevation),.29+2.88*Math.cos(azimuth)*Math.cos(elevation));
    if(cat.userData.onTower){
      const focus=cat.localToWorld(aim.set(0,.6,0));
      camera.position.copy(focus).add(eye.set(155*Math.sin(azimuth-.55),155*Math.sin(elevation),155*Math.cos(azimuth-.55)));
      camera.lookAt(focus);
      return;
    }
    camera.position.copy(cat.localToWorld(eye));
    camera.lookAt(cat.localToWorld(aim));
  }
  function select(name){
    following=name==="cat";
    mirror.visible=name==="vanity";
    controls.enabled=name==="room";
    camera.near=4;
    if(controls.enabled){
      camera.position.copy(home);
      controls.target.copy(focus);
      camera.fov=72;
      controls.update();
    }else if(following){
      camera.fov=48;
      followCat();
    }else if(name==="tower"){
      ragdoll.play();
      camera.position.set(830,354,-91);
      camera.rotation.order="YXZ";
      camera.lookAt(tower.center.x*100,191,tower.center.z*100);
      camera.fov=83;
    }else if(name==="ropeway"){
      camera.position.set(1238,342,0);
      camera.rotation.order="YXZ";
      camera.lookAt(liftTarget);
      camera.fov=43;
    }else if(name==="dining"){
      camera.position.set(-155,375,-215);
      camera.rotation.order="YXZ";
      camera.lookAt(-625,134,543);
      camera.fov=59;
    }else if(name==="vanity"){

      camera.position.set(vanityX*100-130,305,-329);
      camera.rotation.order="YXZ";
      camera.lookAt(vanityX*100-7,255,-722);
      camera.fov=Math.max(78,Math.min(114,2*Math.atan(.72/camera.aspect)*180/Math.PI));
    }
    camera.updateProjectionMatrix();
    for(const button of menu.children)button.setAttribute("aria-pressed",button.dataset.view===name);
  }
  for(const [key,title] of Object.entries(views)){
    const button=document.createElement("button");
    button.textContent=title;
    button.dataset.view=key;
    button.onclick=()=>select(key);
    menu.append(button);
  }
  document.body.append(menu);
  canvas.addEventListener("pointerdown",e=>{
    if(controls.enabled)return;
    canvas.setPointerCapture(e.pointerId);
    start=[e.clientX,e.clientY,following?elevation:camera.rotation.x,following?azimuth:camera.rotation.y];
  });
  canvas.addEventListener("pointermove",e=>{
    if(!start||controls.enabled)return;
    const step=camera.fov*Math.PI/180/canvas.clientHeight;
    if(following){
      azimuth=start[3]-(e.clientX-start[0])*step;
      elevation=Math.min(1.36,Math.max(.02,start[2]+(e.clientY-start[1])*step));
      return;
    }
    camera.rotation.set(Math.max(-1.54,Math.min(1.54,start[2]+(e.clientY-start[1])*step)),start[3]+(e.clientX-start[0])*step,0,"YXZ");
  });
  canvas.addEventListener("lostpointercapture",()=>start=null);
  canvas.addEventListener("wheel",e=>{
    if(controls.enabled)return;
    camera.fov=Math.min(85,Math.max(10,camera.fov*Math.exp(e.deltaY*.001)));
    camera.updateProjectionMatrix();
  });
  const view=new URLSearchParams(location.search).get("view");
  select(["dining","ropeway","cat","tower"].includes(view)?view:"room");
  return followCat;
}











