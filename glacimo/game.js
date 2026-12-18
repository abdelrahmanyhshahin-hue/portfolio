'use strict';
/* Tower Jump: Glacimo — original vertical ice-tower climber.
   Nostalgic PC feel, rebuilt for mobile: ◀ ▶ run, SPACE jump.
   Momentum is king: the faster you run, the higher you leap.
   Land 2+ floors up on consecutive jumps to stack COMBOS and flip.
   Original character: a kid climber in an ice cap — no copied assets. */
const W=420,H=720,FLOOR_H=92,GRAV=2300;
const THEMES=[
 {from:0,  name:'Glacier Dawn', sky:['#7fd4ff','#dff6ff'],far:'#bfe9ff',plat:'#8fd8f2',top:'#ffffff',accent:'#ff7847',dark:'#0a4a73'},
 {from:50, name:'Frozen Forest',sky:['#2e7d6b','#c9f2df'],far:'#9fd8bd',plat:'#6fc7a5',top:'#f4fff8',accent:'#ffd34d',dark:'#123f35'},
 {from:100,name:'Aurora Night', sky:['#101a4d','#3a2a7a'],far:'#2a3a8a',plat:'#7a8fe8',top:'#eef2ff',accent:'#5dffb0',dark:'#0b1030'},
 {from:170,name:'Crystal Cave', sky:['#2a1450','#6a2a8a'],far:'#4a2a7a',plat:'#b07fe8',top:'#f6ecff',accent:'#5de8ff',dark:'#1c0b38'},
 {from:250,name:'Sunset Peaks', sky:['#ff9a5c','#ffd9a0'],far:'#ffb37a',plat:'#e8a07f',top:'#fff6ec',accent:'#ff4d6d',dark:'#5a2a1c'},
 {from:350,name:'Cosmic Ice',   sky:['#050818','#1c2a5a'],far:'#16224d',plat:'#5c7fe8',top:'#e8f2ff',accent:'#ffd34d',dark:'#04060f'},
 {from:500,name:'Golden Crown', sky:['#8a5a00','#ffd34d'],far:'#e8b84d',plat:'#f2c94d',top:'#fffbe8',accent:'#ff7847',dark:'#4a3200'}
];
function themeFor(floor){let t=THEMES[0];for(const x of THEMES)if(floor>=x.from)t=x;return t;}
const CHARACTERS=[
 {id:'glacimo',name:'Glacimo',face:'🧢',unlock:'free',cap:'#19b5e6',scarf:'#ff7847',suit:'#1463a8',skin:'#f2b98a'},
 {id:'owl',name:'Snowy Cap',face:'🦉',unlock:'ad',cap:'#eef2ff',scarf:'#7a8fe8',suit:'#5a6ab8',skin:'#e8a878'},
 {id:'fox',name:'Frost Fox Cap',face:'🦊',unlock:1500,cap:'#ff8a3d',scarf:'#ffd34d',suit:'#b85a1c',skin:'#f2b98a'},
 {id:'seal',name:'Aurora Cap',face:'🌌',unlock:3500,cap:'#5dffb0',scarf:'#b07fe8',suit:'#2a7a6b',skin:'#c98a5e'},
 {id:'bear',name:'Crystal Cap',face:'💎',unlock:7500,cap:'#5de8ff',scarf:'#ffffff',suit:'#3a5ab8',skin:'#8a5a3d'},
 {id:'gold',name:'Golden Cap',face:'👑',unlock:15000,cap:'#ffd34d',scarf:'#ff4d6d',suit:'#8a5a00',skin:'#f2b98a'}
];
const COIN_PACK={price:8.99,coins:8000,id:'glacimo_coins_8000'};
const BOOST={minutes:15,perDay:3,bonusCap:250};
function defaultEconomy(){return{coins:0,unlocked:['glacimo'],selected:'glacimo',boostDay:'',boostUses:0,boostUntil:0,boostBonus:0,best:0};}
function jumpVelocity(speed){return 830+Math.min(520,Math.abs(speed)*0.78);}
function runCoinReward(floor,comboScore){return Math.floor(floor/2)+Math.floor(comboScore/50);}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function makePlatform(i,rng,prevCenter){
 if(i===0)return{floor:0,x:0,y:0,w:W,type:'ground',coin:false};
 const shrink=Math.min(86,i*0.16),w=Math.max(94,212-shrink-rng()*30);
 let x=26+rng()*(W-52-w);
 if(prevCenter!=null){const c=Math.max(26+w/2,Math.min(W-26-w/2,prevCenter+(rng()*2-1)*185));x=c-w/2;}
 let type='ice';
 if(i>150&&rng()<0.16)type='crumble';else if(i>75&&rng()<0.20)type='moving';else if(i>35&&rng()<0.18)type='slick';
 return{floor:i,x,y:-i*FLOOR_H,w,type,coin:rng()<0.22,coinTaken:false,phase:rng()*6.28,baseX:x,gone:0};
}
function createGame(seed){
 const rng=mulberry32(seed||12345),platforms=[];
 for(let i=0;i<40;i++){const prev=platforms[platforms.length-1];platforms.push(makePlatform(i,rng,prev?prev.x+prev.w/2:null));}
 return{rng,platforms,nextFloor:40,time:0,started:false,over:false,
  player:{x:W/2,y:0,vx:0,vy:0,face:1,grounded:true,ground:platforms[0],coyote:0,buffer:0,rot:0,flip:0,squash:0,runPhase:0},
  camY:-620,floor:0,maxFloor:0,combo:0,bestCombo:0,comboScore:0,score:0,runCoins:0,
  jumpStartFloor:0,wasJump:false,events:[],lastTheme:'Glacier Dawn'};
}
function ensurePlatforms(s){
 while(s.nextFloor<s.maxFloor+42){const prev=s.platforms[s.platforms.length-1];s.platforms.push(makePlatform(s.nextFloor,s.rng,prev?prev.x+prev.w/2:null));s.nextFloor++;}
 if(s.platforms.length>140)s.platforms=s.platforms.filter(p=>p.y<s.camY+H+260);
}
function step(s,input,dt){
 if(s.over)return s;dt=Math.min(dt,1/30);s.time+=dt;const p=s.player;
 if(input.jumpPressed){p.buffer=0.13;if(!s.started)s.started=true;}
 else p.buffer=Math.max(0,p.buffer-dt);
 const dir=(input.right?1:0)-(input.left?1:0);
 if(dir){p.face=dir;const acc=p.grounded?2700:1750;p.vx+=dir*acc*dt;}
 else if(p.grounded){const f=(p.ground&&p.ground.type==='slick')?0.55:2.6;p.vx*=Math.exp(-f*dt);if(Math.abs(p.vx)<4)p.vx=0;}
 p.vx=Math.max(-450,Math.min(450,p.vx));
 if(p.grounded)p.coyote=0.10;else p.coyote=Math.max(0,p.coyote-dt);
 if(p.buffer>0&&(p.grounded||p.coyote>0)){
   const sp=Math.abs(p.vx);p.vy=-jumpVelocity(sp);p.grounded=false;p.ground=null;p.coyote=0;p.buffer=0;
   s.jumpStartFloor=s.floor;s.wasJump=true;p.squash=-0.35;
   p.flip=s.combo>=2?p.face:0;p.rot=0;
   s.events.push({type:'jump',speed:sp,combo:s.combo,x:p.x,y:p.y});
 }
 if(!p.grounded){
   p.vy+=GRAV*dt;if(!input.jumpHeld&&p.vy<-520)p.vy+=GRAV*1.15*dt;
   p.vy=Math.min(p.vy,1350);
   if(p.flip)p.rot+=p.flip*dt*7.5;
 }
 const prevY=p.y;
 if(p.grounded&&p.ground&&p.ground.type==='moving'){p.x+=Math.cos(s.time*1.5+p.ground.phase)*46*dt;}
 p.x+=p.vx*dt;p.y+=p.vy*dt;
 if(p.x<30){p.x=30;if(p.vx<0){p.vx=-p.vx*0.92;p.face=1;s.events.push({type:'wall',x:p.x,y:p.y});}}
 if(p.x>W-30){p.x=W-30;if(p.vx>0){p.vx=-p.vx*0.92;p.face=-1;s.events.push({type:'wall',x:p.x,y:p.y});}}
 p.runPhase+=Math.abs(p.vx)*dt*0.045;p.squash*=Math.exp(-10*dt);
 /* landing */
 let landed=null;
 if(p.vy>=0){
   for(const pl of s.platforms){
     if(pl.gone>0)continue;
     const px=pl.type==='moving'?pl.baseX+Math.sin(s.time*1.5+pl.phase)*30:pl.x;pl.drawX=px;
     if(prevY<=pl.y+2&&p.y>=pl.y&&p.x>px-12&&p.x<px+pl.w+12){if(!landed||pl.y<landed.y)landed=pl;}
   }
 }
 if(landed){
   const impact=p.vy;p.y=landed.y;p.vy=0;
   if(!p.grounded){
     p.squash=Math.min(0.5,impact/2200);p.rot=0;p.flip=0;
     const delta=landed.floor-s.jumpStartFloor;
     if(s.wasJump&&delta>=2){
       s.combo++;s.bestCombo=Math.max(s.bestCombo,s.combo);
       const pts=delta*10*s.combo;s.comboScore+=pts;s.score+=pts;
       s.events.push({type:'combo',combo:s.combo,delta,pts,x:p.x,y:p.y});
     }else if(s.wasJump&&s.combo>0){
       s.events.push({type:'comboEnd',combo:s.combo,x:p.x,y:p.y});s.combo=0;
     }
     s.wasJump=false;
     s.events.push({type:'land',impact,x:p.x,y:p.y});
   }
   p.grounded=true;p.ground=landed;s.floor=landed.floor;
   if(landed.type==='crumble'&&landed.floor>0&&!landed.fallIn){landed.fallIn=0.6;s.events.push({type:'crumble',x:p.x,y:p.y});}
   if(landed.coin&&!landed.coinTaken){landed.coinTaken=true;s.runCoins++;s.events.push({type:'coin',x:p.x,y:p.y-46});}
 }else if(p.grounded){
   const g=p.ground;
   const gx=g?(g.type==='moving'?g.baseX+Math.sin(s.time*1.5+g.phase)*30:g.x):0;
   if(!g||p.x<gx-14||p.x>gx+g.w+14||g.gone>0){p.grounded=false;p.ground=null;s.wasJump=false;s.jumpStartFloor=s.floor;}
   else p.y=g.y;
 }
 for(const pl of s.platforms){if(pl.fallIn>0){pl.fallIn-=dt;if(pl.fallIn<=0)pl.gone=999;}}
 if(s.floor>s.maxFloor){s.maxFloor=s.floor;s.score=Math.max(s.score,s.maxFloor*10+s.comboScore);
   const th=themeFor(s.maxFloor);if(th.name!==s.lastTheme){s.lastTheme=th.name;s.events.push({type:'theme',name:th.name});}}
 ensurePlatforms(s);
 /* camera: follow up + relentless auto-scroll that speeds up */
 const cap=-(s.maxFloor+7)*FLOOR_H;
 const target=Math.max(p.y-455,cap);if(target<s.camY)s.camY+=(target-s.camY)*Math.min(1,dt*7);
 if(s.started&&s.time>4){const sp=Math.min(160,11+s.maxFloor*0.45);s.camY-=sp*dt;}
 if(p.y-60>s.camY+H){s.over=true;s.events.push({type:'over',floor:s.maxFloor});}
 return s;
}
if(typeof module!=='undefined')module.exports={W,H,FLOOR_H,THEMES,themeFor,CHARACTERS,COIN_PACK,BOOST,defaultEconomy,jumpVelocity,runCoinReward,makePlatform,createGame,step,mulberry32};

