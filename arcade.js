// River City Roll. The landmarks are painted once per stop, at the device's pixel density.
// All gameplay and illustration coordinates use the same 408-unit-high street.
(() => {
'use strict';
const game=document.querySelector('#psb-arcade');
if(!game?.showModal) return;
const $=id=>document.getElementById('roll-'+id);
const canvas=$('street'), ctx=canvas.getContext('2d');
if(!ctx) return;
const sprite=document.querySelector('.feature .sliz-sticker');
const ink='#16122a', milk='#fff6d4', lime='#cdee00', road=346;
const PI=Math.PI;
let g=ctx, W=840, scale=1, scene, previousScene, sceneIndex=-1;
function box(x,y,w,h,color,border=0,edge=ink){
  g.fillStyle=color;g.fillRect(x,y,w,h);
  if(border){g.strokeStyle=edge;g.lineWidth=border;g.strokeRect(x,y,w,h)}
}
function oval(x,y,w,h,color,border=0,edge=ink){
  g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fillStyle=color;g.fill();
  if(border){g.strokeStyle=edge;g.lineWidth=border;g.stroke()}
}
function line(color,w,...p){
  g.beginPath();g.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
  g.lineWidth=w;g.strokeStyle=color;g.stroke();
}
function shape(color,edge,w,...p){
  g.beginPath();g.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
  g.closePath();g.fillStyle=color;g.fill();
  if(w){g.lineWidth=w;g.strokeStyle=edge;g.stroke()}
}
function text(str,x,y,size,c,edge=0){
  g.font='900 '+size+'px "Arial Black",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';
  if(edge){g.lineWidth=edge;g.strokeStyle=ink;g.strokeText(str,x,y)}
  g.fillStyle=c;g.fillText(str,x,y)
}
function star(x,y,r,c){
  shape(c,null,0,x-r,y,x-r*.23,y-r*.24,x,y-r*1.32,x+r*.24,y-r*.24,x+r,y,x+r*.24,y+r*.23,x,y+r*1.32,x-r*.23,y+r*.23)
}
function capitolSky(){
  box(0,0,1040,346,wash(0,234,'#5646af','#ee83b4','#ffb380'));
  oval(305,114,57,57,'#fff6bb44');oval(305,114,48,48,'#ffed88');
  for(let j=0;j<32;j++)star((j*293)%1030,(j*79)%139,1+j%4,'#fff8dd');
  for(let i=0;i<6;i++){
    const x=i*185-25,y=[79,127,64,97,43,104][i];
    for(let j=0;j<4;j++)oval(x+j*20,y-6-j%2*5,23,10+j%2*3,'#ffedd4aa');
    line('#fff4dc',3,x-35,y,x+104,y);line('#fff4dc99',2,x-2,y+7,x+66,y+7);
  }
  for(let j=0;j<2;j++){
    const back=j?'#645887':'#a77fa7',shadow=j?'#504777':'#9b6f97';
    for(let i=0,x=-10;x<1030;i++){
      const w=22+(i*37+j*19)%49,y=110+(i*47+j*53)%77+j*33;
      box(x,y,w,250-y,back);box(x+w*.68,y,w*.32,250-y,shadow);
      if(i%3===0)box(x+8,y-8,w*.45,10,back);
      if(i%4===0)line(shadow,2,x+14,y,x+14,y-23);
      for(let k=0;k<4;k++)for(let n=0;n<6;n++)if((k+n+i)%4)box(x+4+k*w*.16,y+6+n*11,w*.09,5,(n*i+k)%5?'#ffd2b044':'#ffffbdad');
      x+=w+3;
    }
  }
  // Facing the west steps, the arena is behind the viewer.
  for(let i=0;i<3;i++){let x=321+i*26,y=[78,57,70][i];line('#392e67',2.6,x-8,y-4,x,y+1,x+8,y-5)}
}
// Scenery is cached. Keep the landmarks inside the moving phone crop (x=300..740).
function wash(y,end,...colors){
  const gradient=g.createLinearGradient(0,y,0,end);
  colors.forEach((c,i)=>gradient.addColorStop(i/(colors.length-1),c));
  return gradient;
}
function dusk(stage){
  const skyColors=[['#559ce5','#ffb9c9','#ffe5a6'],['#756bc6','#ffa1a5','#ffda92'],null,['#2a2265','#905ed4','#ffaab3']];
  box(0,0,1040,350,wash(0,220,...skyColors[stage]));
  const sx=[505,234,0,820][stage],sy=[111,88,0,66][stage];
  for(const r of [82,62,46])oval(sx,sy,r,r,r===46?'#fff4af':'#ffed9d38');
  for(let j=0;j<23;j++)star((j*293)%1030,(j*79)%112,1+j%3,'#fff8dd');
  for(const [x,y] of [[56,54],[290,65],[445,132],[760,86],[953,27]]){
    for(let j=0;j<4;j++)oval(x+j*21,y-6-j%2*6,26,9+j%2*5,'#fff0d993');
    line('#fff4dc',2,x-40,y+2,x+119,y+2);line('#fff4dc99',2,x-9,y+9,x+80,y+9);
  }
}
// Approximate view from River Walk north of the bridge (38.5815, -121.50965).
// The lift span bears 132.5 degrees, the arena 98.3. Project that difference
// into the wide panorama. Both the light and its reflection share this bearing.
const beamX=Math.round(520+300*Math.tan((98.3-132.5)*PI/180));
function riverfront(){
  const x=beamX;
  for(const [spread,color] of [[24,'#9949ff38'],[14,'#9a3dfc66'],[7,'#a121ff88']]){
    shape(color,null,0,x-spread,0,x+spread,0,x+spread*.22,154,x-spread*.22,154)
  }
  line('#c573ff',8,x,155,x,0);line('#fff0ff',2.6,x,155,x,0);
  for(let i=0;i<3;i++){const x=418+i*30,y=[39,24,34][i];line('#51396b',2,x-7,y-3,x,y+1,x+7,y-4)}
  for(let j=0;j<2;j++){
    if(j===1){
      // Low, folded roofline in the distance behind the riverside buildings.
      oval(x,149,32,22,'#ba56ff4d');oval(x,149,14,11,'#fcd4ff77');
      shape('#7553a6','#6d4686',2,x-37,176,x-35,154,x-10,149,x+26,152,x+39,176);
      shape('#bda3dc',null,0,x-35,154,x-10,149,x+26,152,x+6,158);
      line('#ffdeff',2,x-11,150,x,150,x+7,151);
      shape('#564581',null,0,x-33,155,x-14,157,x-7,170,x-32,170);
      shape('#b794c3',null,0,x+6,158,x+26,152,x+29,157,x+13,164);
      shape('#906cb8',null,0,x-3,165,x+6,158,x+13,164,x+24,172);
      line('#ecc2fb',1.6,x-34,154,x+6,158,x+26,152);
      for(let a=x-30;a<x-10;a+=4)line('#cb99dc',1,a,159,a+3,168)
    }
    for(let i=0,x=0;x<560;i++){
      const w=22+(i*37+j*19)%42;
      const arenaGap=x<beamX+22 && x+w>beamX-22;
      const y=arenaGap?164+j*12:88+(i*47+j*53)%61+j*31+Math.max(0,x-275)*.23;
      const wall=j?'#6c5989':'#b482a4',side=j?'#503f70':'#925d90';
      box(x,y,w,236-y,wall);box(x+w*.72,y,w*.28,236-y,side);
      if(i%2===0)box(x+6,y-7,w*.45,8,wall);
      if(i%4===0)line(side,2,x+14,y,x+14,y-18);
      for(let k=0;k<4;k++)for(let n=0;n<7;n++)if((k+n+i)%4)box(x+4+k*w*.16,y+6+n*11,w*.09,5,(n*i+k)%5?'#ffd2b055':'#ffffbdc0');
      x+=w+2;
    }
  }
  for(let j=0;j<2;j++)for(let x=0;x<1050;x+=11){
    const h=10+Math.sin(x*.04)*5+(x*7%15)+Math.abs(x-640)*.047;
    oval(x,238,18,h+j*7,j?'#46446a':'#a06789')
  }
}
function towerBridge(){
  riverfront();
  const gold='#ffcc37',shade='#bf682d',edge='#643549',light='#fff494';
  box(0,234,1040,112,wash(234,346,'#ffbf92','#b2789d','#536fa6','#384976'));
  // Gold and plum reflections below the lift towers.
  for(let i=0;i<420;i++){
    const x=i*113%1041,y=235+i*41%109;
    const glint=Math.abs(x-499)<43+14*Math.sin(y);
    const tower=Math.abs(x-610)<34||Math.abs(x-392)<22;
    box(x,y,4+(7*i)%34,1+i%3,glint?'#ffef9a':tower?'#ffac41':['#ffe1ad70','#7cc8ec8c','#31194f4d'][i%3]);
  }
  for(let i=0;i<19;i++){
    const w=8+i*5%22;
    box(beamX-w/2+Math.sin(i*1.6)*5,238+i*5.8,w,2.4,i%3?'#bf76ff':'#f9cdff')
  }
  const deck=x=>226-x*.034;
  const depth=x=>19+x*.03;
  function pier(x,w){
    const y=deck(x),h=21+x*.054;
    shape('#75434e',edge,2,x-w,y,x+w,y,x+w,y+h,x-w*.56,y+h+5,x-w,y+h-1);
    shape('#a25a52',null,0,x-w*.56,y+10,x+w-2,y+10,x+w-2,y+h-2,x-w*.56,y+h+3);
    for(let i=0;i<7;i++)line('#e8996866',1.3,x-w*.43+i*w*.19,y+15,x-w*.43+i*w*.19,y+h-2);
    box(x-w-3,y+6,w*2+6,8,'#efa45b',2,edge);
    for(let i=0;i<10;i++)box(x-w+(i*13)%20,y+h+7+i*7,2*w-i%3*10,2,i<3?'#563249':'#ffa931');
  }
  for(const [x,w] of [[62,21],[237,17],[390,32],[611,47],[890,26]])pier(x,w);
  // Far and near side of each through truss. The end spans slope down to the approaches.
  function span(a,b,n,side){
    const step=(b-a)/n;
    for(let i=0;i<n;i++){
      const x=a+i*step+side*14,end=x+step,low=deck(x)-side*7,low2=deck(end)-side*7;
      const y=low-((i===0&&a===206)?0:depth(x)),y2=low2-((i===n-1&&b===904)?0:depth(end));
      for(const [c,w] of (side?[[shade,3]]:[[edge,5],[gold,2.8]])){
        line(c,w,x,y,end,y2,end,low2);
        if(i%2===0)line(c,w,x,y,end,low2);
        else line(c,w,x,low,end,y2);
      }
      if(!side){
        line(light,1.2,x,y-1,end,y2-1);
        if(y<low)line(shade,2,x,y,x+14,y-7);
      }
    }
  }
  function trusses(side){
    span(206,390,6,side);span(390,611,7,side);span(611,904,7,side);
  }
  trusses(1);
  // Small operator's house and pointed beacon above the central lift span.
  box(481,159,44,28,shade,2,edge);
  box(482,161,41,14,gold);
  for(let i=0;i<5;i++)box(485+i*8,163,5,9,edge);
  shape(gold,edge,2,474,160,491,153,500,153,503,134,507,153,516,153,531,160);
  function tower(cx,scale){
    g.save();g.translate(cx,deck(cx));g.scale(scale,scale);
    // The crosshead is open underneath, with four narrow slots and two X braces.
    g.transform(1,.18,0,1,0,-5);
    for(const x of [-17,18])line('#754047',2,x,-149,x,-8);
    for(let i=0;i<2;i++){
      const y=-123+i*48;
      for(const [c,w] of [[edge,8],[gold,5]]){
        line(c,w,-22,y,22,y+47);line(c,w,22,y,-22,y+47);line(c,w,-21,y+47,21,y+47)
      }
    }
    box(-25,-163,50,40,gold,2.5,edge);
    line(light,2,-21,-159,21,-159);
    for(let i=0;i<4;i++){
      const x=-17+9*i;
      box(x,-154,6,24,edge);line(shade,1.4,x+1,-153,x+1,-132);line(light,1.4,x+7,-154,x+7,-130)
    }
    for(const x of [-30,30]){
      shape(gold,edge,2.4,x-12,-1,x-12,-171,x-7,-180,x-7,-186,x+5,-186,x+5,-180,x+11,-171,x+11,-1);
      shape(shade,null,0,x-11,-2,x-11,-170,x-5,-178,x+2,-178,x+2,-2);
      line(light,2.4,x+8,-3,x+8,-170,x+4,-179);
      box(x-5,-185,9,4,'#ffe69e');
      if(x>0){box(x-8,-163,6,148,edge);box(x-7,-163,1.6,148,'#df8738')}
    }
    g.restore();
  }
  tower(401,.72);tower(628,.96);
  trusses(0);
  for(let x=0;x<1040;x+=8)line('#754453',1,x,deck(x),x,deck(x)-8);
  for(const [y,w,c] of [[-8,2,edge],[5,15,edge],[4,7,shade],[0,4,gold],[-2,1.4,light]]){
    line(c,w,0,deck(0)+y,1040,deck(1040)+y);
  }
  for(let x=45;x<1040;x+=92){
    const y=deck(x);
    line(edge,2,x,y-2,x,y-19,x+3,y-22);oval(x+5,y-22,3,3,'#fff9b4');
    box(x-5,y+4,10,5,edge)
  }
}

function tree(x,y,r){
  line('#382341',10,x,y,x+3,y-60,x-9,y-80);line('#382341',6,x+2,y-45,x+16,y-73);
  for(let i=0;i<5;i++){
    const a=i*PI*.4;
    const cx=x+Math.sin(a)*r*.62,cy=y-86+Math.cos(a)*r*.42;
    oval(cx,cy,r*.7,r*.69,'#274750');oval(cx-3,cy-6,r*.64,r*.56,i%2?'#438158':'#59974e');
    oval(cx-6,cy-10,r*.38,r*.31,'#88aa4e');
  }
}
// Lettering is fitted to its panel so fallback fonts cannot spill into the next shop.
function lettering(label,x,y,size,width,color,outline,weight=2){
  g.save();
  g.font='900 '+size+'px "Cooper Black",Georgia,serif';
  g.textBaseline='middle';g.textAlign='center';
  g.translate(x,y);g.scale(width/g.measureText(label).width,1);
  if(outline){g.strokeStyle=outline;g.lineWidth=weight;g.strokeText(label,0,0)}
  g.fillStyle=color;g.fillText(label,0,0);g.restore()
}
function streetLight(x,y,h){
  const post='#2b2340',lamp=y-h;
  box(x-3,lamp,6,h,post);
  box(x-7,y-27,14,26,post);box(x-10,y-5,20,6,post);
  line('#896385',1.6,x-1,lamp,x-1,y-30);
  oval(x,lamp,32,34,'#ffce6a25');oval(x,lamp,21,24,'#ffcc7444');
  oval(x,lamp,9,13,'#fff4ba',2,post);
  box(x-8,lamp+10,16,6,post);
  shape(post,null,0,x-12,lamp-8,x-3,lamp-15,x,lamp-23,x+3,lamp-15,x+12,lamp-8)
}
// Old Sacramento on I Street. Brick false fronts, iron shutters and a raised boardwalk.
function oldSacramento(){
  const dark='#522e40',bone='#fff0bb',wood='#9c5241',slate='#384266';
  box(0,180,1040,168,'#594560');
  // Receding brick walls behind the historic buildings.
  for(const x of [-25,735]){
    box(x,109,330,188,'#b35651',3,dark);
    box(x,100,330,12,slate,3,dark);box(x,98,330,5,'#62aa94');
    line(slate,2,x,85,x+330,85);
    for(let i=0;i<30;i++)box(x+i*11,85,2,13,slate);
    for(let i=0;i<9;i++){
      const a=x+18+i*36;
      oval(a,148,9,13,dark);box(a-9,148,18,49,dark);
      box(a-6,147,12,43,'#ca8580');box(a-4,151,8,39,slate);
      box(a-9,226,18,69,dark)
    }
  }
  shape('#813d46',dark,2,753,37,848,104,848,293,753,299);
  for(let y=110;y<290;y+=89)for(let a=778;a<846;a+=30){
    box(a,y,14,47,slate,2,dark);box(a-3,y-5,20,5,'#efae73')
  }
  function front(x,y,w,c,trim){
    box(x,y,w,290-y,c,2.5,dark);
    for(let i=0;i<75;i++){
      const b=y+30+(i*41)%(246-y);
      box(x+5+(i*53)%(w-17),b,10,3,i%3?'#903e342c':'#fffad63a')
    }
    box(x,y-4,w,7,trim,2,dark);box(x+1,y+4,w-2,12,'#6c294f47');
    for(let a=x+3;a<x+w-4;a+=8)box(a,y+4,4,6,trim);
    line(dark,1.5,x,y+12,x+w,y+12)
  }
  function sash(x,y,w,h,trim,i){
    box(x-w/2-2,y-3,w+4,h+5,dark);
    box(x-w/2,y,w,h,slate,1,trim);
    box(x-w/2+2,y+2,w-4,h-5,wash(y,y+h,i%2?'#72465e':'#463955',i%3?'#ffbf71':'#8e7b99'));
    line(trim,1.5,x,y,x,y+h);
    for(let k=1;k<4;k++)line(trim,1.4,x-w/2,y+h*k/4,x+w/2,y+h*k/4);
    box(x-w/2-3,y+h+1,w+6,4,trim,1,dark)
  }
  // Retain the stepped parapets and twin street numbers, without any merchant signage.
  front(188,81,184,'#ffe1a5',bone);
  front(372,58,219,'#ffbe48','#ffe088');
  front(591,41,169,'#e79150','#ffca7a');
  for(const a of [428,547]){
    box(a-18,43,36,21,bone,1.8,dark);lettering('54',a,55,16,24,dark)
  }
  for(const [x,y,w] of [[280,76,132],[675,34,108]]){
    box(x-w/2,y-10,w,20,'#efab64',2,dark);
    box(x-w/2+3,y-7,w-6,14,'#ffe4a6',1,wood);
    for(const d of [-1,1])line(wood,2,x+d*13,y,x+d*(w/2-10),y);
    star(x,y,6,wood)
  }
  for(const [x,y,n] of [[214,103,6],[405,87,5],[623,72,3]]){
    const step=n===6?26:n===5?38:52;
    for(let i=0;i<n;i++){
      const a=x+i*step;
      shape('#ffe6ac',wood,1,a-7,y,a,y-5,a+7,y,a,y+5)
    }
  }
  for(let i=0;i<5;i++){
    sash(210+i*35,113,18,60,bone,i);
    const a=397+i*42;
    sash(a,117,22,58,'#ffde8d',i+1);
    shape('#ffe297',wood,1.5,a-15,114,a-15,109,a,103,a+15,109,a+15,114)
  }
  for(let i=0;i<3;i++){
    const a=623+52*i;
    sash(a,96,25,75,bone,i);
    for(const side of [-1,1]){
      const b=a+side*20-5;
      box(b,94,10,80,slate,1.6,dark);
      for(let k=0;k<9;k++)box(b+2,99+k*8,6,2,'#74698e')
    }
  }
  box(188,189,403,101,'#61354b');
  // Four arched entrances and the red shop doors in the shadow of the balcony.
  for(let i=0;i<4;i++){
    const a=614+i*41;
    oval(a,210,19,23,slate,5,bone);
    for(let j=-1;j<=1;j++)line(bone,1.6,a,209,a+j*11,191+Math.abs(j)*5);
    box(a-19,210,38,80,bone,1.5,dark);
    for(const b of [a-15,a+2]){
      box(b,216,13,49,'#424259');box(b,266,13,20,'#d99b62');
      line('#cf985e',2,b,236,b+13,236)
    }
    box(a-6,184,12,9,bone,1,dark);
  }
  for(let i=0;i<10;i++){
    const a=i<5?198+i*34:382+(i-5)*41;
    const paint=i<5?'#d1b580':'#e55a33';
    box(a,210,32,80,paint,2,dark);
    sash(a+16,216,22,47,paint,i+1);
    box(a+4,270,24,15,i<5?'#886251':'#ac3b31',1,dark)
  }
  box(190,191,399,21,'#f8bc76',2,dark);
  // Scalloped bunting under the balcony.
  for(const [x,w] of [[183,94],[277,92],[369,107],[476,112]]){
    for(const [h,c] of [[22,'#954142'],[16,bone],[10,slate]]){
      g.fillStyle=c;g.beginPath();g.ellipse(x+w/2,191,w/2,h,0,0,PI);g.fill()
    }
  }
  // Split balustrades and turned posts.
  for(let x=185;x<600;x+=8){
    box(x,154,3,31,bone,1,wood);
    oval(x+1.5,168,2.6,6,bone)
  }
  for(const x of [183,277,369,476,588]){
    box(x-4,151,9,148,bone,1.8,dark);
    box(x+1,158,2,137,'#d59368');
    for(const y of [149,193,284])box(x-6,y,13,6,bone,1,dark)
  }
  box(174,153,426,4,bone,1,dark);
  box(174,179,426,14,bone,2,dark);
  box(174,183,426,5,'#eca675');
  // A single district marker on the gallery rail.
  box(352,146,248,38,'#253e46',2,dark);
  box(356,150,240,30,'#234545',1.5,'#ffbd61');
  for(const x of [367,585])star(x,165,5,'#ffbd61');
  lettering('OLD SACRAMENTO',476,166,19,197,bone);
  box(0,290,1040,26,'#cc8156');
  for(let x=-5;x<1050;x+=19)line(wood,1.6,x,290,x+(x-520)*.05,315);
  box(0,313,1040,7,'#f1b57a',2,dark);
  for(let i=0;i<2;i++)for(let x=-20;x<1040;x+=42){
    box(x+i*14,323+i*12,40,10,(x+i)%3?'#795264':'#865b67')
  }
  for(const x of [171,306,340,557,780,851]){
    box(x-15,266,30,29,wood,2,dark);
    line('#e99b54',3,x-12,269,x+12,291);line('#e99b54',3,x-12,291,x+12,269)
  }
  for(const x of [332,812]){
    oval(x,280,18,18,'#65314672',5,dark);oval(x,280,17,17,'#0000',2,'#e19a5f');
    for(let i=0;i<12;i++)line('#d78953',2,x,280,x+16*Math.cos(i*PI/6),280+16*Math.sin(i*PI/6));
    oval(x,280,4,4,'#d5854a',1.5,dark)
  }
  for(const x of [163,789,916])streetLight(x,319,142);
}
// PSB at 14th & O, with the shop's two glazed bays, cantilevered signs and sidewalk patio.
function pizzaShop(){
  const wall='#f1c898',mortar='#d69f80',trim='#ffedc9',shadow='#66435c',frame='#d2c3b1',metal='#44344e';
  for(let i=0;i<16;i++){
    const x=i*70,y=122+i*43%71;
    box(x,y,69,280-y,'#493862');
    for(let k=0;k<8;k++)box(x+9+(k%4)*14,y+9+Math.floor(k/4)*27,7,16,(i+k)%3?'#8e6392':'#ffd58b')
  }
  // Light rail lines across O Street.
  for(const x of [108,838,965]){
    box(x,85,6,210,metal);line(metal,3,x-30,106,x+40,106,x,123)
  }
  for(const y of [91,108])line(metal,1.5,0,y+7,108,y,393,y+15,838,y,1040,y+9);
  for(const x of [40,165,852,990])tree(x,287,63);
  box(0,279,1040,67,'#b48590');
  for(const y of [281,288])line('#ffe5be',2,0,y,1040,y);
  for(let x=705;x<1060;x+=55)shape('#f7cbb9',null,0,x,296,x+23,296,x+45,340,x+14,340);
  shape('#ddb699',metal,2,38,346,171,278,754,278,812,346);
  for(let x=160;x<811;x+=65)line('#b37d7d',2,x,282,x+(x-500)*.22,346);
  line('#ad7879',2,126,309,779,309);
  // Narrow brick courses and a recessed side elevation.
  shape('#ac786e',metal,3,697,0,789,0,789,257,697,283);
  for(let a=729;a<783;a+=29){
    box(a,0,20,246,metal,2,shadow);
    for(let y=26;y<240;y+=45)box(a,y,19,2,mortar);
  }
  box(208,-8,510,291,wall,3,metal);
  for(let y=0;y<283;y+=6){
    box(209,y,507,1.3,mortar);
    for(let x=210+y%12*2;x<714;x+=26)box(x,y,1,6,mortar)
  }
  // Reflective dark windows, with trees and the dusk sky caught in the upper glass.
  for(const x of [264,483]){
    box(x,-10,204,244,wash(0,235,'#1e2042','#456182','#202138','#264558','#152038'),4,metal);
    for(let j=0;j<31;j++){
      const a=x+12+(j*67%180),b=10+Math.sin(j*.3)*18+Math.abs(a-x-105)*.22;
      oval(a,b,11+j%4,10+j%5,j%2?'#162e4099':'#25705b66')
    }
    for(const a of [x+44,x+151]){
      shape('#afd5f421',null,0,a,0,a+18,0,a-16,86,a-34,86);
      shape('#ffb08636',null,0,a,147,a+19,147,a+37,225,a-24,225);
      line('#ffecb0',2,a+1,149,a+17,149)
    }
    for(const y of [17,62,154]){
      box(x,y,204,5,metal);box(x,y,204,2.5,frame)
    }
    box(x+142,0,4,232,metal);box(x+142,0,2,232,frame);
    for(let i=0;i<11;i++)box(x+4+i*18,218-i%4*3,15,11+i%4*3,'#1e2033');
    box(x,234,204,46,'#e3c7af',2,metal);
    box(x,234,204,6,'#b99b98');box(x,239,204,3,trim)
  }
  box(469,0,14,281,'#efd2b8',2,shadow);box(471,0,4,280,trim);
  box(264,125,421,18,'#1d1932');
  // The aluminum-framed double doors sit in the right bay.
  box(537,154,149,128,metal,2,metal);
  for(const x of [541,612]){
    box(x,157,68,123,frame);
    box(x+4,161,60,108,wash(161,267,'#141a31','#345274','#132039'));
    box(x+4,189,60,9,'#7499ac55');
    shape('#f2eaff1c',null,0,x+49,161,x+58,161,x+20,269,x+11,269);
    box(x+4,246,60,2,frame);
    const pull=x===541?x+57:x+6;
    box(pull,213,5,28,trim,1,metal);line(frame,2,pull,218,pull+5,218)
  }
  oval(579,229,7,7,'#f1e7c3',1);box(563,209,17,11,'#74bcf6',1);
  oval(641,173,3,3,'#fff3ad');
  // White window vinyl and the two blue-edged fascia signs.
  lettering('PSB',337,191,42,100,'#273349','white',3);
  lettering('PIZZA SUPREME BEING',337,214,9,106,'white');
  for(const [x,label,size] of [[254,'Slices • Squares • Whole Pies',16],[481,'Pizza Supreme Being',21]]){
    box(x+6,98,221,36,'#292136',2,metal);
    box(x,90,221,36,'#b6a698',2.5,metal);
    box(x,90,221,6,trim);box(x,123,221,3,'#706073');
    for(let j=0;j<4;j++){
      const a=x+9+j*66;
      line('#634d62',5,a+7,79,a,97);line(trim,3,a+6,78,a-1,96)
    }
    lettering(label,x+110,112,size,207,'#176392','#176392',5.6);
    lettering(label,x+110,110,size,207,'white','#469cda',3.6)
  }
  // Patio rail, pale green chairs, cafe tables and the green bike rack.
  for(const x of [226,361]){
    for(const a of [x-30,x+29]){
      oval(a,254,13,14,'#76ae9e',2,metal);
      box(a-12,256,24,13,'#76ae9e');
      box(a-14,269,28,6,'#b1dcc3',1.5,metal);
      for(const d of [-1,1])line(metal,2,a+d*9,275,a+d*12,296)
    }
    box(x-4,257,8,34,metal);box(x-13,289,26,5,metal);
    box(x-25,251,50,8,'#f6b977',2,shadow)
  }
  for(let x=172;x<=436;x+=66)box(x,262,4,43,frame,1,metal);
  box(171,260,269,5,trim,1,metal);
  for(const [w,c] of [[8,metal],[5,'#22a878']]){
    line(c,w,468,316,468,276,473,270,514,270,519,276,519,316);
    line(c,w,468,295,519,295)
  }
  for(const x of [482,506])oval(x,284,8,8,'#0000',2,'#145d54');
  line('#145d54',2,482,284,489,276,499,276,506,284,493,284,489,276);
  // Large street trees frame the frontage without covering the lettering.
  for(const [x,d] of [[179,1],[832,-1]]){
    line('#342840',24,x,324,x+13*d,188,x,103,x+25*d,12);
    line('#775155',5,x-6*d,306,x+6*d,185,x-5*d,106);
    line('#342840',12,x+6*d,139,x+62*d,45,x+133*d,17);
    line('#342840',14,x+5*d,170,x-42*d,78,x-115*d,42);
    for(let i=0;i<58;i++){
      const a=x+(i*73%398-180)*d,b=5+Math.sin(i)*39+Math.cos(i*.3)*20-Math.max(0,(a-x)*d-116)*.3;
      oval(a,b,34,28,'#1c3344');
      oval(a-6,b-8,29,26,i%3?'#235750':'#2f7256');
      oval(a-9,b-16,17,13,i%3?'#347658':'#79a556')
    }
  }
  streetLight(241,314,164);streetLight(898,295,147);
  box(723,137,7,175,metal);box(724,138,2,173,frame);
  for(const [x,y,w,label] of [[727,142,86,'14th St'],[744,167,68,'O St']]){
    box(x-w/2,y-11,w,23,'#14634f',1.8,'#fffce7');text(label,x,y+1,16,'white')
  }
}

function capitol(){
  box(0,272,1040,66,'#79a054');
  const edge='#694f71',ivory='#ffedbf',gray='#be9a9f';
  box(238,181,564,108,ivory,3,edge);box(233,177,574,13,gray,3,edge);
  for(let j=0;j<17;j++){let x=248+j*33;box(x,203,16,61,edge);box(x+3,211,10,28,'#ffd492')}
  oval(520,128,63,70,'#766480',3,edge);
  for(let i=-2;i<3;i++)line('#ae92a6',3,520+i*8,64,520+i*26,115);
  box(508,45,24,18,ivory,3,edge);oval(520,43,12,6,'#82708a',2,edge);
  line('#ffe599',5,520,33,520,27);oval(520,24,5,5,'#fee68e');
  box(451,115,138,63,ivory,3,edge);
  for(let j=0;j<9;j++)box(460+j*14,122,7,43,gray);
  box(446,110,148,10,ivory,3,edge);
  box(403,191,234,96,edge);
  for(let j=0;j<8;j++){let x=410+j*29;box(x,197,17,84,ivory,1,edge);box(x+12,197,5,84,gray);box(x-3,193,23,9,ivory)}
  shape(ivory,edge,3,387,192,520,141,653,192);
  shape(gray,edge,2,411,185,520,150,629,185);
  for(let i=0;i<5;i++)box(388-i*6,280+i*6,264+i*12,6,i%2?gray:ivory);
  for(const x of [106,204,338,705,826,955])tree(x,313,60)
}
function paintScene(stage){
  previousScene=stage===sceneIndex+1 ? scene : null;
  sceneIndex=stage;
  scene=document.createElement('canvas');scene.width=Math.ceil(1040*scale);scene.height=Math.ceil(350*scale);
  g=scene.getContext('2d');g.scale(scale,scale);g.lineJoin='round';g.lineCap='round';
  if(stage===2){
    capitolSky();capitol();
    box(0,315,1040,31,'#6a5077');box(0,314,1040,7,'#edbfaa')
  }else{
    dusk(stage);
    if(stage===0)towerBridge();
    if(stage===1)oldSacramento();
    if(stage===3)pizzaShop();
  }
  g=ctx;
}

// Course events are timed at the point they reach the skater, independent of screen width.
const stops=['Tower Bridge','Old Sacramento','State Capitol','14th & O'];
const finish=48, distance=t=>230*t+1.9*t*t;
const heroX=()=>W*.17;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const calm=()=>motion.matches||document.documentElement.classList.contains('reduce-motion');
function route(random=Math.random){
  const events=[];
  const add=(t,type,h)=>events.push({at:distance(t),type,h});
  add(.58,'slice',40); add(.88,'slice',40);
  for(let i=0,t=1.8;t<finish-1.2;i++){
    const hydrant=i>=2&&random()<.48;
    const high=i>3 && i%4===0;
    add(t,hydrant?'hydrant':'cone',hydrant?59:47);
    const top=high?213:146;
    add(t-.245,'slice',top-58); add(t,'slice',top); add(t+.245,'slice',top-58);
    if(i%3===2) add(t+.78,'slice',37);
    t+=1.95+random()*.46-.014*t;
  }
  return events.sort((a,b)=>a.at-b.at)
}
function makeRun(random){
  return {t:0,y:0,vy:0,jumps:0,hearts:3,shield:0,count:0,streak:0,score:0,outcome:'',things:route(random)}
}
function ollie(r){
  if(r.jumps>=2||r.outcome)return false;
  r.vy=r.jumps===0?632:542; r.jumps++;
  return true;
}
function simulate(r,dt,signal){
  if(r.outcome)return;
  r.t=Math.min(finish,r.t+dt);
  r.y+=r.vy*dt-870*dt*dt;r.vy-=1740*dt;
  if(r.y<=0){r.y=r.vy=r.jumps=0}
  r.shield=Math.max(0,r.shield-dt);
  const d=distance(r.t),warning=distance(r.t+.55);
  for(const o of r.things){
    if(o.used)continue;
    const dx=o.at-d;
    // Give a jump cue before each obstacle, independent of frame rate and speed.
    if(o.at>warning)break;
    if(o.type!=='slice'&&!o.warned&&dx>0){
      o.warned=true;signal('cue',o);
    }
    if(dx>42)continue;
    if(o.type==='slice'){
      if(Math.abs(dx)<39 && Math.abs(r.y+49-o.h)<38){
        o.used=true;r.count++;r.streak++;
        const points=r.streak%5===0?250:100;
        r.score+=points;signal('pick',o,points);
      }else if(dx< -40){o.used=true;r.streak=0}
    }else if(Math.abs(dx)<31&&r.y<o.h-9&&!r.shield){
      o.used=true;r.shield=1.08;r.hearts--;r.streak=0;signal('bump',o);
      if(r.hearts===0){r.outcome='lost';break}
    }else if(dx< -32){o.used=true;r.score+=50;signal('clear',o)}
  }
  if(r.t>=finish&&!r.outcome){r.outcome='won';r.score+=500*r.hearts}
}
let run=makeRun(), state='ready', frame=null, last=0, particles=[], best=0;
const storage='psb.riverCityRoll.best.1';
try{best=Math.max(0,Number(localStorage.getItem(storage))||0)}catch{}
const stageNow=()=>Math.min(3,Math.floor(run.t/12));
function slice(x,y,angle){
  g.save();g.translate(x,y);g.rotate(angle);
  shape('#ffce37',ink,2.8,-16,-13,16,-13,3,17,0,19,-5,9,-7,12,-10,2);
  line(ink,10,-16,-13,-5,-16,6,-16,16,-13);
  line('#ff9933',5,-16,-13,-5,-16,6,-16,16,-13);
  for(const [a,b] of [[-6,-7],[6,-6],[0,4]])oval(a,b,3.8,3.8,'#ec3834',1,'#792d37');
  g.restore()
}
function hazard(x,type){
  g.save();g.translate(x,road);
  oval(1,-1,27,5,'#19132261');
  if(type==='cone'){
    shape('#ff6029',ink,3,-17,-5,-4,-44,4,-44,17,-5);
    shape(milk,ink,1,-10,-24,-7,-32,7,-32,10,-24);
    shape(milk,ink,1,-15,-10,-12,-18,12,-18,15,-10);
    box(-21,-7,42,7,'#ff6029',2.8)
  }else{
    box(-21,-37,42,15,'#d42144',3);oval(0,-42,14,13,'#f7434f',3);
    box(-13,-39,26,35,'#e33243',3);box(-6,-59,12,7,'#fd6c63',2.6);
    box(-17,-45,34,7,'#ff6164',2.5);box(-18,-8,36,8,'#d92849',2.7);
    box(-10,-36,5,26,'#ff8a68');oval(1,-26,9,9,'#fe7155',2.5);oval(1,-26,4,4,ink)
  }
  g.restore()
}
function skate(x,y,t,still){
  oval(x,road+2,46-run.y*.1,6,'#120d1e55');
  g.save();g.translate(x,y);
  if(!still&&run.shield>0)g.globalAlpha=.62;
  if(!still)g.rotate(-run.vy*.00036+Math.sin(t*15)*.018);
  if(!still){
    for(let i=0;i<3;i++){
      const w=18+(i*9+t*116)%19;
      line(milk,2,-45,-20-i*9,-45-w,-20-i*9)
    }
  }
  if(run.shield>0){oval(0,-54,54,56,'#c2e8ff60',3,'#eafbff')}
  for(const a of [-26,26]){oval(a,-7,6,6,milk,2.8);oval(a,-7,2,2,ink)}
  line(ink,10,-44,-20,-32,-14,31,-14,44,-21);
  line('#fb79b4',5,-44,-20,-32,-14,31,-14,44,-21);
  if(sprite.complete&&sprite.naturalWidth){
    g.drawImage(sprite,-39,-108,78,92)
  }else{
    g.translate(0,-62);g.scale(1.85,1.85);slice(0,0,PI)
  }
  g.restore()
}
function draw(){
  const stage=stageNow(), still=calm(), t=run.t, dist=distance(t), px=heroX();
  if(stage!==sceneIndex)paintScene(stage);
  ctx.setTransform(scale,0,0,scale,0,0);ctx.lineJoin='round';ctx.lineCap='round';
  const offset=(1040-W)/2+(still?0:(t/12-stage-.5)*120);
  g.drawImage(scene,-offset,0,1040,350);
  const fade=1-(t-stage*12)/.36;
  if(previousScene&&fade>0&&!still){
    g.globalAlpha=fade;g.drawImage(previousScene,-(1040-W)/2-60,0,1040,350);g.globalAlpha=1
  }else previousScene=null;
  if(stage===0){
    for(let x=-(still?0:dist*.48)%74;x<W;x+=74){
      box(x,297,6,49,ink);box(x,297,2,49,'#71739a')
    }
    box(0,296,W,7,ink);box(0,296,W,2,'#f1b697');box(0,322,W,4,ink)
  }
  box(0,road,W,62,'#524864');box(0,road,W,7,milk);box(0,road+8,W,7,'#9b8198');box(0,road+14,W,4,ink);
  for(let x=-(still?0:dist)%118;x<W;x+=118){
    box(x,road,3,14,'#402f49');box(x+4,road+37,58,5,'#ffc754');box(x+7,road+35,55,2,'#ffdd8a')
  }
  if(stage===3){
    const fx=px+distance(finish)-dist;
    if(fx<W+26){box(fx-4,road-188,8,188,ink);
      for(let i=0;i<6;i++)for(let j=0;j<4;j++)box(fx+i*12,road-188+j*12,12,12,(i+j)%2?'white':ink)
    }
  }
  for(const o of run.things){
    const x=px+o.at-dist;if(x>W+42)break;
    if(o.used||x< -45)continue;
    if(o.type==='slice'){
      slice(x,road-o.h,still?-.18:Math.sin(t*5+o.at)*.21-.24);
      if(!still)star(x+18,road-o.h-16,4+2*Math.sin(t*8+o.at),'#fff')
    }else hazard(x,o.type)
  }
  skate(px,road-run.y,t,still);
  for(const p of particles){
    const age=t-p.t;if(age>.6)continue;
    g.globalAlpha=Math.min(1,(.6-age)*4);
    if(p.label)text(p.label,p.x+age*32,p.y-age*57,21,p.c,4);
    else star(p.x+p.v*age,p.y-120*age+230*age*age,5,p.c);
    g.globalAlpha=1;
  }
}
function resize(){
  if(!game.open)return;
  const size=canvas.getBoundingClientRect();
  if(!size.width||!size.height)return;
  W=Math.round(408*size.width/size.height);
  scale=Math.min(2,Math.max(1,size.height*(window.devicePixelRatio||1)/408));
  canvas.width=Math.round(W*scale);canvas.height=Math.round(408*scale);sceneIndex=-1;
  draw()
}

const action=$('action'),pause=$('pause'),sound=$('sound'),summary=$('outcome'),hint=$('hint'),status=$('status');
const progress=game.querySelector('.roll-progress');
let audio,muted=true;
function chime(...freqs){
  if(!audio||muted||document.hidden)return;
  freqs.forEach((freq,i)=>{
    const osc=audio.createOscillator(),vol=audio.createGain(),start=audio.currentTime+i*.092;
    osc.type='triangle';osc.frequency.value=freq;
    vol.gain.setValueAtTime(.0001,start);vol.gain.exponentialRampToValueAtTime(.104,start+.012);vol.gain.exponentialRampToValueAtTime(.0001,start+.18);
    osc.connect(vol).connect(audio.destination);osc.start(start);osc.stop(start+.19)
  })
}
if(!window.AudioContext)sound.hidden=true;
sound.onclick=()=>{
  audio??=new AudioContext();muted=!muted;sound.setAttribute('aria-pressed',String(!muted));
  if(muted)audio.suspend();else{audio.resume();chime(523,784)}
  action.focus({preventScroll:true})
};
function say(el,str){if(el.textContent!==str)el.textContent=str}
function hud(){
  say($('score'),String(run.score));say($('best'),String(Math.max(best,run.score)));
  const hearts='♥'.repeat(run.hearts)+'♡'.repeat(3-run.hearts);
  if($('lives').textContent!==hearts){
    $('lives').textContent=hearts;$('lives').setAttribute('aria-label',run.hearts+(run.hearts===1?' life':' lives'))
  }
  say($('stop'),stops[stageNow()]);
  const pct=String(Math.floor(run.t*100/finish));
  if(progress.getAttribute('aria-valuenow')!==pct){
    progress.setAttribute('aria-valuenow',pct);progress.firstElementChild.style.width=pct+'%'
  }
  if(state==='playing')say(hint,run.count+(run.count===1?' slice':' slices')+' · '+Math.ceil((finish-run.t)/(calm() ? .74 : 1))+'s to PSB')
}
function feedback(kind,o,points){
  if(kind==='clear')return;
  if(kind==='cue'){
    chime(262);say(status,(o.type==='cone'?'Cone':'Hydrant')+'. Jump!');return
  }
  const hit=kind==='bump',x=heroX(),y=road-(hit?100:o.h)-15;
  if(hit){chime(247,165,110);say(status,run.hearts+' lives left.')}
  else if(points===250)chime(740,880,1109);
  else chime(630+run.streak%5*72);
  if(calm())return;
  const color=hit?'#ff9bad':points===250?lime:milk;
  particles.push({label:hit?'Ouch!':'+'+points,t:run.t,x,y,c:color});
  for(let i=0;i<4;i++)particles.push({t:run.t,x:x+9*i,y:y+11*i,v:110-i*76,c:color})
}
function stopLoop(){if(frame!=null)cancelAnimationFrame(frame);frame=null}
function setState(next){
  state=next;
  const playing=state==='playing',ended=state==='lost'||state==='won';
  pause.disabled=!playing;action.textContent=({ready:'Start run',playing:'Jump!',paused:'Resume',won:'Play again',lost:'Retry'})[state];
  summary.hidden=playing||state==='ready';
  if(!playing)stopLoop();
  if(ended){
    const won=state==='won';
    if(run.score>best){best=run.score;try{localStorage.setItem(storage,String(best))}catch{}}
    if(won)chime(523,659,784,1047,1319,1568);
    say(summary.firstElementChild,won?'Made it to PSB!':'Wipeout!');
    say(summary.lastElementChild,won?'Your prize? Bragging rights.':'Even Sliz drops a slice.');
    say(hint,run.count+' slices · '+run.score+' pts');
    say(status,summary.firstElementChild.textContent+' '+hint.textContent+'. '+summary.lastElementChild.textContent);
  }else if(state==='paused'){
    say(summary.firstElementChild,'Paused');say(summary.lastElementChild,'Press Resume when you’re ready.');
    say(status,'Paused');say(hint,'Run paused')
  }else if(state==='ready'){
    say(hint,'Get Sliz to 14th & O');say(status,'')
  }else{
    say(status,stops[stageNow()]+'. Jump over obstacles.');last=performance.now();stopLoop();
    frame=requestAnimationFrame(tick)
  }
  hud();draw();
  if(game.open&&document.activeElement!==action)action.focus({preventScroll:true})
}
function tick(now){
  frame=null;
  if(!game.open||state!=='playing')return;
  const before=stageNow();
  // Fixed-size substeps prevent tunneling through cones on slow frames.
  let dt=Math.max(0,Math.min(.08,(now-last)*.001))*(calm() ? .74 : 1);last=now;
  while(dt>0&&!run.outcome){
    const step=Math.min(dt,1/120);
    simulate(run,step,feedback);dt-=step
  }
  particles=particles.filter(p=>run.t-p.t<.61);
  if(run.outcome){setState(run.outcome);return}
  if(before!==stageNow()){say(status,stops[stageNow()]);chime(659,880)}
  hud();draw();frame=requestAnimationFrame(tick)
}
function activate(){
  if(!game.open)return;
  if(state==='playing'){
    if(ollie(run))chime(run.jumps===1?370:554);
    return
  }
  if(state!=='paused'){run=makeRun();particles=[]}
  setState('playing');chime(392,523,659)
}
function hold(){
  if(state==='playing'&&game.open)setState('paused')
}
// The arcade uses the animated PSB wordmark, without triggering the network wait indicator.
const intro=$('intro'),coin=$('coin'),warning=$('warning'),frameUI=game.querySelector('.roll-frame');
const setting=$('motion'),label=setting.closest('label'),motionRow=label.parentElement;
let introTimer;
function open(){
  if(game.open)return;
  frameUI.hidden=true;
  intro.hidden=false;
  warning.hidden=true;
  coin.hidden=false;
  $('choice').append(label);
  setting.setAttribute('aria-describedby','roll-limit');
  const token=!calm() && globalThis.psbWait?.createToken?.();
  coin.replaceChildren(token || '');
  game.showModal();game.scrollTop=0;
  function showWarning(){
    if(!game.open||intro.hidden)return;
    coin.hidden=true;
    coin.replaceChildren();
    warning.hidden=false;
    $('warning-title').focus({preventScroll:true});
  }
  if(token)introTimer=setTimeout(showWarning,1450);
  else showWarning();
}
$('enter').onclick=()=>{
  if(!game.open||warning.hidden||intro.hidden)return;
  intro.hidden=true;
  motionRow.append(label);
  setting.setAttribute('aria-describedby','roll-effect');
  frameUI.hidden=false;
  game.scrollTop=0;
  run=makeRun();particles=[];resize();setState('ready');
  if(audio&&!muted)audio.resume()
};
$('exit').onclick=close;
$('skip').onclick=()=>{
  close();
  document.getElementById('menu').focus({preventScroll:true});
  location.hash='menu';
};
function close(){
  if(!game.open)return;
  clearTimeout(introTimer);coin.replaceChildren();
  stopLoop();previousScene=null;scene=null;sceneIndex=-1;game.close();
  if(location.hash==='#arcade')history.replaceState(null,'',location.pathname+location.search)
}
$('close').onclick=close;
pause.onclick=hold;
action.onclick=activate;
canvas.addEventListener('pointerdown',e=>{
  if(state==='playing'&&e.isPrimary&&e.button===0){e.preventDefault();activate()}
});
game.addEventListener('keydown',e=>{
  if(!intro.hidden||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.code==='KeyP'){
    e.preventDefault();if(!e.repeat){if(state==='paused')activate();else hold()}
  }else if(e.key==='ArrowUp'||(e.code==='Space'&&(e.target===action||e.target===game))){
    e.preventDefault();if(!e.repeat)activate()
  }
});
game.addEventListener('cancel',e=>{e.preventDefault();close()});
game.addEventListener('close',()=>{if(!game.open){stopLoop();audio?.suspend()}});
window.addEventListener('blur',hold);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){hold();audio?.suspend()}else if(game.open&&!muted)audio?.resume()
});
window.addEventListener('resize',resize);
document.addEventListener('psb-motion',()=>{if(calm())particles=[];resize()});
motion.addEventListener('change',resize);
sprite.addEventListener('load',()=>{if(game.open)draw()});
for(const entry of document.querySelectorAll('[data-arcade]')){
  entry.hidden=false;entry.addEventListener('click',open)
}
document.querySelector('.arcade-strip').hidden=false;
if(location.hash==='#arcade')open();
window.addEventListener('hashchange',()=>location.hash==='#arcade'?open():close())
})();
