import * as THREE from "three";

export function createMall() {
  const mall = new THREE.Group();
  mall.position.set(-21.6,0,26.8);
  mall.scale.setScalar(1.36);
  const solid = (color,metalness=.2)=>new THREE.MeshStandardMaterial({color,roughness:.28,metalness});
  const light = color=>new THREE.MeshBasicMaterial({color});
  const pearl=solid("#eee9de"), gold=solid("#ab906b",.52), ink=solid("#303738");
  const champagne=light("#ffefd8"), softWhite=light("#e2d5bc");
  const glass=new THREE.MeshPhysicalMaterial({color:"#596e72",clearcoat:1,roughness:.15,metalness:.35});
  const boxes=new Map();
  function box(mat,x,y,z,w,h,d,angle=0){
    if(!boxes.has(mat)) boxes.set(mat,[]);
    const m=new THREE.Matrix4().makeRotationZ(angle);
    m.scale(new THREE.Vector3(w,h,d)).setPosition(x,y,z);
    boxes.get(mat).push(m);
  }
  function texture(w,h,paint){
    const canvas=document.createElement("canvas");
    canvas.width=w; canvas.height=h;
    paint(canvas.getContext("2d"),w,h);
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    return new THREE.MeshBasicMaterial({map});
  }
  function panel(mat,x,y,z,w,h,side){
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
    mesh.rotation.y=side===1?0:Math.PI;
    mesh.position.set(x,y,z*side);
    mall.add(mesh);
  }
  const logo=texture(1024,256,(c,w,h)=>{
    c.fillStyle="#293335";c.fillRect(0,0,w,h);
    c.textAlign="center";c.fillStyle="#fff7dd";
    c.shadowBlur=5;c.shadowColor="#b7a384";
    c.font="105px Georgia,serif";c.fillText("É C L A T",512,129);
    c.font="36px sans-serif";c.fillText("S H O P P I N G   M A L L",512,203);
  });
  const shops=texture(2048,1024,(c,w,h)=>{
    const names=["BOUTIQUE","CAFÉ","BIJOU","FLEUR","MAISON","STUDIO","BEAUTY","GALLERY"];
    for(let row=0;row<5;row++)for(let col=0;col<4;col++){
      const x=col*512,y=row*205;
      const g=c.createLinearGradient(x,y,x,y+205);
      g.addColorStop(0,"#303939");
      g.addColorStop(.55,["#788682","#b9a98f","#958c7e","#75888b"][(col+row*3)%4]);
      g.addColorStop(1,"#374041");
      c.fillStyle=g;c.fillRect(x,y,512,205);
      for(let j=0;j<6;j++){
        c.fillStyle="#fff2bf";c.fillRect(x+35+j*82,y+57,34,5);
        c.fillStyle="#27313288";c.fillRect(x+22+j*82,y+110,58,78);
        c.fillStyle="#e6dcc7";c.fillRect(x+25+j*82,y+120,50,3);
      }
      c.fillStyle="#273132";c.fillRect(x,y,512,46);
      c.textAlign="center";c.font="bold 28px sans-serif";c.fillStyle="#fff3d3";
      c.fillText(names[(row*3+col)%8],x+256,y+34);
    }
    c.fillStyle="#fff2f422";
    for(let x=-600;x<w;x+=590){
      c.beginPath();c.moveTo(x,0);c.lineTo(x+150,0);c.lineTo(x+640,h);c.lineTo(x+490,h);c.fill();
    }
  });
  box(ink,0,4.65,0,26.4,9.3,7.8);
  box(glass,0,5.42,0,7.8,10.84,8.9);
  box(pearl,0,.045,0,26.7,.09,12.1);
  for(const s of [-1,1]){
    for(const side of [-1,1]){
      panel(shops,s*8.48,4.65,3.93,8.96,9.1,side);
      for(let k=0;k<=4;k++)
        box(gold,s*(4+2.24*k),4.65,side*3.99,.085,9.25,.14);
      for(let k=0;k<5;k++){
        const y=.14+1.82*k;
        box(pearl,s*8.5,y,side*4,9.26,.14,.47);
        box(k%2?softWhite:champagne,s*8.5,y+.08,side*4.25,9.26,.058,.05);
      }
      box(gold,s*3.88,5.42,side*4.5,.18,10.84,.19);
      box(champagne,s*3.73,5.42,side*4.55,.055,10.84,.07);
      box(ink,s*.98,1.4,side*4.52,1.91,2.66,.1);
      box(gold,s*.13,1.37,side*4.64,.045,.74,.05);
    }
    for(let k=0;k<6;k++){
      box(pearl,s*13.2,.2+k*1.81,0,.36,.16,8.16);
      box(champagne,s*13.4,.25+k*1.81,0,.06,.06,8.17);
    }
    for(let i=-3;i<=3;i++)
      box(gold,s*13.24,4.68,i*1.15,.12,9.1,.08);
  }
  const facets=["#839493","#687e81","#b5b6a9","#526669","#d0c3ac"].map(light);
  const gem=new THREE.OctahedronGeometry(1);
  for(const side of [-1,1]){
    for(let i=-3;i<=3;i++) for(let j=0;j<4;j++){
      const y=3.66+j*1.87+(Math.abs(i)%2)*.93;
      if(y>10.2 || (Math.abs(i)<=2 && y>5 && y<8.4))continue;
      const jewel=new THREE.Mesh(gem,facets[(i+5+j*3)%5]);
      jewel.scale.set(.61,.88,.34);
      jewel.position.set(i*1.02,y,side*4.49);
      mall.add(jewel);
    }
    box(ink,0,6.68,side*4.85,7.24,2.03,.2);
    panel(logo,0,6.68,4.965,7.16,1.85,side);
    for(const dy of [-1,1])box(champagne,0,6.68+dy,side*4.98,7.29,.054,.08);
    box(gold,0,2.85,side*5.15,7.22,.23,1.62);
    box(champagne,0,2.84,side*5.98,7.24,.11,.055);
    for(let k=-3;k<=3;k++)box(champagne,k,2.72,side*5.14,.06,.04,1.56);
  }
  box(pearl,0,9.36,0,26.75,.22,8.23);
  box(gold,0,10.8,0,8.05,.18,9.12);
  box(champagne,0,10.94,0,8.09,.1,9.16);
  for(const [mat,matrices] of boxes){
    const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(),mat,matrices.length);
    matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));
    mesh.castShadow=mesh.receiveShadow=true;
    mall.add(mesh);
  }
  const sparkle=texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,"white");g.addColorStop(.22,"#ffe7ba88");g.addColorStop(1,"#fff0");
    c.fillStyle=g;c.fillRect(0,0,128,128);
    c.fillStyle="white";c.beginPath();c.moveTo(64,0);
    for(const [x,y] of [[70,58],[128,64],[70,70],[64,128],[58,70],[0,64],[58,58]])c.lineTo(x,y);
    c.fill();
  });
  const stars=new THREE.InstancedMesh(new THREE.PlaneGeometry(),new THREE.MeshBasicMaterial({
    map:sparkle.map,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending
  }),96);
  const matrix=new THREE.Matrix4();
  stars.frustumCulled=false;
  stars.raycast=()=>{};
  mall.add(stars);
  mall.userData.animate=t=>{
    for(let i=0;i<96;i++){
      const x=(i*7.873%25.8)-12.9;
      const size=.035+.48*Math.pow(.5+.5*Math.sin(t*1.35+i*4.37),9);
      const center=Math.abs(x)<3.95;
      matrix.makeScale(size,size,1).setPosition(x,center?(i%2?9.7:4.3):2.06+(i%5)*1.82,(i<48?1:-1)*(center?4.99:4.32));
      stars.setMatrixAt(i,matrix);
    }
    stars.instanceMatrix.needsUpdate=true;
  };
  mall.traverse(o=>{if(o.isMesh)o.userData.isMall=true;});
  return mall;
}