/* ---------- Browser UI ---------- */
if(typeof document!=='undefined'){
const $=id=>document.getElementById(id),cv=$('game'),ctx=cv.getContext('2d');
let eco;try{eco=Object.assign(defaultEconomy(),JSON.parse(localStorage.getItem('glacimo-economy-v1')||'{}'));}catch(e){eco=defaultEconomy();}
if(!eco.unlocked.includes('glacimo'))eco.unlocked.push('glacimo');
const saveEco=()=>localStorage.setItem('glacimo-economy-v1',JSON.stringify(eco));
let lang='en',sound=true,state=createGame((Math.random()*1e9)|0),running=false,last=performance.now();
const input={left:false,right:false,jumpHeld:false,jumpPressed:false};
let particles=[],popups=[],shake=0;
const char=()=>CHARACTERS.find(c=>c.id===eco.selected)||CHARACTERS[0];
/* --- synthesized sounds: jump pitch climbs with the combo --- */
let AC=null;function ac(){if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC;}
function tone(f0,f1,dur,type,vol){if(!sound)return;try{const a=ac(),o=a.createOscillator(),g=a.createGain();
 o.type=type||'sine';o.frequency.setValueAtTime(f0,a.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),a.currentTime+dur);
 g.gain.setValueAtTime(vol||0.16,a.currentTime);g.gain.exponentialRampToValueAtTime(0.001,a.currentTime+dur);
 o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+dur);}catch(e){}}
