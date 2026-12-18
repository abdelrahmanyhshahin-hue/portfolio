'use strict';
/* Tower Jump: Glacimo — original vertical ice-tower climber.
   Nostalgic PC feel, rebuilt for mobile: ◀ ▶ run, SPACE jump.
   Momentum is king: the faster you run, the higher you leap.
   Land 2+ floors up on consecutive jumps to stack COMBOS and flip.
   Original character: a kid climber in an ice cap — no copied assets. */
let W=800;const H=450,FLOOR_H=84,GRAV=2300;
const BUILD='v9-swapped-controls-20261218';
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
function jumpVelocity(speed){return 780+Math.min(430,Math.abs(speed)*0.92);}
function runCoinReward(floor,comboScore){return Math.floor(floor/2)+Math.floor(comboScore/50);}
function comboNeed(floor){return floor<30?1:2;}
function comboWindow(floor){return floor<30?6:floor<80?3.5:floor<150?2.4:1.7;}
function windFor(floor,time){if(floor<180)return 0;const gust=Math.sin(time*0.55+floor*0.08);return Math.abs(gust)<0.35?0:Math.sign(gust)*Math.min(210,70+(floor-180)*0.45)*Math.abs(gust);}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function makePlatform(i,rng,prevCenter){
 if(i===0)return{floor:0,x:0,y:0,w:W,type:'ground',coin:false};
 const early=i<=25,shrink=Math.min(120,Math.max(0,i-25)*0.28),w=early?Math.max(300,390-i*3-rng()*25):Math.max(130,300-shrink-rng()*40);
 let x=26+rng()*(W-52-w);
 if(prevCenter!=null){const c=Math.max(26+w/2,Math.min(W-26-w/2,prevCenter+(rng()*2-1)*(i<=25?150:i<=50?230:300)));x=c-w/2;}
 let type='ice';
 if(i>135&&rng()<0.16)type='crumble';else if(i>85&&rng()<0.20)type='moving';else if(i>55&&rng()<0.18)type='slick';
 const obstacle=i>=120&&type==='ice'&&rng()<Math.min(0.34,0.14+(i-120)*0.0007)?'spikes':null;
 const obstacleW=obstacle?Math.min(74,Math.max(42,w*0.28)):0;
 const obstacleX=obstacle?18+rng()*Math.max(1,w-obstacleW-36):0;
 return{floor:i,x,y:-i*FLOOR_H,w,type,coin:rng()<0.22,coinTaken:false,phase:rng()*6.28,baseX:x,gone:0,obstacle,obstacleX,obstacleW,spikeCooldown:0};
}
function createGame(seed){
 const rng=mulberry32(seed||12345),platforms=[];
 for(let i=0;i<40;i++){const prev=platforms[platforms.length-1];platforms.push(makePlatform(i,rng,prev?prev.x+prev.w/2:null));}
 return{rng,platforms,nextFloor:40,time:0,started:false,over:false,
  player:{x:W/2,y:0,visY:0,vx:0,vy:0,face:1,grounded:true,ground:platforms[0],coyote:0,buffer:0,rot:0,flip:0,squash:0,squashV:0,runPhase:0,hold:0,holdDir:0,visLean:0,visSquash:0,stun:0},
  camY:-360,floor:0,maxFloor:0,combo:0,bestCombo:0,comboScore:0,score:0,runCoins:0,
  jumpStartFloor:0,wasJump:false,comboTimer:0,wind:0,events:[],lastTheme:'Glacier Dawn'};
}
function ensurePlatforms(s){
 while(s.nextFloor<s.maxFloor+42){const prev=s.platforms[s.platforms.length-1];s.platforms.push(makePlatform(s.nextFloor,s.rng,prev?prev.x+prev.w/2:null));s.nextFloor++;}
 if(s.platforms.length>140)s.platforms=s.platforms.filter(p=>p.y<s.camY+H+260);
}
function step(s,input,dt){
 if(s.over)return s;dt=Math.min(dt,1/30);s.time+=dt;const p=s.player;
 if(input.jumpPressed){p.buffer=0.13;if(!s.started)s.started=true;}
 else p.buffer=Math.max(0,p.buffer-dt);
 const axis=Math.max(-1,Math.min(1,typeof input.axis==='number'?input.axis:((input.right?1:0)-(input.left?1:0))));
 let dir=Math.abs(axis)<0.08?0:Math.sign(axis);const mag=Math.abs(axis);
 p.stun=Math.max(0,(p.stun||0)-dt);if(p.stun>0)dir=0;
 s.wind=windFor(s.maxFloor,s.time);
 if(s.combo>0&&p.grounded){s.comboTimer-=dt;if(s.comboTimer<=0){s.events.push({type:'comboEnd',combo:s.combo,x:p.x,y:p.y});s.combo=0;}}
 /* TOUCH FEEL (owner-tuned): a tiny tap = a tiny step. Speed only
    builds the LONGER you hold: acceleration starts feather-light and
    ramps up over ~0.6s of holding. Release = near-instant soft stop.
    Turning brakes firmly. This is hold-time based, not instant. */
 const maxRun=(p.grounded?445:460)*(0.10+0.90*mag);
 if(dir){
   if(p.holdDir!==dir){p.hold=0;p.holdDir=dir;}
   p.hold+=dt;p.face=dir;
   const turning=p.vx*dir<0;
   if(turning){p.vx+=dir*3200*dt;if(p.vx*dir>0)p.vx=dir*Math.min(Math.abs(p.vx),40);}
   else{
     const ramp=Math.min(1,p.hold/0.45);
     const accel=((p.grounded?260:620)+(p.grounded?5200:2100)*ramp*ramp)*(0.12+1.05*mag*mag);
     p.vx+=dir*accel*dt;
     if(Math.abs(p.vx)>maxRun)p.vx+=(dir*maxRun-p.vx)*Math.min(1,dt*10);
   }
 }else{
   p.hold=0;p.holdDir=0;
   if(p.grounded){
     const f=(p.ground&&p.ground.type==='slick')?3.2:17;
     p.vx*=Math.exp(-f*dt);if(Math.abs(p.vx)<5)p.vx=0;
   }else p.vx*=Math.exp(-0.30*dt);
 }
 if(s.wind)p.vx+=s.wind*dt*(p.grounded?0.35:1);
 p.vx=Math.max(-500,Math.min(500,p.vx));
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
 if(p.x<30){p.x=30;if(p.vx<0){p.vx=-p.vx*0.35;p.face=1;s.events.push({type:'wall',x:p.x,y:p.y});}}
 if(p.x>W-30){p.x=W-30;if(p.vx>0){p.vx=-p.vx*0.35;p.face=-1;s.events.push({type:'wall',x:p.x,y:p.y});}}
 p.runPhase+=Math.abs(p.vx)*dt*0.045;
 p.squashV+=(-p.squash*190-p.squashV*13)*dt;p.squash+=p.squashV*dt;
 p.visLean+=((Math.max(-0.30,Math.min(0.30,p.vx*0.00055)))-p.visLean)*Math.min(1,dt*9);
 p.visSquash+=(p.squash-p.visSquash)*Math.min(1,dt*14);
 /* landing */
 let landed=null;
 if(p.vy>=0){
   for(const pl of s.platforms){
     if(pl.gone>0)continue;
     const px=pl.type==='moving'?pl.baseX+Math.sin(s.time*1.5+pl.phase)*30:pl.x;pl.drawX=px;
     if(prevY<=pl.y+3&&p.y>=pl.y&&p.x>px-7&&p.x<px+pl.w+7){if(!landed||pl.y<landed.y)landed=pl;}
   }
 }
 if(landed){
   const impact=p.vy;p.y=landed.y;p.vy=0;
   if(!p.grounded){
     p.squash=Math.min(0.5,impact/2200);p.rot=0;p.flip=0;
     const delta=landed.floor-s.jumpStartFloor,need=comboNeed(s.jumpStartFloor);
     if(s.wasJump&&delta>=need){
       s.combo++;s.bestCombo=Math.max(s.bestCombo,s.combo);s.comboTimer=comboWindow(landed.floor);
       const pts=delta*10*s.combo;s.comboScore+=pts;s.score+=pts;
       s.events.push({type:'combo',combo:s.combo,delta,pts,x:p.x,y:p.y});
     }else if(s.wasJump&&s.combo>0&&!(s.jumpStartFloor<80&&delta>=1)){
       s.events.push({type:'comboEnd',combo:s.combo,x:p.x,y:p.y});s.combo=0;s.comboTimer=0;
     }else if(s.combo>0)s.comboTimer=comboWindow(landed.floor);
     s.wasJump=false;
     landed.bounce=1;s.events.push({type:'land',impact,x:p.x,y:p.y});
   }
   p.grounded=true;p.ground=landed;s.floor=landed.floor;
   if(landed.type==='crumble'&&landed.floor>0&&!landed.fallIn){landed.fallIn=0.6;s.events.push({type:'crumble',x:p.x,y:p.y});}
   if(landed.coin&&!landed.coinTaken){landed.coinTaken=true;s.runCoins++;s.events.push({type:'coin',x:p.x,y:p.y-46});}
 }else if(p.grounded){
   const g=p.ground;
   const gx=g?(g.type==='moving'?g.baseX+Math.sin(s.time*1.5+g.phase)*30:g.x):0;
   if(!g||p.x<gx-8||p.x>gx+g.w+8||g.gone>0){p.grounded=false;p.ground=null;s.wasJump=false;s.jumpStartFloor=s.floor;}
   else{p.y=g.y;
     if(g.obstacle==='spikes'&&p.stun<=0&&(!g.spikeCooldown||g.spikeCooldown<=0)){
       const sx=gx+g.obstacleX;
       if(p.x+9>sx&&p.x-9<sx+g.obstacleW){
         const away=p.x<sx+g.obstacleW/2?-1:1;
         p.vx=away*285;p.vy=-430;p.grounded=false;p.ground=null;p.stun=0.32;p.face=away;
         if(s.combo>0)s.events.push({type:'comboEnd',combo:s.combo,x:p.x,y:p.y});
         s.combo=0;s.comboTimer=0;s.wasJump=false;g.spikeCooldown=1.2;
         s.events.push({type:'spike',x:p.x,y:p.y});
       }
     }
   }
 }
 for(const pl of s.platforms){if(pl.bounce>0)pl.bounce=Math.max(0,pl.bounce-dt*3.2);if(pl.spikeCooldown>0)pl.spikeCooldown-=dt;if(pl.fallIn>0){pl.fallIn-=dt;if(pl.fallIn<=0)pl.gone=999;}}
 if(s.floor>s.maxFloor){s.maxFloor=s.floor;s.score=Math.max(s.score,s.maxFloor*10+s.comboScore);
   const th=themeFor(s.maxFloor);if(th.name!==s.lastTheme){s.lastTheme=th.name;s.events.push({type:'theme',name:th.name});}}
 if(p.visY===undefined)p.visY=p.y;
 const visRate=p.grounded?22:30;p.visY+=(p.y-p.visY)*Math.min(1,dt*visRate);
 if(Math.abs(p.y-p.visY)<0.35)p.visY=p.y;
 ensurePlatforms(s);
 /* camera: follow up + relentless auto-scroll that speeds up */
 const cap=-(s.maxFloor+7)*FLOOR_H;
 const target=Math.max(p.y-292,cap);if(target<s.camY)s.camY+=(target-s.camY)*Math.min(1,dt*7);
 if(s.started&&s.time>15){const sp=Math.min(235,4+Math.max(0,s.maxFloor-12)*0.62+Math.max(0,s.maxFloor-150)*0.35);s.camY-=sp*dt;}
 if(p.y-60>s.camY+H){s.over=true;s.events.push({type:'over',floor:s.maxFloor});}
 return s;
}
if(typeof module!=='undefined')module.exports={BUILD,W,H,FLOOR_H,THEMES,themeFor,CHARACTERS,COIN_PACK,BOOST,defaultEconomy,jumpVelocity,runCoinReward,comboNeed,comboWindow,windFor,makePlatform,createGame,step,mulberry32};

