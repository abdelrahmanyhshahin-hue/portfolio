'use strict';
/* Tower Jump: Glacimo — original vertical ice-tower climber.
   Nostalgic PC feel, rebuilt for mobile: ◀ ▶ run, SPACE jump.
   Momentum is king: the faster you run, the higher you leap.
   Land 2+ floors up on consecutive jumps to stack COMBOS and flip.
   Original character: a kid climber in an ice cap — no copied assets. */
let W=800;const H=450,FLOOR_H=84,GRAV=2300;
const BUILD='v10-strong-art-20261218';
const THEMES=[
 {from:0,  name:'Glacier Dawn', sky:['#7fd4ff','#dff6ff'],far:'#bfe9ff',plat:'#8fd8f2',top:'#ffffff',accent:'#ff7847',dark:'#0a4a73',mid:'#5fb6dd',glow:'#fff3b0',tree:'#14506e',crystal:'#bdf1ff'},
 {from:50, name:'Frozen Forest',sky:['#2e7d6b','#c9f2df'],far:'#9fd8bd',plat:'#6fc7a5',top:'#f4fff8',accent:'#ffd34d',dark:'#123f35',mid:'#3f9a7d',glow:'#fff8c9',tree:'#0d3d31',crystal:'#c9ffe8'},
 {from:100,name:'Aurora Night', sky:['#101a4d','#3a2a7a'],far:'#2a3a8a',plat:'#7a8fe8',top:'#eef2ff',accent:'#5dffb0',dark:'#0b1030',mid:'#34479b',glow:'#d9ffe9',tree:'#111b45',crystal:'#9fd8ff'},
 {from:170,name:'Crystal Cave', sky:['#2a1450','#6a2a8a'],far:'#4a2a7a',plat:'#b07fe8',top:'#f6ecff',accent:'#5de8ff',dark:'#1c0b38',mid:'#7a3fa8',glow:'#ffe6ff',tree:'#2a1450',crystal:'#5de8ff'},
 {from:250,name:'Sunset Peaks', sky:['#ff9a5c','#ffd9a0'],far:'#ffb37a',plat:'#e8a07f',top:'#fff6ec',accent:'#ff4d6d',dark:'#5a2a1c',mid:'#d97a52',glow:'#fff0b0',tree:'#6e3425',crystal:'#ffe0c2'},
 {from:350,name:'Cosmic Ice',   sky:['#050818','#1c2a5a'],far:'#16224d',plat:'#5c7fe8',top:'#e8f2ff',accent:'#ffd34d',dark:'#04060f',mid:'#263a75',glow:'#ffffff',tree:'#0a1230',crystal:'#8fd8ff'},
 {from:500,name:'Golden Crown', sky:['#8a5a00','#ffd34d'],far:'#e8b84d',plat:'#f2c94d',top:'#fffbe8',accent:'#ff7847',dark:'#4a3200',mid:'#c98f1e',glow:'#fffbe8',tree:'#6e4a00',crystal:'#fff0a0'}
];
function themeFor(floor){let t=THEMES[0];for(const x of THEMES)if(floor>=x.from)t=x;return t;}
const CHARACTERS=[
 {id:'glacimo',name:'Glacimo',face:'👦🏽',unlock:'free',cap:'#19b5e6',scarf:'#ff7847',suit:'#1463a8',skin:'#c98a5e',hair:'#2a1a10',hairStyle:'spiky',trim:'#ffd34d',boot:'#ff7847',emblem:'snow',desc:'Young ice-cap climber'},
 {id:'owl',name:'Yasmin',face:'👧🏻',unlock:'ad',cap:'#eef2ff',scarf:'#7a8fe8',suit:'#5a6ab8',skin:'#f2c49b',hair:'#1c1410',hairStyle:'ponytail',trim:'#ffffff',boot:'#5a6ab8',emblem:'star',desc:'Fast, fearless climber'},
 {id:'fox',name:'Omar',face:'👦🏻',unlock:1500,cap:'#ff8a3d',scarf:'#ffd34d',suit:'#b85a1c',skin:'#e8a878',hair:'#4a2410',hairStyle:'curly',trim:'#fff3d6',boot:'#7a3a12',emblem:'peak',desc:'Curly-haired speed runner'},
 {id:'seal',name:'Layla',face:'👩🏾',unlock:3500,cap:'#2ee6a8',scarf:'#b07fe8',suit:'#146b5e',skin:'#8a5a3d',hair:'#120c08',hairStyle:'braids',trim:'#5dffb0',boot:'#2a2a6b',emblem:'aurora',desc:'Aurora-night champion'},
 {id:'bear',name:'Karim',face:'🧔🏽',unlock:7500,cap:'#5de8ff',scarf:'#ffffff',suit:'#244a9e',skin:'#a87448',hair:'#17100c',hairStyle:'beard',trim:'#bdf1ff',boot:'#22304d',emblem:'crystal',desc:'Crystal-cave veteran'},
 {id:'gold',name:'Golden Sultan',face:'👳🏽',unlock:15000,cap:'#ffd34d',scarf:'#ff4d6d',suit:'#8a5a00',skin:'#c98a5e',hair:'#241408',hairStyle:'crown',trim:'#fff0a0',boot:'#5a3200',emblem:'crown',desc:'Golden tower royalty'},
 {id:'santa',name:'Father New Year',face:'🎅🏽',unlock:25000,cap:'#d92323',scarf:'#ffffff',suit:'#c81e1e',skin:'#f2b98a',hair:'#ffffff',hairStyle:'santa',trim:'#ffffff',boot:'#2a1a10',emblem:'gift',desc:'Expensive New Year legend · Santa-like'}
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

/* --- strong-art helpers --- */
function hexRgb(h){h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
function mix(a,b,t){const A=hexRgb(a),B=hexRgb(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')})`;}
function rgba(h,a){const c=hexRgb(h);return `rgba(${c[0]},${c[1]},${c[2]},${a})`;}
function poly(pts,fill,stroke,lw){ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||2;ctx.stroke();}}
function drawPine(x,y,h,col,snow){ctx.fillStyle='#4a2c18';ctx.fillRect(x-3,y-h*0.18,6,h*0.18);
 for(let i=0;i<4;i++){const w=h*(0.52-i*0.09),yy=y-h*0.14-i*h*0.20;
  poly([[x-w/2,yy],[x,yy-h*0.34],[x+w/2,yy]],col);
  poly([[x-w*0.20,yy-h*0.20],[x,yy-h*0.34],[x+w*0.20,yy-h*0.20],[x+w*0.08,yy-h*0.16],[x,yy-h*0.21],[x-w*0.08,yy-h*0.16]],snow);}}
function drawCrystal(x,y,h,w,col,alpha){ctx.save();ctx.globalAlpha=alpha==null?1:alpha;
 poly([[x,y],[x+w*0.35,y-h],[x+w,y-h*0.42],[x+w*0.72,y]],col,'rgba(255,255,255,0.55)',1.4);
 poly([[x+w*0.35,y-h],[x+w*0.48,y],[x+w*0.72,y]],'rgba(255,255,255,0.34)');
 ctx.restore();}
function drawEmblem(kind,x,y,s,col){ctx.save();ctx.translate(x,y);ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=2;ctx.lineCap='round';
 if(kind==='snow'||kind==='crystal'){for(let i=0;i<3;i++){const a=i*Math.PI/3;ctx.beginPath();ctx.moveTo(-Math.cos(a)*s,-Math.sin(a)*s);ctx.lineTo(Math.cos(a)*s,Math.sin(a)*s);ctx.stroke();}}
 else if(kind==='star'||kind==='aurora'){ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?s*0.45:s;const qx=Math.cos(a)*r,qy=Math.sin(a)*r;i?ctx.lineTo(qx,qy):ctx.moveTo(qx,qy);}ctx.closePath();ctx.fill();}
 else if(kind==='peak'){poly([[-s,s*0.7],[0,-s],[s,s*0.7]],col);poly([[-s*0.32,-s*0.28],[0,-s],[s*0.32,-s*0.28],[0,-s*0.08]],'#ffffff');}
 else if(kind==='crown'){poly([[-s,s*0.65],[-s,-s*0.35],[-s*0.35,s*0.05],[0,-s*0.75],[s*0.35,s*0.05],[s,-s*0.35],[s,s*0.65]],col);}
 else if(kind==='gift'){ctx.fillRect(-s,-s*0.25,s*2,s*1.15);ctx.fillStyle='#ffd34d';ctx.fillRect(-2,-s*0.25,4,s*1.15);ctx.fillRect(-s,-2,s*2,4);
  ctx.strokeStyle='#ffd34d';ctx.beginPath();ctx.arc(-s*0.42,-s*0.48,s*0.34,0,6.29);ctx.arc(s*0.42,-s*0.48,s*0.34,0,6.29);ctx.stroke();}
 ctx.restore();}
function draw(){
 const th=themeFor(state.maxFloor),cam=state.camY;
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,th.sky[0]);g.addColorStop(1,th.sky[1]);
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.save();if(shake>0){ctx.translate((Math.random()-0.5)*shake,(Math.random()-0.5)*shake);shake*=0.85;if(shake<0.4)shake=0;}
 /* STRONG BACKGROUND: glow, 3 mountain depths, forest, crystals, aurora */
 const night=state.maxFloor>=100;
 const sunX=W*0.78,sunY=86+Math.sin(state.time*0.25)*5;
 const glow=ctx.createRadialGradient(sunX,sunY,4,sunX,sunY,190);
 glow.addColorStop(0,rgba(th.glow,0.95));glow.addColorStop(0.22,rgba(th.glow,0.38));glow.addColorStop(1,rgba(th.glow,0));
 ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
 ctx.fillStyle=night?'#f4f7ff':th.glow;ctx.beginPath();ctx.arc(sunX,sunY,night?27:34,0,6.29);ctx.fill();
 if(night){ctx.fillStyle=th.sky[0];ctx.beginPath();ctx.arc(sunX+13,sunY-7,24,0,6.29);ctx.fill();
  ctx.fillStyle='#dbe6ff';for(const[ox,oy,r]of[[-12,8,4],[7,15,3],[-3,-14,2.6]]){ctx.beginPath();ctx.arc(sunX+ox,sunY+oy,r,0,6.29);ctx.fill();}}
 /* aurora ribbons (night themes) / light rays (day) */
 if(night){for(let k=0;k<3;k++){const cols=['rgba(93,255,176,0.34)','rgba(93,232,255,0.26)','rgba(176,127,232,0.24)'];
   ctx.strokeStyle=cols[k];ctx.lineWidth=22-k*4;ctx.lineCap='round';ctx.beginPath();
   for(let x=-20;x<=W+20;x+=18){const y=62+k*34+Math.sin(x*0.012+state.time*0.65+k*1.8)*26+Math.sin(x*0.03-state.time)*7;x<0?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();}}
 else{ctx.save();ctx.globalAlpha=0.13;ctx.fillStyle='#ffffff';
  for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(sunX,sunY);ctx.lineTo(W*(0.08+i*0.2),H);ctx.lineTo(W*(0.20+i*0.2),H);ctx.closePath();ctx.fill();}ctx.restore();}
 /* three parallax mountain ranges with shaded faces + snow caps */
 const layers=[{par:0.16,col:mix(th.far,th.sky[1],0.45),base:392,amp:150,step:190,seed:11},
               {par:0.30,col:mix(th.mid,th.far,0.35),base:430,amp:190,step:230,seed:29},
               {par:0.48,col:mix(th.dark,th.mid,0.42),base:478,amp:220,step:280,seed:47}];
 for(const L of layers){
  const off=((cam*L.par)%L.step+L.step)%L.step;
  for(let x=-L.step-off,i=0;x<W+L.step;x+=L.step,i++){
   const row=Math.floor(-cam*L.par/L.step)+i,r=mulberry32(row*7919+L.seed)(),r2=mulberry32(row*104729+L.seed)();
   const peakX=x+L.step*(0.36+r*0.28),peakY=L.base-L.amp*(0.72+r2*0.45);
   poly([[x-30,L.base],[peakX,peakY],[x+L.step+30,L.base]],L.col);
   poly([[peakX,peakY],[x+L.step+30,L.base],[peakX+L.step*0.18,L.base]],'rgba(0,0,0,0.16)');
   poly([[peakX,peakY],[peakX-L.step*0.17,peakY+L.amp*0.30],[peakX-L.step*0.05,peakY+L.amp*0.22],[peakX+3,peakY+L.amp*0.31],[peakX+L.step*0.08,peakY+L.amp*0.20],[peakX+L.step*0.18,peakY+L.amp*0.29]],'rgba(255,255,255,0.92)');
   ctx.strokeStyle='rgba(255,255,255,0.20)';ctx.lineWidth=2;ctx.beginPath();
   ctx.moveTo(peakX-8,peakY+L.amp*0.34);ctx.lineTo(peakX-L.step*0.16,L.base-18);ctx.stroke();
  }
 }
 /* pine forest silhouettes + ice crystals on the near ridge */
 for(let i=0;i<15;i++){const r=mulberry32(i*15485863+Math.floor(-cam*0.55/90))();
  const x=((i*97-((cam*0.55)%97)+97)%(W+100))-50,y=H+8-Math.sin(i*1.7)*10;
  drawPine(x,y,58+r*62,rgba(th.tree,0.88),'rgba(255,255,255,0.82)');}
 for(let i=0;i<7;i++){const r=mulberry32(i*32452843+Math.floor(-cam*0.62/130))();
  const x=((i*151-((cam*0.62)%151)+151)%(W+160))-80;
  drawCrystal(x,H+4,44+r*70,20+r*22,rgba(th.crystal,0.72),0.9);}
 /* shaded drifting clouds */
 for(let i=0;i<6;i++){const row=Math.floor(-cam/340)+i,r=mulberry32(row*104729)();
  const cy=((row*340+cam*0.28)%(H+240)+H+240)%(H+240)-120;
  const cx=((r*W+state.time*(7+i*2.3))%(W+220))-110;
  ctx.fillStyle='rgba(10,50,90,0.16)';
  for(const[ox,oy,rad]of[[0,7,30],[27,11,22],[-27,12,21],[9,-2,20]]){ctx.beginPath();ctx.ellipse(cx+ox,cy+oy,rad,rad*0.52,0,0,6.29);ctx.fill();}
  ctx.fillStyle=night?'rgba(220,232,255,0.78)':'rgba(255,255,255,0.88)';
  for(const[ox,oy,rad]of[[0,0,30],[27,4,22],[-27,5,21],[9,-9,20]]){ctx.beginPath();ctx.ellipse(cx+ox,cy+oy,rad,rad*0.52,0,0,6.29);ctx.fill();}}
 /* birds + twinkling stars/sparkles */
 ctx.strokeStyle=night?'rgba(220,240,255,0.75)':'rgba(20,50,80,0.55)';ctx.lineWidth=2.2;ctx.lineCap='round';
 for(let i=0;i<4;i++){const bx=((i*173+state.time*(16+i*5))%(W+80))-40;
  const by=104+i*92+Math.sin(state.time*1.3+i*2)*14,fl=Math.sin(state.time*9+i*1.7)*5;
  ctx.beginPath();ctx.moveTo(bx-10,by-fl);ctx.quadraticCurveTo(bx-3,by+3,bx,by);
  ctx.quadraticCurveTo(bx+3,by+3,bx+10,by-fl);ctx.stroke();}
 for(let i=0;i<42;i++){const r=mulberry32(i*31337)(),r2=mulberry32(i*99991)();
  const sx=r*W,sy=((i*83+cam*0.16)%(H+20)+H)%H,tw=0.3+0.7*Math.abs(Math.sin(state.time*2.2+i*1.31));
  ctx.globalAlpha=tw*(night?0.95:0.45);ctx.fillStyle='#ffffff';
  const sr=1+r2*1.8;ctx.beginPath();ctx.arc(sx,sy,sr,0,6.29);ctx.fill();
  if(i%7===0){ctx.strokeStyle='#ffffff';ctx.lineWidth=1;ctx.beginPath();
   ctx.moveTo(sx-sr*3,sy);ctx.lineTo(sx+sr*3,sy);ctx.moveTo(sx,sy-sr*3);ctx.lineTo(sx,sy+sr*3);ctx.stroke();}}
 ctx.globalAlpha=1;
 /* side ice-crystal walls */
 for(const side of[0,1]){const wx=side?W-20:0;
  const wg=ctx.createLinearGradient(wx,0,wx+20,0);
  wg.addColorStop(0,side?mix(th.dark,'#000000',0.25):mix(th.mid,'#ffffff',0.18));
  wg.addColorStop(0.5,th.dark);wg.addColorStop(1,side?mix(th.mid,'#ffffff',0.18):mix(th.dark,'#000000',0.25));
  ctx.fillStyle=wg;ctx.fillRect(wx,0,20,H);
  for(let y=-((cam%58)+58)%58,i=0;y<H+58;y+=58,i++){
   poly([[wx+(side?20:0),y],[wx+(side?3:17),y+18],[wx+(side?20:0),y+38]],rgba(th.crystal,0.55));
   ctx.fillStyle='rgba(255,255,255,0.5)';ctx.fillRect(wx+(side?2:16),y+8,2,22);}}
 /* platforms — animated ice bricks */
 for(const pl of state.platforms){
  const y0=pl.y-cam;if(y0<-50||y0>H+50)continue;
  const x=pl.type==='moving'?pl.baseX+Math.sin(state.time*1.5+pl.phase)*30:pl.x;
  if(pl.gone>0&&Math.floor(state.time*14)%2)continue;
  const bounce=pl.bounce?Math.sin(pl.bounce*Math.PI)*4:0;
  const wob=pl.type==='crumble'&&pl.fallIn?Math.sin(state.time*46)*1.6:0;
  const y=y0+bounce,px=x+wob;
  /* STRONG 3D ICE BRICKS: shadow, side face, gradient front, bevel */
  ctx.fillStyle='rgba(2,24,43,0.34)';rr(px+5,y+13,pl.w,17,9);ctx.fill();
  const body=pl.type==='crumble'?'#c9a0e8':pl.type==='slick'?'#aeeaff':th.plat;
  const depth=7;
  poly([[px+pl.w-4,y+4],[px+pl.w+depth,y+10],[px+pl.w+depth,y+27],[px+pl.w-4,y+23]],mix(body,'#06283f',0.42));
  poly([[px+3,y+23],[px+pl.w-3,y+23],[px+pl.w+depth-2,y+29],[px+depth,y+29]],mix(body,'#06283f',0.58));
  const fg=ctx.createLinearGradient(0,y,0,y+25);
  fg.addColorStop(0,mix(body,'#ffffff',0.42));fg.addColorStop(0.38,body);fg.addColorStop(1,mix(body,'#06283f',0.38));
  ctx.fillStyle=fg;rr(px,y+3,pl.w,21,7);ctx.fill();
  ctx.strokeStyle='rgba(4,42,70,0.55)';ctx.lineWidth=2;rr(px,y+3,pl.w,21,7);ctx.stroke();
  /* individual bricks: varied tint, mortar, top bevel, bottom shade */
  const bw=36;
  for(let bx=px+4,i=0;bx<px+pl.w-8;bx+=bw,i++){
   const w=Math.min(bw-4,px+pl.w-5-bx);if(w<8)break;
   const tint=((pl.floor*13+i*7)%5-2)*0.07;
   ctx.fillStyle=tint>0?rgba('#ffffff',tint+0.10):rgba('#063a5e',-tint+0.06);
   rr(bx,y+6,w,15,4);ctx.fill();
   ctx.fillStyle='rgba(255,255,255,0.42)';ctx.fillRect(bx+2,y+6.5,Math.max(0,w-4),2);
   ctx.fillStyle='rgba(4,42,70,0.24)';ctx.fillRect(bx+2,y+19,Math.max(0,w-4),2);
   const shimmer=0.08+0.10*Math.sin(state.time*2.4+pl.phase+i*1.3);
   ctx.fillStyle=`rgba(255,255,255,${shimmer.toFixed(3)})`;
   poly([[bx+3,y+20],[bx+w*0.45,y+6],[bx+w*0.68,y+6],[bx+w*0.28,y+20]]);
   ctx.strokeStyle='rgba(6,52,86,0.48)';ctx.lineWidth=1.8;
   ctx.beginPath();ctx.moveTo(bx+w+2,y+5);ctx.lineTo(bx+w+2,y+22);ctx.stroke();
   if((pl.floor*7+i*3)%5===0){ctx.strokeStyle='rgba(6,52,86,0.5)';ctx.lineWidth=1.2;
    ctx.beginPath();ctx.moveTo(bx+w*0.38,y+7);ctx.lineTo(bx+w*0.56,y+12);ctx.lineTo(bx+w*0.44,y+18);ctx.lineTo(bx+w*0.62,y+21);ctx.stroke();}
   if((pl.floor+i)%9===0)drawCrystal(bx+w*0.5,y+20,9,7,rgba(th.crystal,0.85),0.95);
  }
  if(pl.type==='slick'){ctx.strokeStyle='rgba(255,255,255,0.85)';ctx.lineWidth=2.4;ctx.lineCap='round';
   for(let i=0;i<3;i++){const gx=px+18+i*Math.max(38,pl.w/3.4);
    ctx.beginPath();ctx.moveTo(gx,y+15);ctx.lineTo(gx+24,y+9);ctx.stroke();}}
  if(pl.type==='moving'){ctx.fillStyle='#22304d';
   for(const gx of[px+18,px+pl.w-18]){ctx.beginPath();ctx.arc(gx,y+27,6,0,6.29);ctx.fill();
    ctx.strokeStyle='#ffd34d';ctx.lineWidth=2;ctx.beginPath();
    ctx.moveTo(gx-4,y+27);ctx.lineTo(gx+4,y+27);ctx.moveTo(gx,y+23);ctx.lineTo(gx,y+31);ctx.stroke();}}
  if(pl.type==='crumble'){ctx.strokeStyle='rgba(60,20,90,0.65)';ctx.lineWidth=1.6;
   ctx.beginPath();ctx.moveTo(px+pl.w*0.2,y+5);ctx.lineTo(px+pl.w*0.38,y+13);ctx.lineTo(px+pl.w*0.3,y+22);
   ctx.moveTo(px+pl.w*0.68,y+5);ctx.lineTo(px+pl.w*0.58,y+14);ctx.lineTo(px+pl.w*0.76,y+22);ctx.stroke();}
  /* thick snowy cap with drips + end caps */
  const sg=ctx.createLinearGradient(0,y-6,0,y+7);sg.addColorStop(0,'#ffffff');sg.addColorStop(1,mix(th.top,body,0.35));
  ctx.fillStyle=sg;rr(px-2,y-4,pl.w+4,10,6);ctx.fill();
  ctx.strokeStyle='rgba(90,160,200,0.45)';ctx.lineWidth=1.4;rr(px-2,y-4,pl.w+4,10,6);ctx.stroke();
  for(let bx=px+10,i=0;bx<px+pl.w-4;bx+=27,i++){
   ctx.fillStyle='#ffffff';ctx.beginPath();ctx.ellipse(bx,y-3,13,4.6,0,Math.PI,0);ctx.fill();
   if(i%3===0){ctx.globalAlpha=0.85;ctx.beginPath();ctx.ellipse(bx+8,y+5,3.2,4.2,0,0,6.29);ctx.fill();ctx.globalAlpha=1;}}
  /* long swaying icicles */
  for(let bx=px+13,i=0;bx<px+pl.w-7;bx+=34,i++){
   const sway=Math.sin(state.time*2.1+pl.phase+i)*1.8,len=12+((pl.floor+i*3)%4)*4;
   const ig=ctx.createLinearGradient(0,y+23,0,y+23+len);ig.addColorStop(0,'rgba(255,255,255,0.96)');ig.addColorStop(1,'rgba(140,220,255,0.72)');
   poly([[bx-5,y+23],[bx+5,y+23],[bx+sway,y+23+len]],ig,'rgba(90,170,215,0.4)',1);}
  const glint=px+((state.time*52+pl.phase*40)%(pl.w+36))-18;
  if(glint>px&&glint<px+pl.w){ctx.strokeStyle='rgba(255,255,255,0.95)';ctx.lineWidth=1.8;
   ctx.beginPath();ctx.moveTo(glint-6,y-3);ctx.lineTo(glint+6,y-3);ctx.moveTo(glint,y-9);ctx.lineTo(glint,y+3);ctx.stroke();
   ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(glint,y-3,2.4,0,6.29);ctx.fill();}
  ctx.fillStyle=th.accent;ctx.font='bold 10px system-ui';ctx.textAlign='center';
  if(pl.floor>0&&pl.floor%10===0)ctx.strokeStyle='rgba(2,24,43,0.7)';ctx.lineWidth=3;ctx.strokeText(pl.floor,px+pl.w/2,y+18);ctx.fillText(pl.floor,px+pl.w/2,y+18);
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
 const vg=ctx.createRadialGradient(W/2,H/2,H*0.42,W/2,H/2,W*0.72);
 vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(2,18,36,0.34)');
 ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
}
function drawPlayer(th,cam){
 const p=state.player,c=char(),groundBounce=p.grounded&&p.ground&&p.ground.bounce?Math.sin(p.ground.bounce*Math.PI)*4:0,y=(p.visY===undefined?p.y:p.visY)-cam+groundBounce,t=state.time;
 const air=!p.grounded,run=p.grounded&&Math.abs(p.vx)>25,idle=p.grounded&&!run;
 const breath=idle?Math.sin(t*2.6)*0.018:0;
 const bob=idle?Math.sin(t*2.6)*1.1:run?Math.abs(Math.sin(p.runPhase))*2.4:0;
 const lean=(p.visLean||0)+(air?Math.max(-0.18,Math.min(0.18,p.vy*0.00012)):0);
 const stretch=air?Math.max(-0.10,Math.min(0.16,-p.vy*0.00011)):0;
 const santa=c.hairStyle==='santa';
 ctx.save();ctx.translate(p.x,y-bob);
 const above=p.ground?Math.max(0,p.ground.y-p.y):160,shScale=Math.max(0.35,1-above/420);
 ctx.fillStyle=`rgba(0,0,0,${(0.26*shScale).toFixed(3)})`;
 ctx.beginPath();ctx.ellipse(0,3+bob,19*shScale,5.5*shScale,0,0,6.29);ctx.fill();
 /* character aura / trail for premium people */
 if(c.unlock>=7500||santa){const ag=ctx.createRadialGradient(0,-38,4,0,-38,58);
  ag.addColorStop(0,rgba(c.cap,0.34));ag.addColorStop(1,rgba(c.cap,0));
  ctx.fillStyle=ag;ctx.beginPath();ctx.arc(0,-38,58,0,6.29);ctx.fill();
  for(let i=0;i<6;i++){const a=t*2.4+i*1.05;ctx.fillStyle=rgba(c.trim,0.9);
   ctx.beginPath();ctx.arc(Math.cos(a)*27,-38+Math.sin(a)*30,1.8,0,6.29);ctx.fill();}}
 ctx.rotate(p.rot+lean*p.face);
 const sq=p.visSquash||0;ctx.scale(p.face*(1+sq*0.45-breath)*(santa?1.10:1),1-sq*0.5+breath+stretch);
 ctx.lineCap='round';ctx.lineJoin='round';
 const legSwing=run?Math.sin(p.runPhase)*13:air?9:Math.sin(t*2.6)*1.2;
 const knee=run?Math.max(0,Math.cos(p.runPhase))*8:air?6:0;
 const armSwing=run?Math.sin(p.runPhase+3.14)*11:air?-16+Math.sin(t*10)*2.5:Math.sin(t*2.6+1)*2;
 /* hair behind body (people, not objects): ponytail / braids / long beard mass */
 if(c.hairStyle==='ponytail'){ctx.strokeStyle=c.hair;ctx.lineWidth=9;
  ctx.beginPath();ctx.moveTo(-10,-62);ctx.quadraticCurveTo(-24,-52+Math.sin(t*7)*3,-20,-30+Math.sin(t*7+1)*4);ctx.stroke();
  ctx.fillStyle=c.scarf;ctx.beginPath();ctx.arc(-11,-61,4.5,0,6.29);ctx.fill();}
 if(c.hairStyle==='braids'){ctx.strokeStyle=c.hair;ctx.lineWidth=6;
  for(const ox of[-13,-7]){ctx.beginPath();ctx.moveTo(ox,-58);
   ctx.quadraticCurveTo(ox-7,-44+Math.sin(t*8+ox)*2,ox-4,-27+Math.sin(t*8+ox+1)*3);ctx.stroke();
   ctx.fillStyle=c.trim;ctx.beginPath();ctx.arc(ox-4,-26+Math.sin(t*8+ox+1)*3,3,0,6.29);ctx.fill();}}
 /* backpack with straps + emblem (Santa: gift sack) */
 if(santa){ctx.fillStyle='#7a4a1e';ctx.beginPath();ctx.ellipse(-17,-31,13,17,-0.25,0,6.29);ctx.fill();
  ctx.strokeStyle='#4a2c10';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#ffd34d';ctx.fillRect(-24,-49,13,11);ctx.fillStyle='#d92323';ctx.fillRect(-19,-49,3,11);ctx.fillRect(-24,-45,13,3);
  ctx.fillStyle='#2ee6a8';ctx.beginPath();ctx.arc(-10,-45,6,0,6.29);ctx.fill();}
 else{const bg=ctx.createLinearGradient(-24,-48,-8,-16);bg.addColorStop(0,mix(c.scarf,'#ffffff',0.25));bg.addColorStop(1,mix(c.scarf,'#000000',0.28));
  ctx.fillStyle=bg;rr(-24,-47,15,29,7);ctx.fill();ctx.strokeStyle='rgba(10,30,55,0.55)';ctx.lineWidth=2;rr(-24,-47,15,29,7);ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,0.35)';rr(-22,-45,11,8,4);ctx.fill();drawEmblem(c.emblem,-16.5,-31,5,'#ffffff');}
 /* flowing striped scarf with fringe */
 let sx=-3,sy=-39;
 for(let i=0;i<3;i++){
  const nx=sx-10-Math.abs(p.vx)*0.017,ny=sy+3+Math.sin(t*10-i*1.4)*(2.4+i*1.2)+(air?p.vy*0.006:0);
  ctx.strokeStyle=i%2?c.trim:c.scarf;ctx.lineWidth=8-i*1.7;
  ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo((sx+nx)/2,(sy+ny)/2-2,nx,ny);ctx.stroke();sx=nx;sy=ny;}
 ctx.strokeStyle=c.scarf;ctx.lineWidth=2;
 for(let i=-1;i<2;i++){ctx.beginPath();ctx.moveTo(sx,sy+i*2);ctx.lineTo(sx-5,sy+i*3+3);ctx.stroke();}
 /* legs: shaded trousers, knee pads, strong boots with soles */
 ctx.strokeStyle='#1c2a44';ctx.lineWidth=10;
 ctx.beginPath();ctx.moveTo(-4,-17);ctx.lineTo(-4+legSwing*0.55,-9-knee);ctx.lineTo(-4+legSwing,-4);ctx.stroke();
 ctx.beginPath();ctx.moveTo(5,-17);ctx.lineTo(5-legSwing*0.55,-9-(run?Math.max(0,-Math.cos(p.runPhase))*8:2));ctx.lineTo(5-legSwing,-4);ctx.stroke();
 ctx.strokeStyle=mix(c.suit,'#ffffff',0.18);ctx.lineWidth=5;
 ctx.beginPath();ctx.moveTo(-4,-16);ctx.lineTo(-4+legSwing*0.55,-9-knee);ctx.stroke();
 ctx.beginPath();ctx.moveTo(5,-16);ctx.lineTo(5-legSwing*0.55,-10);ctx.stroke();
 for(const bx of[-2+legSwing,7-legSwing]){
  ctx.fillStyle=c.boot;ctx.beginPath();ctx.ellipse(bx,-3.4,8.6,3.8,0,0,6.29);ctx.fill();
  ctx.strokeStyle='rgba(10,25,45,0.6)';ctx.lineWidth=1.6;ctx.stroke();
  ctx.fillStyle='#ffffff';ctx.fillRect(bx-7,-1.6,15,2.2);
  ctx.fillStyle=c.trim;ctx.fillRect(bx-5,-6.4,9,2);}
 /* torso: layered parka, fur collar, panels, zipper, belt, emblem */
 const suitG=ctx.createLinearGradient(-16,-48,18,-12);
 suitG.addColorStop(0,mix(c.suit,'#ffffff',0.34));suitG.addColorStop(0.45,c.suit);suitG.addColorStop(1,mix(c.suit,'#000000',0.34));
 ctx.fillStyle=suitG;rr(-16,-46,santa?36:33,34,14);ctx.fill();
 ctx.strokeStyle='rgba(8,28,52,0.62)';ctx.lineWidth=2.2;rr(-16,-46,santa?36:33,34,14);ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,0.22)';rr(-14,-44,15,29,10);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,0.35)';ctx.lineWidth=1.6;
 ctx.beginPath();ctx.moveTo(-8,-43);ctx.lineTo(-8,-15);ctx.moveTo(12,-43);ctx.lineTo(12,-15);ctx.stroke();
 ctx.fillStyle=santa?'#ffffff':'#f7fbff';ctx.fillRect(0,-45,5,31);
 ctx.fillStyle=c.trim;for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(2.5,-39+i*7,1.7,0,6.29);ctx.fill();}
 ctx.fillStyle='#16243c';ctx.fillRect(-15,-20,santa?34:31,6);
 ctx.fillStyle='#ffd34d';rr(-3,-20.5,8,7,2);ctx.fill();ctx.fillStyle='#8a5a00';rr(-0.5,-18.5,3,3,1);ctx.fill();
 drawEmblem(c.emblem,9,-31,6,c.trim);
 /* fur collar */
 ctx.fillStyle='#ffffff';
 for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(-12+i*4.4,-45+Math.sin(i*1.4)*1.2,4.6,0,6.29);ctx.fill();}
 ctx.strokeStyle='rgba(150,190,220,0.5)';ctx.lineWidth=1;
 for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(-12+i*4.4,-45+Math.sin(i*1.4)*1.2,4.6,0.2,2.8);ctx.stroke();}
 /* arms: sleeves, cuffs, gloves */
 ctx.strokeStyle=mix(c.suit,'#000000',0.12);ctx.lineWidth=10;
 ctx.beginPath();ctx.moveTo(-11,-38);ctx.lineTo(-16+armSwing*0.5,-30);ctx.lineTo(-17+armSwing,-21);ctx.stroke();
 ctx.beginPath();ctx.moveTo(13,-38);ctx.lineTo(18-armSwing*0.5,-30);ctx.lineTo(19-armSwing,-21);ctx.stroke();
 ctx.strokeStyle=c.trim;ctx.lineWidth=5;
 ctx.beginPath();ctx.moveTo(-16+armSwing,-24);ctx.lineTo(-17+armSwing,-21);ctx.stroke();
 ctx.beginPath();ctx.moveTo(18-armSwing,-24);ctx.lineTo(19-armSwing,-21);ctx.stroke();
 ctx.fillStyle=santa?'#ffffff':c.scarf;
 ctx.beginPath();ctx.arc(-17+armSwing,-19,6.2,0,6.29);ctx.fill();
 ctx.beginPath();ctx.arc(19-armSwing,-19,6.2,0,6.29);ctx.fill();
 ctx.strokeStyle='rgba(10,30,55,0.45)';ctx.lineWidth=1.5;
 ctx.beginPath();ctx.arc(-17+armSwing,-19,6.2,0,6.29);ctx.arc(19-armSwing,-19,6.2,0,6.29);ctx.stroke();
 /* HUMAN head: shaded skin, ear, nose, eye, brow, mouth, cheek */
 const skinG=ctx.createRadialGradient(-2,-60,3,3,-53,19);
 skinG.addColorStop(0,mix(c.skin,'#ffffff',0.28));skinG.addColorStop(1,mix(c.skin,'#7a3a18',0.22));
 ctx.fillStyle=skinG;ctx.beginPath();ctx.arc(2,-54,15.5,0,6.29);ctx.fill();
 ctx.strokeStyle='rgba(90,45,20,0.35)';ctx.lineWidth=1.6;ctx.stroke();
 ctx.fillStyle=c.skin;ctx.beginPath();ctx.arc(-11,-53,4.6,0,6.29);ctx.fill();
 ctx.strokeStyle='rgba(120,65,35,0.55)';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(-11,-53,2.2,-1,1.4);ctx.stroke();
 /* hair styles per person */
 ctx.fillStyle=c.hair;ctx.strokeStyle=c.hair;
 if(c.hairStyle==='spiky'){for(let i=0;i<5;i++)poly([[-10+i*5,-63],[-7+i*5,-72-(i%2)*3],[-3+i*5,-62]],c.hair);}
 else if(c.hairStyle==='curly'){for(let i=0;i<8;i++){ctx.beginPath();ctx.arc(-10+i*3.4,-64-Math.sin(i)*2.4,4.4,0,6.29);ctx.fill();}}
 else if(c.hairStyle==='ponytail'||c.hairStyle==='braids'){ctx.beginPath();ctx.arc(0,-59,14.5,Math.PI*0.95,Math.PI*2.05);ctx.lineTo(13,-52);ctx.quadraticCurveTo(2,-60,-12,-52);ctx.closePath();ctx.fill();}
 else if(c.hairStyle==='beard'||c.hairStyle==='crown'){ctx.beginPath();ctx.arc(0,-60,14,Math.PI,0);ctx.quadraticCurveTo(8,-64,0,-63);ctx.quadraticCurveTo(-9,-64,-14,-60);ctx.fill();}
 /* beard / Santa beard + moustache */
 if(c.hairStyle==='beard'){ctx.fillStyle=c.hair;ctx.beginPath();ctx.ellipse(5,-44,10,8,0,0,Math.PI);ctx.fill();
  ctx.beginPath();ctx.ellipse(8,-47,7,3.4,0,0,6.29);ctx.fill();}
 if(santa){ctx.fillStyle='#ffffff';
  ctx.beginPath();ctx.moveTo(-11,-52);ctx.quadraticCurveTo(-13,-30,2,-24);ctx.quadraticCurveTo(17,-29,15,-50);
  ctx.quadraticCurveTo(9,-42,3,-43);ctx.quadraticCurveTo(-6,-43,-11,-52);ctx.fill();
  ctx.strokeStyle='rgba(170,200,225,0.65)';ctx.lineWidth=1.4;
  for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(-6+i*5,-43);ctx.quadraticCurveTo(-4+i*5,-33,0+i*3,-27);ctx.stroke();}
  ctx.fillStyle='#ffffff';ctx.beginPath();ctx.ellipse(8,-48,8,3.6,-0.12,0,6.29);ctx.fill();}
 const blink=(t%3.4)>3.26;
 ctx.strokeStyle=santa?'#ffffff':c.hair;ctx.lineWidth=2.8;ctx.beginPath();ctx.moveTo(4,-59);ctx.quadraticCurveTo(8,-60.5,11,-59);ctx.stroke();
 if(blink){ctx.strokeStyle='#22304d';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(5.5,-54);ctx.lineTo(10.5,-54);ctx.stroke();}
 else{ctx.fillStyle='#ffffff';ctx.beginPath();ctx.ellipse(8,-54,3.4,3.9,0,0,6.29);ctx.fill();
  ctx.fillStyle='#22304d';ctx.beginPath();ctx.arc(9,-54,2.1,0,6.29);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(9.8,-54.8,0.8,0,6.29);ctx.fill();
  if(c.hairStyle==='ponytail'||c.hairStyle==='braids'){ctx.strokeStyle='#22304d';ctx.lineWidth=1.5;
   ctx.beginPath();ctx.moveTo(11,-56.5);ctx.lineTo(13,-58);ctx.moveTo(10.5,-53.5);ctx.lineTo(13,-54);ctx.stroke();}}
 ctx.strokeStyle='rgba(150,80,45,0.85)';ctx.lineWidth=1.9;
 ctx.beginPath();ctx.moveTo(15,-52);ctx.quadraticCurveTo(17.4,-50,15.2,-48.2);ctx.stroke();
 if(!santa&&c.hairStyle!=='beard'){
  if(state.combo>=3||p.vy<-800){ctx.fillStyle='#7a3a1a';ctx.beginPath();ctx.ellipse(8,-45.5,3.2,4,0,0,6.29);ctx.fill();
   ctx.fillStyle='#ff9a9a';ctx.beginPath();ctx.ellipse(8,-43.8,2.2,1.4,0,0,6.29);ctx.fill();}
  else{ctx.strokeStyle='#8a3d22';ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(7,-47,5,0.15,1.55);ctx.stroke();}}
 ctx.fillStyle=santa?'rgba(255,110,110,0.72)':'rgba(255,140,140,0.52)';
 ctx.beginPath();ctx.arc(12,-47.5,3.8,0,6.29);ctx.fill();
 if(c.id==='fox'){ctx.fillStyle='rgba(120,60,30,0.75)';
  for(const[ox,oy]of[[11,-50],[13.5,-49],[10,-48.2]]){ctx.beginPath();ctx.arc(ox,oy,0.8,0,6.29);ctx.fill();}}
 /* ICE CAP / crown / Santa hat — strong, faceted, outlined */
 const pomBounce=Math.sin(t*(run?11:4.5))*(run?2.4:1.2)+(air?p.vy*0.004:0);
 if(santa){
  poly([[-14,-60],[8,-78],[24,-58],[12,-55],[-8,-55]],'#d92323','rgba(90,0,0,0.45)',2);
  poly([[8,-78],[24,-58],[15,-56]],'rgba(255,255,255,0.28)');
  ctx.fillStyle='#ffffff';rr(-15,-63,34,8,5);ctx.fill();
  ctx.strokeStyle='rgba(170,200,225,0.6)';ctx.lineWidth=1.4;rr(-15,-63,34,8,5);ctx.stroke();
  ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(24,-57+pomBounce,7,0,6.29);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(21.5,-59.5+pomBounce,2.6,0,6.29);ctx.fill();
 }else{
  const capG=ctx.createLinearGradient(-14,-74,18,-54);
  capG.addColorStop(0,mix(c.cap,'#ffffff',0.45));capG.addColorStop(0.5,c.cap);capG.addColorStop(1,mix(c.cap,'#000000',0.30));
  ctx.fillStyle=capG;ctx.beginPath();ctx.arc(1,-57,15.5,Math.PI,0);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(8,35,65,0.5)';ctx.lineWidth=2;ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,0.55)';ctx.lineWidth=1.6;
  for(const ox of[-8,-2,5,11]){ctx.beginPath();ctx.moveTo(ox,-70+Math.abs(ox)*0.35);ctx.lineTo(ox+2,-58);ctx.stroke();}
  drawEmblem(c.emblem,2,-65,4.6,'rgba(255,255,255,0.92)');
  /* ear flaps */
  ctx.fillStyle=mix(c.cap,'#000000',0.16);rr(-15,-59,8,13,4);ctx.fill();rr(10,-59,8,11,4);ctx.fill();
  ctx.fillStyle='#ffffff';rr(-15,-63,33,7,4.5);ctx.fill();
  ctx.strokeStyle='rgba(150,190,220,0.55)';ctx.lineWidth=1.3;rr(-15,-63,33,7,4.5);ctx.stroke();
  ctx.fillStyle=c.cap;rr(7,-61,19,5,3);ctx.fill();
  ctx.strokeStyle='rgba(8,35,65,0.4)';ctx.lineWidth=1.4;rr(7,-61,19,5,3);ctx.stroke();
  if(c.hairStyle==='crown'){poly([[-11,-68],[-11,-80],[-4,-71],[1,-84],[7,-71],[13,-80],[13,-68]],'#ffd34d','rgba(120,75,0,0.65)',1.8);
   ctx.fillStyle='#ff4d6d';ctx.beginPath();ctx.arc(1,-72,3,0,6.29);ctx.fill();
   ctx.fillStyle='#5de8ff';ctx.beginPath();ctx.arc(-6,-70,2.2,0,6.29);ctx.arc(8,-70,2.2,0,6.29);ctx.fill();}
  else{ctx.strokeStyle='#dff6ff';ctx.lineWidth=2.6;
   ctx.beginPath();ctx.moveTo(1,-71);ctx.quadraticCurveTo(2,-75,1,-74+pomBounce);ctx.stroke();
   ctx.fillStyle='#eaf9ff';ctx.beginPath();ctx.arc(1,-75+pomBounce,6.6,0,6.29);ctx.fill();
   ctx.strokeStyle='rgba(150,200,230,0.6)';ctx.lineWidth=1.2;ctx.stroke();
   ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(-1.4,-77.4+pomBounce,2.6,0,6.29);ctx.fill();}
 }
 ctx.restore();
 if(Math.abs(p.vx)>320||p.vy<-900){ctx.strokeStyle='#ffffff88';ctx.lineWidth=3;ctx.lineCap='round';
  for(let i=0;i<3;i++){const ly=y-16-i*17;ctx.beginPath();ctx.moveTo(p.x-p.face*27,ly);ctx.lineTo(p.x-p.face*(56+Math.abs(p.vx)*0.06),ly);ctx.stroke();}}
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
   (c.desc+' · '+(c.unlock==='free'?'Free starter':c.unlock==='ad'?(IS_NATIVE?'1,000 coins earned by playing':'Unlock with 1 rewarded ad'):c.unlock.toLocaleString()+' coins'))+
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