function noise(dur,vol,freq){if(!sound)return;try{const a=ac(),n=a.sampleRate*dur,buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const src=a.createBufferSource();src.buffer=buf;
 const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=freq||900;const g=a.createGain();g.gain.value=vol||0.12;
 src.connect(f).connect(g).connect(a.destination);src.start();}catch(e){}}
const sfx={
 jump:e=>{const base=380+Math.min(500,e.speed)+e.combo*45;tone(base,base*1.9,0.16,'sine',0.15);noise(0.08,0.05,1400);},
 land:e=>{if(e.impact>500){tone(150,60,0.12,'triangle',0.14);noise(0.07,0.07,500);}},
 wall:()=>tone(240,180,0.07,'square',0.05),
 coin:()=>{tone(990,990,0.07,'sine',0.12);setTimeout(()=>tone(1320,1320,0.12,'sine',0.12),60);},
 combo:e=>{tone(520+e.combo*70,780+e.combo*90,0.18,'triangle',0.17);noise(0.16,0.08,2200);},
 comboEnd:()=>tone(420,240,0.18,'triangle',0.08),
 theme:()=>{[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,f,0.22,'triangle',0.13),i*95));},
 over:()=>tone(500,90,0.7,'sawtooth',0.10)
};
function burst(x,y,n,col,sp){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=(sp||120)*(0.3+Math.random());
 particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,life:0.55+Math.random()*0.4,t:0,col,r:2+Math.random()*3});}}