/* ---------- Browser UI ---------- */
if(typeof document!=='undefined'){
const $=id=>document.getElementById(id),cv=$('game'),ctx=cv.getContext('2d');
/* FULLSCREEN FIT: widen the world to the phone's real aspect ratio so
   the game fills the whole landscape screen with zero distortion. */
function fitScreen(){const a=innerWidth/Math.max(1,innerHeight);
 W=a>1?Math.max(800,Math.min(1100,Math.round(H*a))):800;cv.width=W;cv.height=H;
 try{if(state){if(state.platforms[0])state.platforms[0].w=W;
  state.player.x=Math.max(30,Math.min(W-30,state.player.x));}}catch(e){}}
fitScreen();addEventListener('resize',fitScreen);addEventListener('orientationchange',()=>setTimeout(fitScreen,60));
let eco;try{eco=Object.assign(defaultEconomy(),JSON.parse(localStorage.getItem('glacimo-economy-v1')||'{}'));}catch(e){eco=defaultEconomy();}
if(!eco.unlocked.includes('glacimo'))eco.unlocked.push('glacimo');
const saveEco=()=>localStorage.setItem('glacimo-economy-v1',JSON.stringify(eco));
let lang='en',sound=true,state=createGame((Math.random()*1e9)|0),running=false,last=performance.now();
const IS_NATIVE=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const input={left:false,right:false,axis:0,jumpHeld:false,jumpPressed:false};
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
 spike:()=>{tone(720,180,0.18,'sawtooth',0.11);noise(0.12,0.08,1800);},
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
  if(e.type==='spike'){popup(e.x,e.y-76,'⚠️ Ice spikes!','#ffb3b3');burst(e.x,e.y-8,14,'#dff6ff',170);shake=4;}
  if(e.type==='theme')popup(W/2,state.camY+210,'✨ '+e.name,'#ffffff');
  if(e.type==='over')gameOver();
 }
 state.events.length=0;
}
function start(){state=createGame((Math.random()*1e9)|0);particles=[];popups=[];running=true;
 try{const el=document.documentElement;if(el.requestFullscreen&&!document.fullscreenElement)el.requestFullscreen().catch(()=>{});
 if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{});}catch(e){}
 $('startOverlay').classList.add('hidden');$('overOverlay').classList.add('hidden');document.body.classList.add('playing');ac();}
