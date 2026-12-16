import * as T from "three";

export function createMarket({box,ball,beam,shape,mesh,rod,bud,mat,cream,red,pine,wood,oak,bulb,brass,V,rand}){
  const gold=mat("#e4a944"),cake=mat("#ac582c"),bread=mat("#eca54e"),skin=mat("#edb991");
  const navy=mat("#21334d"),wine=mat("#82162a"),leaf=mat("#357049");
  const plank=oak.clone(),darkPlank=cake.clone();
  const grain=document.createElement("canvas");
  grain.width=128;grain.height=512;
  const ink=grain.getContext("2d");
  ink.fillStyle="#eddabe";ink.fillRect(0,0,128,512);
  for(let j=0;j<950;j++){
    const x=rand()*128,y=rand()*560-70;
    ink.strokeStyle=j%3?"#52271935":"#fff9dc56";
    ink.beginPath();ink.moveTo(x,y);ink.quadraticCurveTo(x+rand()*4-2,y+40,x,y+rand()*152);ink.stroke();
  }
  plank.map=darkPlank.map=new T.CanvasTexture(grain);
  plank.map.colorSpace=T.SRGBColorSpace;
  const halo=document.createElement("canvas");halo.width=halo.height=96;
  const hc=halo.getContext("2d"),glow=hc.createRadialGradient(48,48,0,48,48,48);
  glow.addColorStop(0,"#fff7cf");glow.addColorStop(.16,"#ffb64588");glow.addColorStop(.48,"#ff882339");glow.addColorStop(1,"#ff792000");
  hc.fillStyle=glow;hc.fillRect(0,0,96,96);
  const haze=new T.MeshBasicMaterial({map:new T.CanvasTexture(halo),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const quad=new T.PlaneGeometry();
  const sparkle=(x,y,z,w)=>shape(quad,haze,x,y,z,w,w,1);
  const cone=new T.ConeGeometry(1,1,16),ring=new T.TorusGeometry(1,.22,8,24);
  const disk=(m,x,y,z,r,h)=>shape(rod,m,x,y,z,r,h,r);
  function panel(x,y,z,w,h,bg,lines){
    const canvas=document.createElement("canvas");
    canvas.width=1024;canvas.height=Math.round(1024*h/w);
    const c=canvas.getContext("2d"),H=canvas.height;
    c.fillStyle=bg;c.fillRect(0,0,1024,H);
    c.strokeStyle="#e9c47d";c.lineWidth=6;
    for(const a of [9,21])c.strokeRect(a,a,1024-a*2,H-a*2);
    c.fillStyle="#fff1c5";c.textAlign="center";c.textBaseline="middle";
    lines.forEach((line,i)=>{
      c.font="bold italic "+Math.min(138,H/lines.length*.61)+"px Georgia, serif";
      c.fillText(line,512,H*(i+.5)/lines.length,916);
    });
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z);
  }
  // A single closed outline keeps the icing continuous around both lobes.
  const heart=new T.Shape();
  heart.moveTo(0,-.15);heart.bezierCurveTo(.32,.09,.09,.2,0,.073);
  heart.bezierCurveTo(-.09,.2,-.32,.09,0,-.15);
  const biscuit=new T.ExtrudeGeometry(heart,{depth:.026,bevelSize:.008,bevelThickness:.006,bevelSegments:2});
  const edge=heart.getSpacedPoints(31);
  const roof=new T.Shape();
  roof.moveTo(-1.96,0);roof.lineTo(0,.94);roof.lineTo(1.96,0);
  const gable=new T.ExtrudeGeometry(roof,{depth:2.44,bevelEnabled:false});
  for(let i=0;i<3;i++){
    const x=13+4*i,paint=[wine,pine,cake][i];
    shape(gable,oak,x,26.53,1.42,1,1,1);
    for(let j=0;j<16;j++){
      box(j%2?plank:darkPlank,x-1.8+j*.24,24.49,3.51,.231,.97,.12);
      box(j%2?wood:cake,x-1.8+j*.24,25.23,1.51,.231,2.56,.12);
    }
    for(const s of [-1,1]){
      box(paint,x+s,27.04,2.66,2.27,.14,2.78,0,0,-s*.45);
      box(cream,x+s,27.12,2.66,2.28,.04,2.79,0,0,-s*.45);
      box(wood,x+s*1.82,25.28,3.64,.15,2.56,.15);
      for(let j=0;j<25;j++){
        const px=x+s*j*.082,y=27.49-j*.039;
        ball(pine,px,y,4.08,.094,.09,.1);
        ball(bulb,px,y,4.18,.028,.028,.028);
        sparkle(px,y,4.22,.32);
        if(j%5===2)ball(red,px,y-.08,4.15,.061,.061,.061);
      }
      for(let j=0;j<39;j++){
        const px=x+s*1.82,y=24.22+j*.057;
        for(let k=0;k<5;k++)shape(cone,k%2?leaf:pine,px+rand()*.16-.08,y,3.78+rand()*.08,.051,.26,.05,rand(),0,rand()*2-1);
        if(j%4===0){
          ball(j%8?red:bulb,px,y,3.96,.042,.048,.04);
          if(j%8===0)sparkle(px,y,4.01,.4);
        }
      }
      beam(wood,V(x+s*1.71,24.1,3.61),V(x+s*.94,24.88,3.61),.055);
    }
    box(wood,x,25,3.24,3.75,.12,.93);
    box(gold,x,25,3.72,3.75,.034,.026);
    for(let j=0;j<3;j++)box(oak,x,25.12+j*.42,1.89,3.48,.074,.57);
    box(paint,x,26.5,3.92,3.94,.22,.21);
    for(let j=-21;j<=21;j++){
      const px=x+j*.089,y=26.43-.055*Math.cos(j*.48);
      shape(bud,j%2?pine:leaf,px,y,4.06,.11,.104,.098,j,0,j*.6);
      ball(j%6?bulb:red,px,y-.075,4.14,.042,.042,.042);
      if(j%6)sparkle(px,y-.075,4.19,.43);
    }
    panel(x,26.87,4.11,2.49,.4,["#862132","#124637","#8c3526"][i],
      [["Spielzeughaus"],["Merry Christmas"],["Knusperhäuschen"]][i]);
    panel(x,24.53,3.64,1.62,.54,"#48251c",[
      ["NUTCRACKERS","Handmade Toys"],["Winterküche","HOT WINE  &  GRILL"],["WAFFELN","Lebkuchen"]][i]);
    for(let j=0;j<11;j++){
      if(i===1&&j<4)continue;
      const px=x-1.52+j*.303,y=26.13-rand()*.15;
      beam(brass,V(px,26.46,3.87),V(px,y,3.87),.006);
      if(i===2){
        shape(biscuit,cake,px,y,3.87,.92,.92,1);
        for(const p of edge)ball(cream,px+p.x*.77,y+p.y*.77,3.91,.011,.011,.009);
        ball(j%2?red:leaf,px,y,3.92,.042,.032,.012);
      }else{
        disk(brass,px,y+.081,3.87,.025,.045);
        ball([gold,red,cream][j%3],px,y,3.87,.075,.085,.075);
      }
    }
  }
  function doll(x,y,z,scale,santa){
    const coat=santa?red:navy;
    const part=(m,dx,dy,w,h)=>box(m,x+dx*scale,y+dy*scale,z,w*scale,h*scale,w*scale);
    const round=(m,dy,r,h)=>disk(m,x,y+dy*scale,z,r*scale,h*scale);
    round(gold,.03,.18,.06);
    for(const s of [-1,1]){
      part(wood,s*.067,.16,.092,.25);
      part(red,s*.165,.41,.07,.26);
      part(gold,s*.165,.29,.08,.06);
      ball(wood,x+s*.046*scale,y+.685*scale,z+.122*scale,.016*scale,.02*scale,.018*scale);
    }
    round(coat,.41,.137,.34);round(gold,.38,.14,.04);
    round(skin,.67,.13,.21);
    if(santa){
      ball(cream,x,y+.59*scale,z+.088*scale,.133*scale,.134*scale,.071*scale);
      shape(cone,red,x,y+.88*scale,z,.15*scale,.27*scale,.15*scale);
      ball(cream,x,y+scale,z,.044*scale,.044*scale,.044*scale);
    }else{
      round(wood,.855,.148,.21);round(gold,.8,.156,.044);
      box(cream,x,y+.604*scale,z+.128*scale,.13*scale,.045*scale,.02*scale);
      for(const s of [-1,1])ball(wood,x+s*.038*scale,y+.644*scale,z+.13*scale,.05*scale,.018*scale,.02*scale);
    }
  }
  for(let i=0;i<7;i++)doll(11.56+i*.48,25.16,1.98,.91,i%2);
  for(let i=0;i<12;i++)doll(11.5+i*.27,25.06,3.16,.38+rand()*.24,i%3);
  for(let i=0;i<9;i++){
    const x=11.58+i*.35;
    box(i%2?red:pine,x,25.16,3.53,.23,.2,.22);
    box(gold,x,25.16,3.53,.043,.21,.23);
  }
  panel(16,25.54,3.55,.94,1.32,"#67141b",["✦ Winter Menu ✦","ローストビーフ   ¥1,600","ビーフシチュー   ¥2,000","ソーセージ   ¥800","フライドポテト   ¥500","ホットチョコ   ¥650"]);
  for(let j=0;j<3;j++)for(let k=0;k<10;k++){
    const x=15.6+k*.31,y=25.16+j*.42;
    disk(j===1?red:pine,x,y+.12,1.98,.083,.24);
    disk(cream,x,y+.12,1.98,.086,.092);
    disk(gold,x,y+.28,1.98,.042,.1);
  }
  for(let i=0;i<3;i++){
    const x=16.9+i*.58;
    disk(cream,x,25.09,3.31,.264,.055);
    for(let j=0;j<4;j++){
      if(i===0)ball(cake,x-.135+.09*j,25.16,3.31,.043,.055,.164);
      if(i===1)for(let k=0;k<5;k++)box(bread,x+rand()*.25-.125,25.14+j*.04,3.31,.04,.04,.3,0,rand()*3);
    }
    if(i===2){
      disk(red,x,25.24,3.31,.148,.26);disk(cream,x,25.38,3.31,.144,.03);
      shape(ring,red,x+.16,25.24,3.31,.082,.082,.082);
    }
  }
  for(let j=0;j<3;j++)for(let i=0;i<12;i++){
    const x=19.49+i*.27;
    for(let k=0;k<3;k++)ball(k%2?bread:cake,x,25.21+j*.42+.086*k,1.97,.126,.054,.13);
    const z=3+j*.22;
    box(bread,x,25.11,z,.22,.09,.19);
    for(let k=-2;k<=2;k++){
      box(cake,x+k*.037,25.161,z,.012,.012,.19);
      box(cake,x,25.161,z+k*.035,.21,.012,.012);
    }
  }
}