function popup(x,y,txt,col){popups.push({x,y,txt,col:col||'#ffd34d',t:0});}
function handleEvents(){
 for(const e of state.events){
  if(sfx[e.type])sfx[e.type](e);
  if(e.type==='land'&&e.impact>650)burst(e.x,e.y,12,'#ffffff',150);
  if(e.type==='jump')burst(e.x,e.y,7,'#dff6ff',90);
  if(e.type==='coin'){burst(e.x,e.y,10,'#ffd34d',110);popup(e.x,e.y-14,'+1 🪙');}
  if(e.type==='combo'){popup(e.x,e.y-70,'COMBO ×'+e.combo+'  +'+e.pts);burst(e.x,e.y-30,16,'#ffd34d',190);if(e.combo>=4)shake=5;}
  if(e.type==='comboEnd')popup(e.x,e.y-70,'combo ×'+e.combo+' done','#bfe9ff');
  if(e.type==='theme')popup(W/2,state.camY+210,'✨ '+e.name,'#ffffff');
  if(e.type==='over')gameOver();
 }
 state.events.length=0;
}
function start(){state=createGame((Math.random()*1e9)|0);particles=[];popups=[];running=true;
 $('startOverlay').classList.add('hidden');$('overOverlay').classList.add('hidden');ac();}
