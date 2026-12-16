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
function sky(stage){
  const palettes=[['#6abadf','#ffadd4','#ffe6a0'],['#988aea','#fd91ad','#ffcd63'],['#5646af','#ee83b4','#ffb380'],['#282269','#8658cf','#fc91b8']];
  const grad=g.createLinearGradient(0,0,0,234);
  palettes[stage].forEach((v,i)=>grad.addColorStop(i*.5,v));box(0,0,1040,346,grad);
  const sx=stage===2?305:216;
  oval(sx,88+stage*13,57,57,'#fff6bb44');oval(sx,88+stage*13,48,48,stage===3?'#fffce1':'#ffed88');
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
  // Sacramento's downtown beam and a few birds.
  shape('#b965ff88',null,0,757,182,737,0,778,0,766,182);
  line('#dd9aff',9,761,169,756,0);line('#f8c7ff',3,761,169,756,0);
  for(let i=0;i<3;i++){let x=321+i*26,y=[78,57,70][i];line('#392e67',2.6,x-8,y-4,x,y+1,x+8,y-5)}
}
function water(){
  box(0,238,1040,108,'#4c91b4');box(0,237,1040,7,'#425178');
  for(let i=0;i<124;i++)box(i*61%1019,247+(i*19)%83,5+i%13*2,2,i%2?'#91dbd9':'#82b0d3');
  for(let i=0;i<9;i++)box(191+i%3*5,249+i*7,56-i%2*15,3,'#ffe58f');
}
// Golden vertical-lift bridge, seen from the river walk.
function towerBridge(){
  water();
  const bright='#ffcd48', shade='#e28a3d', edge='#744755';
  for(let x=0;x<1040;x+=42){
    line(edge,6,x,210,x+21,184,x+42,210);line(bright,3,x,210,x+21,184,x+42,210)
  }
  box(0,181,1040,6,bright,2,edge);box(0,208,1040,12,shade,2,edge);box(0,208,1040,6,'#ffdc64');
  for(const x of [398,642]){
    box(x-39,221,78,40,'#ae7366',2,edge);box(x-44,218,88,10,'#f8b356',2,edge);
    for(let i=0;i<7;i++)box(x-25+i%3*6,264+i*8,47-i%3*4,3,shade);
    for(const offset of [-22,22]){
      const a=x+offset;
      box(a-9,47,18,169,bright,2.7,edge);box(a+1,49,6,164,shade);
      box(a-4,60,4,127,'#fff2a4');box(a-11,42,22,12,bright,2,edge);
      box(a-5,37,10,6,'#ffa939',1.5,edge);
    }
    box(x-35,49,70,32,bright,3,edge);box(x-25,36,50,18,shade,2,edge);
    shape(bright,edge,2,x-28,38,x-20,27,x+20,27,x+28,38);
    for(let i=-2;i<=2;i++)box(x+i*9-2,55,4,19,'#9c5e42');
    for(let i=0;i<3;i++){let y=84+i*32;line(shade,4,x-12,y,x+12,y+30);line(bright,4,x+12,y,x-12,y+30)}
    box(x-33,165,66,14,bright,2,edge);
    for(const a of [-30,29])line(edge,1.6,x+a,30,x+a,13);
    line('#faea9c',3,x-29,51,x+29,51)
  }
  for(let x=33;x<1040;x+=114){line(edge,2,x,201,x,166,x+5,162);oval(x+7,162,4,4,'#fff28c')}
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
function blocks(midtown){
  const names=midtown?['REC★RDS','MARKET','PSB','BIKES','VINYL']:['HOTEL','SALOON','OLD SAC','MERCANTILE','BOARDWALK'];
  const colors=midtown?['#8567ae','#f38879','#74bcf6','#695ec1','#dfa48a']:['#ca6153','#edaa66','#bf6b65','#e09365','#b5786d'];
  box(0,214,1040,132,'#49395c');
  for(let i=0;i<5;i++){
    let x=i*211-10,y=(i===2?98:146-i%2*21),color=colors[i];
    box(x,y,208,324-y,color,3,'#45304b');box(x-3,y-9,215,13,milk,3,'#45304b');
    box(x+3,y+5,201,5,'#42233a54');
    for(let j=0;j<5;j++){
      let a=x+15+j*38;
      box(a,y+18,24,42,'#49345c',3,milk);box(a+4,y+24,16,17,j%3?'#fbba83':'#87658d');
      line(milk,2,a+12,y+18,a+12,y+59);line(milk,2,a,y+45,a+24,y+45);
    }
    box(x+4,236,199,81,'#322641',2);
    for(let j=0;j<4;j++){box(x+16+j*45,252,34,43,'#ffc169');box(x+19+j*45,255,27,22,'#ffdc9d')}
    if(!midtown)for(let j=0;j<17;j++){box(x+j*12+5,211,4,24,'#6c363b');box(x+j*12+5,208,12,3,'#ffd690')}
    box(x+3,209,202,32,'#49304a',2);
    for(let j=0;j<13;j++)box(x+4+j*15.6,212,15.6,20,j%2?milk:midtown?'#22599d':'#b93246');
    const base=midtown&&i===2;
    box(x+9,168,190,39,base?lime:'#663553',3,'#3a2c49');
    text(names[i],x+104,188,base?32:21,base?ink:milk);
    if(base){box(x+72,244,67,73,'#1b243e',3);text('OPEN',x+105,264,16,'#ff8ba4')}
  }
  for(const x of [198,392,648,837])tree(x,310,37);
  if(midtown){
    box(687,146,8,182,'#4d394d');
    for(const [y,title] of [[136,'14th St'],[164,'O St']]){
      box(635,y,112,26,'#13594c',2,milk);text(title,691,y+14,18,'white');
    }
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
  sky(stage);
  if(stage===0)towerBridge();
  if(stage===1||stage===3)blocks(stage===3);
  if(stage===2)capitol();
  if(stage!==0){box(0,315,1040,31,'#6a5077');box(0,314,1040,7,'#edbfaa')}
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
function open(){
  if(game.open)return;
  game.showModal();game.scrollTop=0;
  run=makeRun();particles=[];resize();setState('ready');
  if(audio&&!muted)audio.resume()
}
function close(){
  if(!game.open)return;
  stopLoop();previousScene=null;scene=null;sceneIndex=-1;game.close();
  if(location.hash==='#arcade')history.replaceState(null,'',location.pathname+location.search)
}
$('close').onclick=close;
pause.onclick=hold;
action.onclick=activate;
canvas.addEventListener('pointerdown',e=>{
  if(e.isPrimary&&e.button===0){e.preventDefault();activate()}
});
game.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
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
document.addEventListener('psb-motion',resize);
motion.addEventListener('change',resize);
sprite.addEventListener('load',()=>{if(game.open)draw()});
for(const entry of document.querySelectorAll('[data-arcade]')){
  entry.hidden=false;entry.addEventListener('click',open)
}
document.querySelector('.arcade-strip').hidden=false;
if(location.hash==='#arcade')open();
window.addEventListener('hashchange',()=>location.hash==='#arcade'?open():close())
})();
