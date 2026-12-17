import * as T from "three";
import {createManor} from "./manor.js";
import {createMountain} from "./mountain.js";
import {createGarage} from "./garage.js";
import {createOutskirts} from "./outskirts.js";
import {createPromenade} from "./promenade.js";
import {parkBridge} from "./park-bridge.js";
import {townGreen} from "./town-palette.js";
import {addPark,addTraffic,moveTraffic,createPerson,personProfiles} from "./town-activities.js";
import {placePark} from "./skyline.js";

export function surroundings(city){
  const finish=color=>new T.MeshStandardMaterial({color});
  const ground=new T.Mesh(new T.PlaneGeometry(600,600),finish(0xe7ece7));
  ground.rotation.x=Math.PI/2;
  ground.material.side=T.DoubleSide;
  const outskirts=createOutskirts(ground);
  const manor=createManor(), mountain=createMountain(), parking=createGarage();
  const link=parkBridge(), cars=addTraffic(city);
  const garden=createPromenade(i=>createPerson(personProfiles[i%personProfiles.length],i));
  const {park,updatePark}=addPark(city,{
    parkGreen:finish(townGreen),parkWhite:finish(0xfffdf7),
    parkBlue:finish(0x21b9d5),parkYellow:finish(0xf2c66d)
  });
  city.add(ground,outskirts,manor,mountain.group,parking.garage,link.bridge,garden.garden);
  mountain.update(0);
  const cabinGlass=mountain.cabins[0].children[1].material;
  cabinGlass.emissive.set(0xffc47c);
  const illuminations=[];
  park.traverse(o=>{
    if(!o.isMesh||!o.material.isMeshStandardMaterial)return;
    const hoop=o.geometry.type==="TorusGeometry" && o.geometry.parameters.radius>1;
    const rail=o.geometry.type==="TubeGeometry" && o.geometry.parameters.tubularSegments===480;
    if(!hoop&&!rail)return;
    o.material=o.material.clone();
    o.material.emissive.set(rail?0x79cfff:0xffb690);
    illuminations.push(o.material);
  });
  const groundTint=ground.material.color.clone();
  function groundLight(){
    ground.material.color.copy(groundTint);
    if(nightLevel.value)ground.material.color.multiply(new T.Color(.075,.115,.21));
  }
  const nightLevel={value:0};
  const original=outskirts.material.onBeforeCompile;
  outskirts.material.onBeforeCompile=shader=>{
    original(shader);
    shader.uniforms.nightLevel=nightLevel;
    shader.fragmentShader="uniform float nightLevel;\n"+shader.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n    vec2 cell = floor(vec2((blockPosition.x+blockPosition.z)*.87,blockPosition.y*.8));\n    float seedLight=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);\n    if(abs(normalize(vNormal).y)<.99 && sill>.36 && sill<.88 && pane>.29 && pane<.84 && seedLight>.66)\n      totalEmissiveRadiance+=nightLevel*fade*(seedLight>.9?vec3(.35,.51,.78):vec3(.86,.49,.19));");
  };
  const panes=[];
  const glass=new T.Color("#354653");
  const test=new T.Color();
  const stone=[];
  manor.traverse(o=>{
    if(o.isMesh){
      if(o.instanceColor)for(let i=0;i<o.count;i++){
        o.getColorAt(i,test);
        if(Math.abs(test.r-glass.r)+Math.abs(test.g-glass.g)+Math.abs(test.b-glass.b)<.0001)panes.push([o,i]);
      }
      stone.push(o.material);
      o.material.emissive.set(0x674833);
    }
  });
  let last=0;
  return {
    liftTarget:mountain.cable(.415,1),
    sync(settings){
      groundTint.set(settings.ground || "#e7ece7");
      groundLight();
      outskirts.visible=settings.city!==false;
      park.visible=settings.park!==false;
      placePark(park,settings);
      link.fit(park);
      parking.gate.visible=!park.visible;
    },
    light(night){
      nightLevel.value=night?1:0;
      groundLight();
      illuminations.forEach(m=>m.emissiveIntensity=night?1.2:0);
      const amber=new T.Color(9,3.1,.65);
      for(const [o,i] of panes){
        o.setColorAt(i,night&&i%5!==0?amber:glass);
        o.instanceColor.needsUpdate=true;
      }
      cabinGlass.emissiveIntensity=night?1.5:0;
      stone.forEach(m=>m.emissiveIntensity=night?.16:0);
    },
    update(t){
      const dt=Math.min(.1,t-last);
      last=t;
      mountain.update(t/18%2);
      parking.update(t);
      if(park.visible)updatePark(t);
      garden.update(t);
      const phase=t%44;
      moveTraffic(cars,dt,phase<18?"go":"red",phase>=22&&phase<40?"go":"red");
    },
  };
}