function gameOver(){running=false;
 const reward=runCoinReward(state.maxFloor,state.comboScore)+state.runCoins;
 const boosted=Date.now()<eco.boostUntil;let bonus=0;
 if(boosted){bonus=Math.min(reward,BOOST.bonusCap-eco.boostBonus);eco.boostBonus+=bonus;}
 eco.coins+=reward+bonus;eco.best=Math.max(eco.best,state.maxFloor);saveEco();
 $('overStats').textContent=(lang==='ar'?'وصلت للدور ':'You reached floor ')+state.maxFloor+
  ' · '+(lang==='ar'?'أفضل كومبو ×':'best combo ×')+state.bestCombo+
  ' · +'+(reward+bonus)+' 🪙'+(bonus?' (x2!)':'')+
  ' · '+(lang==='ar'?'الأفضل ':'best ')+eco.best;
 $('overOverlay').classList.remove('hidden');updateHud();}
/* --- drawing --- */
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function draw(){
 const th=themeFor(state.maxFloor),cam=state.camY;
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,th.sky[0]);g.addColorStop(1,th.sky[1]);
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.save();if(shake>0){ctx.translate((Math.random()-0.5)*shake,(Math.random()-0.5)*shake);shake*=0.85;if(shake<0.4)shake=0;}
 /* parallax peaks + stars/snow dots (deterministic by row) */
 ctx.fillStyle=th.far;
 for(let i=0;i<7;i++){const row=Math.floor(-cam/260)+i,r=mulberry32(row*7919)();
  const y=((row*260+cam*0.45)%(H+260)+H+260)%(H+260)-130,x=r*W;
  ctx.beginPath();ctx.moveTo(x-120,y+130);ctx.lineTo(x,y-70-r*60);ctx.lineTo(x+120,y+130);ctx.closePath();ctx.globalAlpha=0.5;ctx.fill();ctx.globalAlpha=1;
  ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(x-26,y-34-r*60);ctx.lineTo(x,y-70-r*60);ctx.lineTo(x+26,y-34-r*60);ctx.lineTo(x+10,y-22-r*60);ctx.lineTo(x-10,y-22-r*60);ctx.closePath();ctx.fill();ctx.fillStyle=th.far;}
 if(state.maxFloor>=100){ctx.strokeStyle='#5dffb088';ctx.lineWidth=16;ctx.lineCap='round';
  for(let k=0;k<2;k++){ctx.beginPath();for(let x=0;x<=W;x+=20){const y=90+k*46+Math.sin(x*0.02+state.time*0.7+k*2)*22;x?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();}}
 /* side ice walls */
 for(const wx of[0,W-18]){ctx.fillStyle=th.dark;ctx.fillRect(wx,0,18,H);
  ctx.fillStyle='#ffffff33';for(let y=-((cam%46)+46)%46;y<H;y+=46)ctx.fillRect(wx+2,y,14,3);}
 /* platforms */
 for(const pl of state.platforms){
  const y=pl.y-cam;if(y<-40||y>H+40)continue;
  const x=pl.type==='moving'?pl.baseX+Math.sin(state.time*1.5+pl.phase)*30:pl.x;
  if(pl.gone>0&&Math.floor(state.time*14)%2)continue;
  ctx.fillStyle='rgba(0,0,0,0.18)';rr(x+3,y+7,pl.w,16,8);ctx.fill();
  ctx.fillStyle=pl.type==='crumble'?'#c9a0e8':pl.type==='slick'?'#bdf1ff':th.plat;rr(x,y,pl.w,17,8);ctx.fill();
  ctx.fillStyle=th.top;rr(x,y-3,pl.w,9,5);ctx.fill();
  ctx.fillStyle=th.accent;ctx.font='bold 10px system-ui';ctx.textAlign='center';
  if(pl.floor>0&&pl.floor%10===0)ctx.fillText(pl.floor,x+pl.w/2,y+14);
  if(pl.coin&&!pl.coinTaken){const bob=Math.sin(state.time*4+pl.phase)*3,cx=x+pl.w/2,cy=y-20+bob;
   ctx.fillStyle='#ffd34d';ctx.beginPath();ctx.ellipse(cx,cy,Math.abs(Math.sin(state.time*3+pl.phase))*8+2,10,0,0,6.29);ctx.fill();
   ctx.strokeStyle='#c79a1e';ctx.lineWidth=2;ctx.stroke();}
 }
 drawPlayer(th,cam);
 /* particles + popups */
 for(const pt of particles){ctx.globalAlpha=Math.max(0,1-pt.t/pt.life);ctx.fillStyle=pt.col;
  ctx.beginPath();ctx.arc(pt.x,pt.y-cam,pt.r,0,6.29);ctx.fill();}
 ctx.globalAlpha=1;ctx.textAlign='center';
 for(const pp of popups){ctx.globalAlpha=Math.max(0,1-pp.t/1.4);ctx.font='900 21px system-ui';
  ctx.strokeStyle='#02182b';ctx.lineWidth=4;const y=pp.y-cam-pp.t*46;
  ctx.strokeText(pp.txt,pp.x,y);ctx.fillStyle=pp.col;ctx.fillText(pp.txt,pp.x,y);}
 ctx.globalAlpha=1;ctx.restore();
 /* falling snow */
 ctx.fillStyle='#ffffffcc';
 for(let i=0;i<46;i++){const sx=(i*97+state.time*(14+i%5*7))%W,sy=(i*61+state.time*(38+i%7*11))%(H+10)-5;
  ctx.beginPath();ctx.arc(sx,sy,1.4+(i%3),0,6.29);ctx.fill();}
}
function drawPlayer(th,cam){
 const p=state.player,c=char(),y=p.y-cam;
 ctx.save();ctx.translate(p.x,y);
 /* shadow on ground platform */
 ctx.fillStyle='rgba(0,0,0,0.22)';ctx.beginPath();ctx.ellipse(0,3,17,5,0,0,6.29);ctx.fill();
 ctx.rotate(p.rot);ctx.scale(p.face*(1+p.squash*0.5),1-p.squash*0.55);
 const air=!p.grounded,run=p.grounded&&Math.abs(p.vx)>25;
 const legSwing=run?Math.sin(p.runPhase)*11:air?7:0;
 const armSwing=run?Math.sin(p.runPhase+3.14)*9:air?-13:2;
 ctx.lineCap='round';
 /* scarf trail */
 ctx.strokeStyle=c.scarf;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-4,-34);
 ctx.quadraticCurveTo(-20-Math.abs(p.vx)*0.03,-30+Math.sin(state.time*9)*3,-30-Math.abs(p.vx)*0.05,-24+Math.sin(state.time*11)*4);ctx.stroke();
 /* legs + boots */
 ctx.strokeStyle='#22304d';ctx.lineWidth=8;
 ctx.beginPath();ctx.moveTo(-3,-16);ctx.lineTo(-3+legSwing,-2);ctx.stroke();
 ctx.beginPath();ctx.moveTo(4,-16);ctx.lineTo(4-legSwing,-2);ctx.stroke();
 ctx.fillStyle='#ff7847';
 ctx.beginPath();ctx.ellipse(-1+legSwing,-2,7,4,0,0,6.29);ctx.fill();
 ctx.beginPath();ctx.ellipse(6-legSwing,-2,7,4,0,0,6.29);ctx.fill();
 /* suit body */
 ctx.fillStyle=c.suit;rr(-13,-42,27,29,10);ctx.fill();
 ctx.fillStyle='#ffffff';ctx.fillRect(-1,-42,4,29);
 /* arms + gloves */
 ctx.strokeStyle=c.suit;ctx.lineWidth=8;
 ctx.beginPath();ctx.moveTo(-9,-36);ctx.lineTo(-15+armSwing,-22);ctx.stroke();
 ctx.beginPath();ctx.moveTo(11,-36);ctx.lineTo(17-armSwing,-22);ctx.stroke();
 ctx.fillStyle=c.scarf;
 ctx.beginPath();ctx.arc(-15+armSwing,-21,5.5,0,6.29);ctx.fill();
 ctx.beginPath();ctx.arc(17-armSwing,-21,5.5,0,6.29);ctx.fill();
 /* head */
 ctx.fillStyle=c.skin;ctx.beginPath();ctx.arc(2,-52,13,0,6.29);ctx.fill();
 ctx.fillStyle='#22304d';ctx.beginPath();ctx.arc(8,-53,2.1,0,6.29);ctx.fill();
 ctx.strokeStyle='#a85a2a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(7,-47,4.5,0.15,1.5);ctx.stroke();
 ctx.fillStyle='#ff9a9a88';ctx.beginPath();ctx.arc(11,-48,3.4,0,6.29);ctx.fill();
 /* THE ICE CAP — original design: crystal-blue cap, snow brim, pom-pom */
 ctx.fillStyle=c.cap;ctx.beginPath();ctx.arc(1,-56,14,Math.PI,0);ctx.closePath();ctx.fill();
 ctx.fillStyle='#ffffff';rr(-13,-59,29,7,4);ctx.fill();           /* snowy band */
 ctx.fillStyle=c.cap;rr(6,-57,17,5,3);ctx.fill();                 /* brim forward */
 ctx.fillStyle='#dff6ff';ctx.beginPath();ctx.arc(1,-72,6,0,6.29);ctx.fill(); /* pom-pom */
 ctx.strokeStyle='#ffffffaa';ctx.lineWidth=2;ctx.beginPath();ctx.arc(-4,-63,5,3.4,5.2);ctx.stroke();
 ctx.restore();
 /* speed lines */
 if(Math.abs(p.vx)>330||p.vy<-900){ctx.strokeStyle='#ffffff77';ctx.lineWidth=3;ctx.lineCap='round';
  for(let i=0;i<3;i++){const ly=y-14-i*16;ctx.beginPath();ctx.moveTo(p.x-p.face*24,ly);ctx.lineTo(p.x-p.face*(52+Math.abs(p.vx)*0.06),ly);ctx.stroke();}}
}
function updateHud(){
 $('floorPill').textContent='🏔️ '+state.maxFloor;
 $('combo').textContent='COMBO ×'+state.combo;
 $('combo').style.transform=state.combo>=3?'scale(1.14)':'scale(1)';
 $('coinPill').textContent='🪙 '+(eco.coins+state.runCoins);
 $('themeTag').textContent=themeFor(state.maxFloor).name;
}
function frame(now){
 const dt=Math.min(0.05,(now-last)/1000);last=now;
 if(running){step(state,input,dt);input.jumpPressed=false;handleEvents();}
 for(const pt of particles){pt.t+=dt;pt.x+=pt.vx*dt;pt.y+=pt.vy*dt;pt.vy+=420*dt;}
 particles=particles.filter(p=>p.t<p.life);
 for(const pp of popups)pp.t+=dt;popups=popups.filter(p=>p.t<1.4);
 draw();updateHud();requestAnimationFrame(frame);
}
/* --- controls: arrows + space (PC nostalgia), touch buttons --- */
function pressJump(){if(!running){start();}input.jumpPressed=true;input.jumpHeld=true;}
addEventListener('keydown',e=>{
 if(e.repeat)return;
 if(e.code==='ArrowLeft'||e.code==='KeyA'){input.left=true;e.preventDefault();}
 if(e.code==='ArrowRight'||e.code==='KeyD'){input.right=true;e.preventDefault();}
 if(e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW'){pressJump();e.preventDefault();}
});
addEventListener('keyup',e=>{
 if(e.code==='ArrowLeft'||e.code==='KeyA')input.left=false;
 if(e.code==='ArrowRight'||e.code==='KeyD')input.right=false;
 if(e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW')input.jumpHeld=false;
});
function bindBtn(id,on,off){const b=$(id);
 const startE=e=>{e.preventDefault();b.classList.add('on');on();};
 const endE=e=>{e.preventDefault();b.classList.remove('on');off();};
 b.addEventListener('pointerdown',startE);b.addEventListener('pointerup',endE);
 b.addEventListener('pointerleave',endE);b.addEventListener('pointercancel',endE);}
bindBtn('btnLeft',()=>input.left=true,()=>input.left=false);
bindBtn('btnRight',()=>input.right=true,()=>input.right=false);
bindBtn('btnJump',pressJump,()=>input.jumpHeld=false);
cv.addEventListener('pointerdown',e=>{if(running)pressJump();});
cv.addEventListener('pointerup',()=>input.jumpHeld=false);
$('startBtn').onclick=start;$('againBtn').onclick=start;
$('soundBtn').onclick=()=>{sound=!sound;$('soundBtn').textContent=sound?'🔊 Sound on':'🔇 Sound off';};
$('langBtn').onclick=()=>{lang=lang==='en'?'ar':'en';
 $('sub').textContent=lang==='ar'?'اجري بسرعة. اقفز أعلى. اجمع الكومبو. ما تقعش!':'Run fast. Jump higher. Stack combos. Don\'t fall.';
 $('langBtn').textContent=lang==='ar'?'English':'العربية';document.dir=lang==='ar'?'rtl':'ltr';};
/* --- shop / economy (same rules as before) --- */
function today(){return new Date().toISOString().slice(0,10);}
function renderShop(){
 $('wallet').textContent='🪙 '+eco.coins+' coins · best floor '+eco.best;
 $('chars').innerHTML=CHARACTERS.map(c=>{
  const owned=eco.unlocked.includes(c.id),sel=eco.selected===c.id;
  const label=sel?'Selected':owned?'Select':c.unlock==='ad'?'📺 Watch ad':'🪙 '+c.unlock.toLocaleString();
  return '<div class="char'+(sel?' sel':'')+'"><span class="face">'+c.face+'</span><div><b>'+c.name+'</b><small>'+
   (c.unlock==='free'?'Free starter':c.unlock==='ad'?'Unlock with 1 rewarded ad':c.unlock.toLocaleString()+' coins')+
   '</small></div><button data-char="'+c.id+'">'+label+'</button></div>';}).join('');
 document.querySelectorAll('[data-char]').forEach(b=>b.onclick=()=>pickChar(b.dataset.char));
 if(eco.boostDay!==today()){eco.boostDay=today();eco.boostUses=0;}
 const left=BOOST.perDay-eco.boostUses,active=Date.now()<eco.boostUntil;
 $('boostInfo').textContent=active?'ACTIVE — x2 coins now!':'x2 coins for '+BOOST.minutes+' min · '+left+'/'+BOOST.perDay+' left today';
 $('boostBtn').disabled=active||left<=0;$('boostBtn').textContent=active?'Active':'📺 Watch ad';
}
function fakeAd(done){const b=$('boostBtn');let n=3;b.disabled=true;b.textContent='📺 Ad… '+n;
 const iv=setInterval(()=>{n--;if(n<=0){clearInterval(iv);done();renderShop();}else b.textContent='📺 Ad… '+n;},700);}
function pickChar(id){const c=CHARACTERS.find(x=>x.id===id);
 if(eco.unlocked.includes(id)){eco.selected=id;saveEco();renderShop();return;}
 if(c.unlock==='ad'){fakeAd(()=>{eco.unlocked.push(id);eco.selected=id;saveEco();tone(784,1046,0.25,'triangle',0.15);});return;}
 if(eco.coins>=c.unlock){eco.coins-=c.unlock;eco.unlocked.push(id);eco.selected=id;saveEco();renderShop();}
 else popup(W/2,state.camY+300,'Need '+(c.unlock-eco.coins)+' more 🪙','#ff9a9a');}
$('boostBtn').onclick=()=>fakeAd(()=>{eco.boostUses++;eco.boostUntil=Date.now()+BOOST.minutes*60000;eco.boostBonus=0;saveEco();});
$('packBtn').onclick=()=>{eco.coins+=COIN_PACK.coins;saveEco();renderShop();tone(990,1320,0.25,'triangle',0.15);};
document.querySelectorAll('[data-shop]').forEach(b=>b.onclick=()=>{renderShop();$('shop').classList.remove('hidden');});
$('closeShop').onclick=()=>$('shop').classList.add('hidden');
updateHud();requestAnimationFrame(frame);
}
