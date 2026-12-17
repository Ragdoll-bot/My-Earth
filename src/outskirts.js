import { summitSite, valleySite } from './mountain.js';
import { mutedBuilding } from './town-palette.js';
import * as THREE from "three";
import { townGreen } from "./town-palette.js";

export function createOutskirts(ground) {
  let seed=87261;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=4096;
  const ctx=canvas.getContext("2d");
  // The ground plane is rotated +90 degrees about X.
  ctx.translate(2048,2048);
  ctx.scale(4096/600,-4096/600);
  function rect(color,x,z,w,d){
    ctx.fillStyle=color;
    ctx.fillRect(x-w/2,z-d/2,w,d);
  }
  rect("#929b95",0,0,600,600);
  rect("#bfc4ba",18,0,158,152);
  for(let i=0;i<45000;i++){
    rect(random()<.5?"#ffffff0c":"#3346380b",random()*600-300,random()*600-300,1+random()*5,1+random()*4);
  }
  const buildings=[];
  const palette=["#b8bfbe","#708c9b","#b4b0a8","#8799a0","#dad8ce","#95a8ac"];
  for(let i=-15;i<=15;i++)for(let j=-15;j<=15;j++){
    const x=i*20,z=j*20;
    if(Math.hypot((x-summitSite.x)/58,(z-summitSite.z)/62)<1)continue;
    if(Math.hypot(x-valleySite.x,z-valleySite.z)<24)continue;
    const lineT=(z-valleySite.z)/(summitSite.z-valleySite.z);
    if(lineT>=0 && lineT<=1 && Math.abs(x-valleySite.x-lineT*(summitSite.x-valleySite.x))<17)continue;
    if(x>=-60 && x<=100 && z>=-80 && z<=80)continue;
    if(x>=-40 && x<=40 && z>=-120 && z<-80)continue;
    rect("#747f84",x,z,20,20);
    rect("#bec4bc",x,z,17.6,17.6);
    const garden=random()<.15 && z!==0 && x!==0;
    if(garden){
      rect(townGreen,x,z,16,16);
      rect("#dad4be",x,z,16,.8);
      rect("#dad4be",x,z,.8,16);
      for(let k=0;k<64;k++){
        ctx.beginPath();
        ctx.arc(x+random()*14-7,z+random()*14-7,.4+random()*.7,0,Math.PI*2);
        ctx.fillStyle=random()<.5?"#344f323d":"#f5ffbd29";
        ctx.fill();
      }
      rect("#68a5ad",x+3,z-3,4.7,3.8);
      continue;
    }
    for(const dx of [-4,4])for(const dz of [-4,4]){
      const px=x+(x===0?dx*1.5:dx),pz=z+(z===0?dz*1.75:dz);
      const w=3+random()*(x===0?2:4),d=3+random()*(z===0?1:4);
      const h=2+random()**2*(z>70?7:18);
      const tint=mutedBuilding(palette[Math.floor(random()*palette.length)]).getStyle();
      rect("#89928b",px+1,pz+.7,w,d);
      rect(tint,px,pz,w,d);
      if(Math.hypot(px,pz)>282)continue;
      buildings.push([px,pz,w,d,h,tint]);
    }
  }
  // Continue the boulevards past their endpoints.
  rect("#737e81",0,0,600,9);
  rect("#737e81",0,187,4.6,226);
  rect("#737e81",0,-210,4.6,180);
  for(const z of [-2.6,2.6])for(let x=-298;x<300;x+=5)
    rect("#c8ccc3",x,z,2,.2);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  ground.material.map=map;
  const office=new THREE.MeshStandardMaterial({roughness:.72});
  office.onBeforeCompile=shader=>{
    shader.vertexShader="varying vec3 blockPosition;\n"+shader.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\nblockPosition=(instanceMatrix*vec4(position,1.)).xyz;");
    shader.fragmentShader="varying vec3 blockPosition;\n"+shader.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      float sill = fract(blockPosition.y*.8);
      float pane = fract((blockPosition.x+blockPosition.z)*.87);
      float fade = 1.-smoothstep(.15,.75,fwidth(blockPosition.y));
      if(abs(normalize(vNormal).y)<.99 && sill>.26 && pane>.16)
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.147,.207,.245),.54*fade);
    `);
  };
  const blocks=new THREE.InstancedMesh(new THREE.BoxGeometry(),office,buildings.length);
  buildings.forEach(([x,z,w,d,h,tint],i)=>{
    blocks.setMatrixAt(i,new THREE.Matrix4().makeScale(w,h,d).setPosition(x,h/2,z));
    blocks.setColorAt(i,new THREE.Color(tint));
  });
  return blocks;
}

// Recover town coordinates from depth so the central district stays sharp at any zoom.
export function createEdgeBlur(renderer,scene,camera,world){
  const depth=new THREE.DepthTexture(1,1);
  const target=new THREE.WebGLRenderTarget(1,1,{
    depthTexture:depth, type:THREE.HalfFloatType, samples:2
  });
  const size=new THREE.Vector2();
  const pass=new THREE.Scene(), screen=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const inverse=new THREE.Matrix4();
  const material=new THREE.ShaderMaterial({
    uniforms:{summit:{value:new THREE.Vector2(summitSite.x,summitSite.z)},frame:{value:target.texture},depthMap:{value:depth},toTown:{value:inverse},size:{value:size}},
    depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 coord;
      uniform sampler2D frame,depthMap;
      uniform mat4 toTown;
      uniform vec2 size,summit;
      void main(){
        float z=texture2D(depthMap,coord).x;
        vec4 p=toTown*vec4(coord*2.-1.,z*2.-1.,1.);
        vec2 town=p.xz/p.w;
        float mountainDistance=length(town-summit);
        float distanceOut=min(length(town),mountainDistance+33.);
        float blur=z>=1.?0.:smoothstep(75.,205.,distanceOut);
        vec3 color=texture2D(frame,coord).rgb;
        if(blur>.002){
          vec2 radius=blur*clamp(size.y*.006,3.,10.)/size;
          for(int i=0;i<16;i++){
            float a=float(i)*2.39996;
            vec2 uv2=coord+radius*sqrt((float(i)+.5)/16.)*vec2(cos(a),sin(a));
            color+=texture2D(frame,uv2).rgb;
          }
          color/=17.;
        }
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  pass.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),material));
  return ()=>{
    renderer.getDrawingBufferSize(size);
    target.setSize(size.x,size.y);
    renderer.setRenderTarget(target);
    renderer.render(scene,camera);
    renderer.setRenderTarget(null);
    inverse.copy(world.matrixWorld).invert().multiply(camera.matrixWorld).multiply(camera.projectionMatrixInverse);
    renderer.render(pass,screen);
  };
}