function gameOver(){running=false;document.body.classList.remove('playing');resetTouch();
 const reward=runCoinReward(state.maxFloor,state.comboScore)+state.runCoins;
 const boosted=Date.now()<eco.boostUntil;let bonus=0;
 if(boosted){bonus=Math.min(reward,BOOST.bonusCap-eco.boostBonus);eco.boostBonus+=bonus;}
 eco.coins+=reward+bonus;eco.best=Math.max(eco.best,state.maxFloor);saveEco();
 $('overStats').textContent=(lang==='ar'?'وصلت للدور ':'You reached floor ')+state.maxFloor+
  ' · '+(lang==='ar'?'أفضل كومبو ×':'best combo ×')+state.bestCombo+
  ' · +'+(reward+bonus)+' 🪙'+(bonus?' (x2!)':'')+
  ' · '+(lang==='ar'?'الأفضل ':'best ')+eco.best;
 $('overOverlay').classList.remove('hidden');updateHud();if(window.GlacimoRanking)GlacimoRanking.submit(state);}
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
 /* living background: drifting clouds, distant birds, twinkling sparkles */
 for(let i=0;i<6;i++){const row=Math.floor(-cam/340)+i,r=mulberry32(row*104729)();
  const cy=((row*340+cam*0.28)%(H+240)+H+240)%(H+240)-120;
  const cx=((r*W+state.time*(7+i*2.3))%(W+190))-95;
  ctx.fillStyle='rgba(255,255,255,0.55)';
  for(const[ox,oy,rad]of[[0,0,26],[24,4,19],[-24,5,18],[8,-9,17]]){
   ctx.beginPath();ctx.ellipse(cx+ox,cy+oy,rad,rad*0.52,0,0,6.29);ctx.fill();}}
 ctx.strokeStyle='rgba(20,50,80,0.55)';ctx.lineWidth=2;ctx.lineCap='round';
 for(let i=0;i<4;i++){const bx=((i*173+state.time*(16+i*5))%(W+80))-40;
  const by=110+i*120+Math.sin(state.time*1.3+i*2)*16,fl=Math.sin(state.time*9+i*1.7)*5;
  ctx.beginPath();ctx.moveTo(bx-9,by-fl);ctx.quadraticCurveTo(bx-3,by+3,bx,by);
  ctx.quadraticCurveTo(bx+3,by+3,bx+9,by-fl);ctx.stroke();}
 for(let i=0;i<26;i++){const r=mulberry32(i*31337)();
  const sx=r*W,sy=(i*83+cam*0.16)%(H+20),tw=0.35+0.65*Math.abs(Math.sin(state.time*2.2+i*1.31));
  ctx.globalAlpha=tw*0.8;ctx.fillStyle='#ffffff';
  ctx.beginPath();ctx.arc(sx,(sy+H)%H,1.5,0,6.29);ctx.fill();}
 ctx.globalAlpha=1;
 /* side ice walls */
 for(const wx of[0,W-18]){ctx.fillStyle=th.dark;ctx.fillRect(wx,0,18,H);
  ctx.fillStyle='#ffffff33';for(let y=-((cam%46)+46)%46;y<H;y+=46)ctx.fillRect(wx+2,y,14,3);}
 /* platforms — animated ice bricks */
 for(const pl of state.platforms){
  const y0=pl.y-cam;if(y0<-50||y0>H+50)continue;
  const x=pl.type==='moving'?pl.baseX+Math.sin(state.time*1.5+pl.phase)*30:pl.x;
  if(pl.gone>0&&Math.floor(state.time*14)%2)continue;
  const bounce=pl.bounce?Math.sin(pl.bounce*Math.PI)*4:0;
  const wob=pl.type==='crumble'&&pl.fallIn?Math.sin(state.time*46)*1.6:0;
  const y=y0+bounce,px=x+wob;
  ctx.fillStyle='rgba(0,0,0,0.18)';rr(px+3,y+8,pl.w,15,8);ctx.fill();
  const body=pl.type==='crumble'?'#c9a0e8':pl.type==='slick'?'#bdf1ff':th.plat;
  ctx.fillStyle=body;rr(px,y+3,pl.w,18,7);ctx.fill();
  /* brick segments with seams + per-brick sheen */
  const bw=34;
  for(let bx=px+4,i=0;bx<px+pl.w-8;bx+=bw,i++){
   const w=Math.min(bw-3,px+pl.w-4-bx);if(w<7)break;
   const shimmer=0.10+0.10*Math.sin(state.time*2.4+pl.phase+i*1.3);
   ctx.fillStyle=`rgba(255,255,255,${shimmer.toFixed(3)})`;
   rr(bx,y+6,w,12,4);ctx.fill();
   ctx.strokeStyle='rgba(10,60,100,0.35)';ctx.lineWidth=1.4;
   ctx.beginPath();ctx.moveTo(bx+w+1.5,y+5);ctx.lineTo(bx+w+1.5,y+19);ctx.stroke();
   /* tiny crack on some bricks */
   if((pl.floor*7+i*3)%5===0){ctx.strokeStyle='rgba(10,60,100,0.4)';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(bx+w*0.4,y+7);ctx.lineTo(bx+w*0.55,y+12);ctx.lineTo(bx+w*0.45,y+17);ctx.stroke();}
  }
  /* snowy top with soft bumps */
  ctx.fillStyle=th.top;rr(px,y-2,pl.w,8,5);ctx.fill();
  for(let bx=px+12;bx<px+pl.w-6;bx+=30){
   ctx.beginPath();ctx.ellipse(bx,y-1,11,3.5,0,Math.PI,0);ctx.fill();}
  /* swaying icicles underneath */
  ctx.fillStyle='rgba(210,240,255,0.9)';
  for(let bx=px+14,i=0;bx<px+pl.w-8;bx+=38,i++){
   const sway=Math.sin(state.time*2.1+pl.phase+i)*1.6,len=9+((pl.floor+i*3)%4)*3;
   ctx.beginPath();ctx.moveTo(bx-4,y+20);ctx.lineTo(bx+4,y+20);ctx.lineTo(bx+sway,y+20+len);ctx.closePath();ctx.fill();}
  /* sparkle glints travelling along the brick */
  const glint=px+((state.time*46+pl.phase*40)%(pl.w+30))-15;
  if(glint>px&&glint<px+pl.w){ctx.fillStyle='rgba(255,255,255,0.85)';
   ctx.beginPath();ctx.arc(glint,y+2,2.2,0,6.29);ctx.fill();}
  ctx.fillStyle=th.accent;ctx.font='bold 10px system-ui';ctx.textAlign='center';
  if(pl.floor>0&&pl.floor%10===0)ctx.fillText(pl.floor,px+pl.w/2,y+17);
  if(pl.obstacle==='spikes'){
   const sx=px+pl.obstacleX,sw=pl.obstacleW;
   ctx.fillStyle='rgba(255,77,109,0.20)';rr(sx-3,y-3,sw+6,8,4);ctx.fill();
   for(let ox=sx;ox<sx+sw-4;ox+=13){
     const hh=20+((pl.floor+Math.floor(ox))%3)*4;
     const grd=ctx.createLinearGradient(ox,y-hh,ox,y);grd.addColorStop(0,'#ffffff');grd.addColorStop(1,'#7fd4ff');
     ctx.fillStyle=grd;ctx.beginPath();ctx.moveTo(ox,y);ctx.lineTo(ox+6,y-hh);ctx.lineTo(ox+12,y);ctx.closePath();ctx.fill();
     ctx.strokeStyle='rgba(10,80,130,0.45)';ctx.lineWidth=1;ctx.stroke();
   }
  }
  if(pl.coin&&!pl.coinTaken){const bob=Math.sin(state.time*4+pl.phase)*3,cx=px+pl.w/2,cy=y-22+bob;
   ctx.fillStyle='rgba(255,211,77,0.30)';ctx.beginPath();ctx.arc(cx,cy,15+Math.sin(state.time*4+pl.phase)*2.5,0,6.29);ctx.fill();
   ctx.fillStyle='#ffd34d';ctx.beginPath();ctx.ellipse(cx,cy,Math.abs(Math.sin(state.time*3+pl.phase))*8+2,10,0,0,6.29);ctx.fill();
   ctx.strokeStyle='#c79a1e';ctx.lineWidth=2;ctx.stroke();}
 }
 if(state.wind){ctx.strokeStyle='rgba(255,255,255,0.65)';ctx.lineWidth=3;ctx.lineCap='round';
  const wd=Math.sign(state.wind);
  for(let i=0;i<5;i++){const wy=70+i*72+Math.sin(state.time*3+i)*8;
   const wx=((state.time*(90+Math.abs(state.wind))+i*190)%(W+160))-80;
   const x0=wd>0?wx:W-wx;
   ctx.beginPath();ctx.moveTo(x0,wy);ctx.lineTo(x0+wd*54,wy);ctx.lineTo(x0+wd*42,wy-7);ctx.moveTo(x0+wd*54,wy);ctx.lineTo(x0+wd*42,wy+7);ctx.stroke();}
  ctx.fillStyle='#ffffff';ctx.font='900 15px system-ui';ctx.textAlign='center';
  ctx.fillText(wd>0?'💨 WIND →':'← WIND 💨',W/2,64);}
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
 const p=state.player,c=char(),groundBounce=p.grounded&&p.ground&&p.ground.bounce?Math.sin(p.ground.bounce*Math.PI)*4:0,y=(p.visY===undefined?p.y:p.visY)-cam+groundBounce,t=state.time;
 const air=!p.grounded,run=p.grounded&&Math.abs(p.vx)>25,idle=p.grounded&&!run;
 const breath=idle?Math.sin(t*2.6)*0.018:0;
 const bob=idle?Math.sin(t*2.6)*1.1:run?Math.abs(Math.sin(p.runPhase))*2.2:0;
 const lean=(p.visLean||0)+(air?Math.max(-0.18,Math.min(0.18,p.vy*0.00012)):0);
 const stretch=air?Math.max(-0.10,Math.min(0.16,-p.vy*0.00011)):0;
 ctx.save();ctx.translate(p.x,y-bob);
 /* soft shadow that shrinks as he rises above his platform */
 const above=p.ground?Math.max(0,p.ground.y-p.y):160;
 const shScale=Math.max(0.35,1-above/420);
 ctx.fillStyle=`rgba(0,0,0,${(0.24*shScale).toFixed(3)})`;
 ctx.beginPath();ctx.ellipse(0,3+bob,17*shScale,5*shScale,0,0,6.29);ctx.fill();
 ctx.rotate(p.rot+lean*p.face);
 const sq=p.visSquash||0;ctx.scale(p.face*(1+sq*0.45-breath),1-sq*0.5+breath+stretch);
 const legSwing=run?Math.sin(p.runPhase)*12:air?8:Math.sin(t*2.6)*1.2;
 const knee=run?Math.max(0,Math.cos(p.runPhase))*7:air?5:0;
 const armSwing=run?Math.sin(p.runPhase+3.14)*10:air?-15+Math.sin(t*10)*2.5:Math.sin(t*2.6+1)*2;
 ctx.lineCap='round';ctx.lineJoin='round';
 /* flowing scarf: three waving segments trailing behind */
 ctx.strokeStyle=c.scarf;
 let sx=-4,sy=-34;
 for(let i=0;i<3;i++){
  const nx=sx-9-Math.abs(p.vx)*0.016,ny=sy+3+Math.sin(t*10-i*1.4)*(2.2+i*1.1)+(air?p.vy*0.006:0);
  ctx.lineWidth=7-i*1.6;ctx.beginPath();ctx.moveTo(sx,sy);
  ctx.quadraticCurveTo((sx+nx)/2,(sy+ny)/2-2,nx,ny);ctx.stroke();sx=nx;sy=ny;}
 /* legs with knees + boots */
 ctx.strokeStyle='#22304d';ctx.lineWidth=8;
 ctx.beginPath();ctx.moveTo(-3,-16);ctx.lineTo(-3+legSwing*0.55,-9-knee);ctx.lineTo(-3+legSwing,-4);ctx.stroke();
 ctx.beginPath();ctx.moveTo(4,-16);ctx.lineTo(4-legSwing*0.55,-9-(run?Math.max(0,-Math.cos(p.runPhase))*7:2));ctx.lineTo(4-legSwing,-4);ctx.stroke();
 ctx.fillStyle='#ff7847';
 ctx.beginPath();ctx.ellipse(-1+legSwing,-3.2,7.5,3.2,0,0,6.29);ctx.fill();
 ctx.beginPath();ctx.ellipse(6-legSwing,-3.2,7.5,3.2,0,0,6.29);ctx.fill();
 /* suit body with belt + zipper */
 const suitG=ctx.createLinearGradient(0,-44,0,-12);suitG.addColorStop(0,c.suit);suitG.addColorStop(1,'#0d3f6e');
 ctx.fillStyle=suitG;rr(-14,-43,29,31,13);ctx.fill();
 ctx.fillStyle='rgba(255,255,255,0.25)';rr(-13,-42,27,9,10);ctx.fill();
 ctx.fillStyle='#ffffff';ctx.fillRect(-1,-42,4,29);
 ctx.fillStyle='#22304d';ctx.fillRect(-13,-19,27,4.5);
 ctx.fillStyle='#ffd34d';rr(-2.5,-19,6,4.5,1.5);ctx.fill();
 /* arms with elbows + gloves */
 ctx.strokeStyle=c.suit;ctx.lineWidth=8;
 ctx.beginPath();ctx.moveTo(-9,-36);ctx.lineTo(-14+armSwing*0.5,-29);ctx.lineTo(-15+armSwing,-21);ctx.stroke();
 ctx.beginPath();ctx.moveTo(11,-36);ctx.lineTo(16-armSwing*0.5,-29);ctx.lineTo(17-armSwing,-21);ctx.stroke();
 ctx.fillStyle=c.scarf;
 ctx.beginPath();ctx.arc(-15+armSwing,-20,5.5,0,6.29);ctx.fill();
 ctx.beginPath();ctx.arc(17-armSwing,-20,5.5,0,6.29);ctx.fill();
 /* head: blink, look direction, lively mouth */
 ctx.fillStyle=c.skin;ctx.beginPath();ctx.arc(2,-53,14.5,0,6.29);ctx.fill();
 const blink=(t%3.4)>3.26;
 ctx.strokeStyle='#22304d';ctx.lineWidth=2.2;
 if(blink){ctx.beginPath();ctx.moveTo(5.5,-53);ctx.lineTo(10.5,-53);ctx.stroke();}
 else{ctx.fillStyle='#22304d';ctx.beginPath();ctx.arc(8,-53,2.2,0,6.29);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(8.8,-53.8,0.8,0,6.29);ctx.fill();}
 ctx.strokeStyle='#a85a2a';ctx.lineWidth=2;
 if(state.combo>=3||p.vy<-800){ctx.fillStyle='#7a3a1a';ctx.beginPath();ctx.ellipse(8,-46,3,3.8,0,0,6.29);ctx.fill();}
 else{ctx.beginPath();ctx.arc(7,-47.5,4.5,0.15,1.5);ctx.stroke();}
 ctx.fillStyle='rgba(255,140,140,0.55)';ctx.beginPath();ctx.arc(11.5,-48,3.4,0,6.29);ctx.fill();
 ctx.fillStyle=c.skin;ctx.beginPath();ctx.arc(-10,-52,4.2,0,6.29);ctx.fill();
 ctx.strokeStyle='rgba(140,80,40,0.55)';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(-10,-52,2.1,-1,1.4);ctx.stroke();
 ctx.strokeStyle='rgba(160,90,50,0.8)';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(14.5,-51);ctx.quadraticCurveTo(16.5,-49.5,14.8,-48);ctx.stroke();
 ctx.strokeStyle='#4a2c14';ctx.lineWidth=3.4;ctx.beginPath();ctx.moveTo(6,-66);ctx.quadraticCurveTo(11,-63,12.5,-59);ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,0.92)';rr(-13,-45,28,6,3);ctx.fill();
 /* THE ICE CAP — crystal cap, snow band, brim, bouncing pom-pom */
 const pomBounce=Math.sin(t*(run?11:4.5))*(run?2.2:1.1)+(air?p.vy*0.004:0);
 ctx.fillStyle=c.cap;ctx.beginPath();ctx.arc(1,-56,14,Math.PI,0);ctx.closePath();ctx.fill();
 ctx.fillStyle='rgba(255,255,255,0.35)';ctx.beginPath();ctx.arc(-4,-61,6,Math.PI,Math.PI*1.6);ctx.fill();
 ctx.fillStyle='#ffffff';rr(-13,-59,29,7,4);ctx.fill();
 ctx.fillStyle=c.cap;rr(6,-57,17,5,3);ctx.fill();
 ctx.strokeStyle='#dff6ff';ctx.lineWidth=2.4;
 ctx.beginPath();ctx.moveTo(1,-69);ctx.quadraticCurveTo(2,-73,1,-72+pomBounce);ctx.stroke();
 ctx.fillStyle='#dff6ff';ctx.beginPath();ctx.arc(1,-73+pomBounce,6,0,6.29);ctx.fill();
 ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(-1,-75+pomBounce,2.4,0,6.29);ctx.fill();
 ctx.restore();
 /* speed lines */
 if(Math.abs(p.vx)>320||p.vy<-900){ctx.strokeStyle='#ffffff77';ctx.lineWidth=3;ctx.lineCap='round';
  for(let i=0;i<3;i++){const ly=y-14-i*16;ctx.beginPath();ctx.moveTo(p.x-p.face*24,ly);ctx.lineTo(p.x-p.face*(52+Math.abs(p.vx)*0.06),ly);ctx.stroke();}}
}
function updateHud(){
 $('floorPill').textContent='🏔️ '+state.maxFloor;
 $('combo').textContent='COMBO ×'+state.combo;
 $('combo').style.transform=state.combo>=3?'scale(1.14)':'scale(1)';
 $('coinPill').textContent='🪙 '+(eco.coins+state.runCoins);
 $('themeTag').textContent=themeFor(state.maxFloor).name;
}
let acc=0;
function frame(now){
 const dt=Math.min(0.05,(now-last)/1000);last=now;
 if(running){acc+=dt;const h=1/120;let n=0;
  while(acc>=h&&n<8){step(state,input,h);input.jumpPressed=false;acc-=h;n++;}
  if(n===8)acc=0;
  handleEvents();}
 for(const pt of particles){pt.t+=dt;pt.x+=pt.vx*dt;pt.y+=pt.vy*dt;pt.vy+=420*dt;}
 particles=particles.filter(p=>p.t<p.life);
 for(const pp of popups)pp.t+=dt;popups=popups.filter(p=>p.t<1.4);
 draw();if(IS_NATIVE){for(const id of['boostBtn','packBtn']){const el=$(id);if(el&&el.closest('.char'))el.closest('.char').style.display='none';}
 const note=document.querySelector('#shop .note');if(note)note.textContent='Characters are cosmetic only. Skill only — no money can buy your rank.';
 fetch('https://abdelrahmanyhshahin-hue.github.io/portfolio/glacimo/version.json',{cache:'no-store'}).then(r=>r.json()).then(v=>{if(v&&v.androidVersionCode>1)popup(W/2,state.camY+300,'Update available on Google Play','#ffffff');}).catch(()=>{});}
updateHud();requestAnimationFrame(frame);
}
/* --- controls: arrows + space (PC nostalgia), touch buttons --- */
function pressJump(){if(!running){start();}input.jumpPressed=true;input.jumpHeld=true;}
addEventListener('keydown',e=>{
 if(e.repeat)return;
 if(e.code==='ArrowLeft'||e.code==='KeyA'){input.left=true;input.axis=-1;e.preventDefault();}
 if(e.code==='ArrowRight'||e.code==='KeyD'){input.right=true;input.axis=1;e.preventDefault();}
 if(e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW'){pressJump();e.preventDefault();}
});
addEventListener('keyup',e=>{
 if(e.code==='ArrowLeft'||e.code==='KeyA'){input.left=false;if(input.axis<0)input.axis=input.right?1:0;}
 if(e.code==='ArrowRight'||e.code==='KeyD'){input.right=false;if(input.axis>0)input.axis=input.left?-1:0;}
 if(e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW')input.jumpHeld=false;
});
/* Floating controls (owner layout):
   LEFT-bottom anywhere = joystick appears exactly under the thumb.
   RIGHT-bottom anywhere = jump. Independent pointer IDs = true multi-touch. */
let jumpPointer=null,stickPointer=null,stickOrigin={x:0,y:0};
function resetTouch(){jumpPointer=null;stickPointer=null;input.axis=0;input.jumpHeld=false;
 const st=$('stick'),jp=$('jumpPad');if(st)st.classList.remove('show');if(jp)jp.classList.remove('on');
 const nub=$('nub');if(nub)nub.style.transform='translate(-50%,-50%)';}
function setStick(clientX){
 const max=54,dx=Math.max(-max,Math.min(max,clientX-stickOrigin.x));
 $('nub').style.transform='translate(calc(-50% + '+dx+'px),-50%)';
 const n=dx/max;input.axis=Math.sign(n)*Math.pow(Math.abs(n),1.22);
}
(function(){
 const jumpZone=$('jumpZone'),stickZone=$('stickZone'),stick=$('stick'),jumpPad=$('jumpPad');
 jumpZone.addEventListener('pointerdown',e=>{
   if(!running||jumpPointer!==null)return;e.preventDefault();jumpPointer=e.pointerId;
   try{jumpZone.setPointerCapture(jumpPointer);}catch(_){}
   jumpPad.classList.add('on');
   jumpPad.style.right='auto';jumpPad.style.left=Math.max(innerWidth*0.54+12,Math.min(innerWidth-100,e.clientX-44))+'px';
   jumpPad.style.top=Math.max(innerHeight*0.48,Math.min(innerHeight-100,e.clientY-44))+'px';
   pressJump();
 });
 const endJump=e=>{if(e.pointerId!==jumpPointer)return;jumpPointer=null;
   jumpPad.classList.remove('on');input.jumpHeld=false;};
 jumpZone.addEventListener('pointerup',endJump);jumpZone.addEventListener('pointercancel',endJump);
 stickZone.addEventListener('pointerdown',e=>{
   if(!running||stickPointer!==null)return;e.preventDefault();stickPointer=e.pointerId;
   try{stickZone.setPointerCapture(stickPointer);}catch(_){}
   const r=$('wrap').getBoundingClientRect();
   stickOrigin={x:e.clientX,y:e.clientY};
   stick.style.left=Math.max(12,Math.min(r.width*0.54-76,e.clientX-r.left-76))+'px';
   stick.style.top=Math.max(r.height*0.46,Math.min(r.height-92,e.clientY-r.top-48))+'px';
   stick.classList.add('show');setStick(e.clientX);
 });
 stickZone.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)setStick(e.clientX);});
 const endStick=e=>{if(e.pointerId!==stickPointer)return;stickPointer=null;input.axis=0;
   stick.classList.remove('show');$('nub').style.transform='translate(-50%,-50%)';};
 stickZone.addEventListener('pointerup',endStick);stickZone.addEventListener('pointercancel',endStick);
 for(const z of[stickZone,jumpZone])z.addEventListener('contextmenu',e=>e.preventDefault());
})();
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
  const label=sel?'Selected':owned?'Select':c.unlock==='ad'?(IS_NATIVE?'🪙 1,000':'📺 Watch ad'):'🪙 '+c.unlock.toLocaleString();
  return '<div class="char'+(sel?' sel':'')+'"><span class="face">'+c.face+'</span><div><b>'+c.name+'</b><small>'+
   (c.unlock==='free'?'Free starter':c.unlock==='ad'?(IS_NATIVE?'1,000 coins earned by playing':'Unlock with 1 rewarded ad'):c.unlock.toLocaleString()+' coins')+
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
 if(c.unlock==='ad'&&IS_NATIVE){if(eco.coins>=1000){eco.coins-=1000;eco.unlocked.push(id);eco.selected=id;saveEco();renderShop();}else popup(W/2,state.camY+300,'Need '+(1000-eco.coins)+' more 🪙','#ff9a9a');return;}
 if(c.unlock==='ad'){fakeAd(()=>{eco.unlocked.push(id);eco.selected=id;saveEco();tone(784,1046,0.25,'triangle',0.15);});return;}
 if(eco.coins>=c.unlock){eco.coins-=c.unlock;eco.unlocked.push(id);eco.selected=id;saveEco();renderShop();}
 else popup(W/2,state.camY+300,'Need '+(c.unlock-eco.coins)+' more 🪙','#ff9a9a');}
$('boostBtn').onclick=()=>fakeAd(()=>{eco.boostUses++;eco.boostUntil=Date.now()+BOOST.minutes*60000;eco.boostBonus=0;saveEco();});
$('packBtn').onclick=()=>{eco.coins+=COIN_PACK.coins;saveEco();renderShop();tone(990,1320,0.25,'triangle',0.15);};
document.querySelectorAll('[data-shop]').forEach(b=>b.onclick=()=>{renderShop();$('shop').classList.remove('hidden');});
$('closeShop').onclick=()=>$('shop').classList.add('hidden');
if(IS_NATIVE){for(const id of['boostBtn','packBtn']){const el=$(id);if(el&&el.closest('.char'))el.closest('.char').style.display='none';}
 const note=document.querySelector('#shop .note');if(note)note.textContent='Characters are cosmetic only. Skill only — no money can buy your rank.';
 fetch('https://abdelrahmanyhshahin-hue.github.io/portfolio/glacimo/version.json',{cache:'no-store'}).then(r=>r.json()).then(v=>{if(v&&v.androidVersionCode>1)popup(W/2,state.camY+300,'Update available on Google Play','#ffffff');}).catch(()=>{});}
updateHud();requestAnimationFrame(frame);
}
