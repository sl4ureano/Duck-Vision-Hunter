// Duck Vision Hunter - versão estável reestruturada
// Base: index(3).html enviado pelo usuário.
// Objetivo: manter visual/fluidez da versão estável e corrigir bugs da reestruturação.

const canvas=document.getElementById('game'),ctx=canvas.getContext('2d'),video=document.getElementById('cameraView');
let W=innerWidth,H=innerHeight,DPR=Math.max(1,devicePixelRatio||1);function resize(){W=innerWidth;H=innerHeight;canvas.width=W*DPR;canvas.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0)}resize();addEventListener('resize',resize);
const scoreEl=document.getElementById('scoreEl'),roundEl=document.getElementById('roundEl'),ammoEl=document.getElementById('ammoEl'),hitTrackEl=document.getElementById('hitTrackEl'),duckLeftEl=document.getElementById('duckLeftEl'),statusEl=document.getElementById('status'),soundBtn=document.getElementById('soundBtn');
let running=false,paused=false,useMouse=true,soundOn=true,score=0,round=1,ammo=3,hitsThisSet=0,state='intro',stateT=0,aim={x:W/2,y:H/2},duck=null,particles=[],dog={mode:'intro',t:0,x:W*.5,y:H-130},lastShotAt=0,shootFlash=0,rightArmed=false,rightWasFist=false;
let audioCtx=null;function ac(){if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();return audioCtx}function tone(freq,dur,type='square',gain=.08,slide=0){if(!soundOn)return;const a=ac(),o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(freq,a.currentTime);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),a.currentTime+dur);g.gain.setValueAtTime(gain,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+dur);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+dur)}
function soundShot(){tone(90,.05,'square',.22,-40);tone(170,.08,'sawtooth',.12,-90)}function soundQuack(){tone(460,.08,'square',.08,-130);setTimeout(()=>tone(360,.10,'square',.07,-90),75)}function soundFall(){tone(620,.12,'triangle',.08,-220);setTimeout(()=>tone(260,.22,'sine',.10,-160),90)}function soundLaugh(){[260,330,260,330,260,390].forEach((f,i)=>setTimeout(()=>tone(f,.08,'square',.09,40),i*90))}
function fmt(n){return String(n).padStart(6,'0')}function hud(){scoreEl.textContent=fmt(score);roundEl.textContent=round;ammoEl.textContent='●'.repeat(ammo)+'○'.repeat(3-ammo);hitTrackEl.textContent=Array.from({length:10},(_,i)=>i<hitsThisSet?'🦆':'○').join(' ');duckLeftEl.textContent=duck&&duck.alive?1:0}
function rand(a,b){return Math.random()*(b-a)+a}function startGame(){ac().resume&&ac().resume();running=true;paused=false;score=0;round=1;hitsThisSet=0;particles=[];dog={mode:'intro',t:0,x:W*.5,y:H-118};state='dogIntro';stateT=0;duck=null;ammo=3;hud()}document.getElementById('startBtn').onclick=startGame;document.getElementById('mouseBtn').onclick=()=>{useMouse=true;statusEl.textContent='Modo mouse ativo. Clique para atirar.'};soundBtn.onclick=()=>{soundOn=!soundOn;soundBtn.textContent='SOM: '+(soundOn?'LIGADO':'DESLIGADO')};addEventListener('keydown',e=>{if(e.key==='Escape')paused=!paused});canvas.addEventListener('mousemove',e=>{if(useMouse){aim.x=e.clientX;aim.y=e.clientY}});canvas.addEventListener('click',()=>{if(useMouse)shoot()});
function nextRound(delay=900){setTimeout(()=>{if(!running)return;round++;ammo=3;state='flying';stateT=0;dog.mode='none';spawnDuck();hud()},delay)}function spawnDuck(){const fromLeft=Math.random()>.5;duck={alive:true,falling:false,escaped:false,x:fromLeft?-70:W+70,y:rand(120,H*.48),vx:fromLeft?rand(4.5,7.3):rand(-7.3,-4.5),vy:rand(-2,2),size:64,flap:0,quack:0};soundQuack()}function shoot(){if(!running||paused||!duck||!duck.alive||duck.falling||ammo<=0)return;const now=performance.now();if(now-lastShotAt<260)return;lastShotAt=now;ammo--;shootFlash=7;soundShot();const dx=aim.x-duck.x,dy=aim.y-duck.y,dist=Math.hypot(dx,dy);if(dist<duck.size*.58){duck.alive=false;duck.falling=true;score+=500;hitsThisSet++;soundFall();for(let i=0;i<28;i++)particles.push({x:duck.x,y:duck.y,vx:rand(-5,5),vy:rand(-6,2),life:rand(25,55),c:i%2?'#fff':'#86421f'});state='falling';stateT=0;nextRound(1200)}else if(ammo===0){state='laugh';stateT=0;dog={mode:'laugh',t:0,x:W*.5,y:H-118};soundLaugh();nextRound(1450)}hud()}
function drawBg(){const sky=ctx.createLinearGradient(0,0,0,H*.7);sky.addColorStop(0,'#1d9cff');sky.addColorStop(1,'#9ed8ff');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);drawCloud(W*.55,95,1.6);drawCloud(W*.37,220,.7);drawCloud(W*.82,175,1.0);ctx.fillStyle='#2d8c31';for(let i=0;i<30;i++){let x=i*70-30,y=H*.56+Math.sin(i)*15;ctx.beginPath();ctx.arc(x,y,80,Math.PI,0);ctx.fill()}drawPine(W*.74,H*.57,1.1);drawPine(W*.82,H*.57,.9);drawTree(130,H*.62,1.25);drawBush(W*.88,H*.64,1.1);drawGrass(H*.60,H*.80);ctx.fillStyle='#c98225';ctx.fillRect(0,H*.80,W,H*.13);ctx.fillStyle='#6b3f00';ctx.fillRect(0,H*.92,W,H*.08);for(let i=0;i<80;i++){ctx.fillStyle=i%2?'#9b6710':'#e0a13b';ctx.beginPath();ctx.ellipse((i*97)%W,H*.82+(i*41)%(H*.09),rand(4,17),rand(2,6),0,0,Math.PI*2);ctx.fill()}ctx.fillStyle='#1d160b';for(let i=0;i<W;i+=18){ctx.fillRect(i,H*.92+rand(0,20),16,rand(8,24))}}
function drawCloud(x,y,s){ctx.fillStyle='rgba(255,255,255,.95)';for(const p of [[0,0,38],[40,-18,48],[88,-10,40],[125,4,28],[-35,8,28]]){ctx.beginPath();ctx.arc(x+p[0]*s,y+p[1]*s,p[2]*s,0,Math.PI*2);ctx.fill()}ctx.fillRect(x-55*s,y+3*s,190*s,25*s)}
function drawTree(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.lineWidth=5;ctx.strokeStyle='#4b2407';ctx.fillStyle='#874011';ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(15,-130,-8,-230,28,-330);ctx.lineTo(58,-330);ctx.bezierCurveTo(25,-210,60,-120,42,0);ctx.closePath();ctx.fill();ctx.stroke();function limb(a,b,c,d,w){ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke()}limb(20,-170,-70,-245,18);limb(28,-210,110,-285,18);limb(25,-255,-20,-360,15);for(const c of [[-70,-260,58],[110,-295,58],[-5,-382,66],[60,-365,50],[-110,-210,50]]){ctx.fillStyle='#74c914';ctx.strokeStyle='#156515';ctx.lineWidth=4;ctx.beginPath();ctx.arc(c[0],c[1],c[2],0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#9ff02a';ctx.globalAlpha=.45;ctx.beginPath();ctx.arc(c[0]-15,c[1]-15,c[2]*.55,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1}ctx.restore()}
function drawPine(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#6b3f12';ctx.fillRect(-8,-80,16,80);ctx.fillStyle='#137c2d';for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(0,-210+i*38);ctx.lineTo(-70+i*8,-70+i*22);ctx.lineTo(70-i*8,-70+i*22);ctx.closePath();ctx.fill()}ctx.restore()}
function drawBush(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#64bd1d';ctx.strokeStyle='#225e10';ctx.lineWidth=5;for(const p of [[0,0,60],[-45,22,45],[45,25,48],[5,-35,45]]){ctx.beginPath();ctx.arc(p[0],p[1],p[2],0,Math.PI*2);ctx.fill();ctx.stroke()}ctx.restore()}
function drawGrass(y1,y2){ctx.fillStyle='#65bc20';ctx.fillRect(0,y1,W,y2-y1);ctx.strokeStyle='#075b12';ctx.lineWidth=3;for(let x=0;x<W;x+=10){let h=rand(35,95),y=y2-rand(0,45);ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+rand(-15,15),y-h*.45,x+rand(-8,8),y-h);ctx.stroke()}ctx.fillStyle='#8ee51e';for(let x=0;x<W;x+=35){ctx.beginPath();ctx.moveTo(x,y2);ctx.lineTo(x+15,y1+rand(5,50));ctx.lineTo(x+30,y2);ctx.fill()}}
function drawDuck(d){ctx.save();ctx.translate(d.x,d.y);if(d.vx<0)ctx.scale(-1,1);if(d.falling)ctx.rotate(Math.PI*.45);const s=d.size;d.flap+=.35;const flap=Math.sin(d.flap)*18;ctx.lineWidth=4;ctx.strokeStyle='#141414';ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(-8,flap,s*.42,s*.16,-.6,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(0,0,s*.48,s*.25,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#0c7c2b';ctx.beginPath();ctx.arc(s*.38,-s*.16,s*.18,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#ff8a00';ctx.beginPath();ctx.moveTo(s*.52,-s*.17);ctx.lineTo(s*.82,-s*.08);ctx.lineTo(s*.52,-.01*s);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(-s*.20,s*.18,s*.12,s*.06,.8,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(s*.43,-s*.22,5,0,Math.PI*2);ctx.fill();ctx.restore()}
function drawDog(){
  if(dog.mode==='none')return;
  const t=dog.t++;
  let y=H-105;

  if(dog.mode==='intro'){
    y=H-95-Math.min(78,t*2.2);
    if(t>82)dog.mode='none';
  }

  if(dog.mode==='laugh'){
    y=H-112-Math.sin(t*.22)*7;
    // cachorro ri só uma vez e depois some
    if(t>95){
      dog.mode='none';
      return;
    }
  }

  ctx.save();
  ctx.translate(dog.x,y);
  const laugh = dog.mode==='laugh';
  const bob = laugh ? Math.sin(t*.35)*2 : 0;

  ctx.lineJoin='round';
  ctx.lineCap='round';
  ctx.strokeStyle='#1b0f08';
  ctx.lineWidth=4;

  // braços/patas na frente do corpo, como no clássico
  ctx.fillStyle='#9a4f18';
  ctx.beginPath();
  ctx.ellipse(-30,-4,18,42,-.28,0,Math.PI*2);
  ctx.ellipse(30,-4,18,42,.28,0,Math.PI*2);
  ctx.fill();
  ctx.stroke();

  // corpo marrom que sai do mato
  ctx.fillStyle='#a7581c';
  ctx.beginPath();
  ctx.ellipse(0,10,43,52,0,0,Math.PI*2);
  ctx.fill();
  ctx.stroke();

  // peito/focinho baixo branco com pintas pretas
  ctx.fillStyle='#fff7e8';
  ctx.beginPath();
  ctx.moveTo(-28,-2);
  ctx.quadraticCurveTo(0,20,28,-2);
  ctx.quadraticCurveTo(24,44,0,49);
  ctx.quadraticCurveTo(-24,44,-28,-2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // cabeça
  ctx.save();
  ctx.translate(0,-54+bob);

  // orelhas pretas longas e caídas, bem de cachorro/beagle
  ctx.fillStyle='#070707';
  ctx.beginPath();
  ctx.moveTo(-29,-18);
  ctx.bezierCurveTo(-68,-29,-78,4,-61,35);
  ctx.bezierCurveTo(-45,63,-21,39,-25,6);
  ctx.bezierCurveTo(-26,-5,-27,-12,-29,-18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(29,-18);
  ctx.bezierCurveTo(68,-29,78,4,61,35);
  ctx.bezierCurveTo(45,63,21,39,25,6);
  ctx.bezierCurveTo(26,-5,27,-12,29,-18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // crânio marrom
  ctx.fillStyle='#b35d1e';
  ctx.beginPath();
  ctx.ellipse(0,-2,37,44,0,0,Math.PI*2);
  ctx.fill();
  ctx.stroke();

  // faixa central mais clara
  ctx.fillStyle='#d47a28';
  ctx.beginPath();
  ctx.moveTo(-10,-38);
  ctx.quadraticCurveTo(0,-50,10,-38);
  ctx.lineTo(8,-2);
  ctx.quadraticCurveTo(0,9,-8,-2);
  ctx.closePath();
  ctx.fill();

  // olhos grandes e próximos
  ctx.fillStyle='#fff';
  ctx.beginPath();
  ctx.ellipse(-11,-17,10,16,0,0,Math.PI*2);
  ctx.ellipse(11,-17,10,16,0,0,Math.PI*2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle='#111';
  ctx.beginPath();
  ctx.ellipse(-8,-14,4,7,0,0,Math.PI*2);
  ctx.ellipse(8,-14,4,7,0,0,Math.PI*2);
  ctx.fill();

  // focinho branco grande/quadrado
  ctx.fillStyle='#fff7e8';
  ctx.beginPath();
  ctx.moveTo(-33,2);
  ctx.quadraticCurveTo(-39,26,-22,39);
  ctx.quadraticCurveTo(0,52,22,39);
  ctx.quadraticCurveTo(39,26,33,2);
  ctx.quadraticCurveTo(15,11,0,8);
  ctx.quadraticCurveTo(-15,11,-33,2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // pintinhas do focinho
  ctx.fillStyle='#111';
  for(const p of [[-22,19],[-12,12],[-5,25],[10,13],[21,20],[2,34]]){
    ctx.beginPath();
    ctx.arc(p[0],p[1],2.6,0,Math.PI*2);
    ctx.fill();
  }

  // nariz preto grande
  ctx.beginPath();
  ctx.ellipse(0,7,11,8,0,0,Math.PI*2);
  ctx.fill();

  // sorriso / risada
  ctx.strokeStyle='#111';
  ctx.lineWidth=3;
  ctx.beginPath();
  if(laugh){
    ctx.moveTo(-20,28);
    ctx.quadraticCurveTo(0,45,20,28);
  }else{
    ctx.moveTo(-17,28);
    ctx.quadraticCurveTo(0,38,17,28);
  }
  ctx.stroke();

  if(laugh){
    ctx.fillStyle='#e44531';
    ctx.beginPath();
    ctx.ellipse(0,35,8,10,0,0,Math.PI*2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();

  // mãos/patas em cima do peito
  ctx.fillStyle='#fff7e8';
  ctx.beginPath();
  ctx.ellipse(-22,17,15,12,-.2,0,Math.PI*2);
  ctx.ellipse(22,17,15,12,.2,0,Math.PI*2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle='#111';
  ctx.lineWidth=2;
  for(const x of [-28,-22,-16,16,22,28]){
    ctx.beginPath();
    ctx.moveTo(x,8);
    ctx.lineTo(x+1,21);
    ctx.stroke();
  }

  // mato em primeiro plano escondendo a parte baixa do cachorro
  ctx.fillStyle='#65bc20';
  ctx.strokeStyle='#075b12';
  ctx.lineWidth=3;
  for(let gx=-68;gx<=68;gx+=9){
    const h=28+((gx*gx)%19);
    ctx.beginPath();
    ctx.moveTo(gx,58);
    ctx.quadraticCurveTo(gx+Math.sin(gx)*8,58-h*.55,gx+Math.cos(gx)*7,58-h);
    ctx.stroke();
  }

  if(laugh){
    ctx.fillStyle='#fff';
    ctx.strokeStyle='#111';
    ctx.lineWidth=5;
    ctx.font='900 28px Arial';
    ctx.textAlign='center';
    ctx.strokeText('HAHA!',0,-132+bob);
    ctx.fillText('HAHA!',0,-132+bob);
  }

  ctx.restore();
}
function drawAim(){ctx.save();ctx.strokeStyle=shootFlash?'#fff100':'#111';ctx.lineWidth=5;ctx.beginPath();ctx.arc(aim.x,aim.y,38,0,Math.PI*2);ctx.moveTo(aim.x-58,aim.y);ctx.lineTo(aim.x-16,aim.y);ctx.moveTo(aim.x+16,aim.y);ctx.lineTo(aim.x+58,aim.y);ctx.moveTo(aim.x,aim.y-58);ctx.lineTo(aim.x,aim.y-16);ctx.moveTo(aim.x,aim.y+16);ctx.lineTo(aim.x,aim.y+58);ctx.stroke();ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke();if(shootFlash>0){ctx.globalAlpha=shootFlash/7;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(aim.x,aim.y,70,0,Math.PI*2);ctx.fill();shootFlash--}ctx.restore()}
function update(){if(!running||paused)return;stateT++;if(state==='dogIntro'&&stateT>95){state='flying';spawnDuck()}if(duck&&duck.alive&&!duck.falling){duck.x+=duck.vx;duck.y+=duck.vy;if(duck.y<90||duck.y>H*.54)duck.vy*=-1;duck.quack++;if(duck.quack%95===0)soundQuack();if(duck.x<-110||duck.x>W+110){duck.alive=false;state='laugh';dog={mode:'laugh',t:0,x:W*.5,y:H-118};soundLaugh();nextRound(1450)}}if(duck&&duck.falling){duck.y+=8;duck.x+=duck.vx*.25;if(duck.y>H*.80)duck=null}for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.22;p.life--}particles=particles.filter(p=>p.life>0);hud()}
function drawParticles(){for(const p of particles){ctx.globalAlpha=Math.max(0,p.life/55);ctx.fillStyle=p.c;ctx.beginPath();ctx.ellipse(p.x,p.y,5,12,p.vx,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1}}
function loop(){update();drawBg();if(duck&&(duck.alive||duck.falling))drawDuck(duck);drawParticles();drawDog();drawAim();if(!running){ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(0,0,W,H);ctx.fillStyle='white';ctx.textAlign='center';ctx.font='900 42px Arial';ctx.fillText('APERTE START PARA COMEÇAR',W/2,H*.46);ctx.font='900 24px Arial';ctx.fillText('1 pato por round · 3 munições · mão esquerda mira · mão direita atira',W/2,H*.52)}if(paused){ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(0,0,W,H);ctx.fillStyle='white';ctx.font='900 60px Arial';ctx.textAlign='center';ctx.fillText('PAUSADO',W/2,H/2)}requestAnimationFrame(loop)}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}function isFist(hand){const wrist=hand[0];let closed=0;for(const tip of [8,12,16,20])if(dist(hand[tip],wrist)<.27)closed++;return closed>=3}function center(hand){let x=0,y=0;for(const p of hand){x+=p.x;y+=p.y}return{x:x/hand.length,y:y/hand.length}}
async function startCamera(){
  useMouse=false;
  statusEl.textContent='Câmera ativa. Mão esquerda mira. Abra a mão direita para armar, feche para atirar.';

  const hands=new Hands({locateFile:f=>`https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}`});
  hands.setOptions({
    maxNumHands:2,
    modelComplexity:1,
    minDetectionConfidence:.65,
    minTrackingConfidence:.65
  });

  hands.onResults(res=>{
    if(!res.multiHandLandmarks||!res.multiHandedness)return;

    let leftHand=null;
    let rightHand=null;

    for(let i=0;i<res.multiHandLandmarks.length;i++){
      const hand=res.multiHandLandmarks[i];
      const raw=res.multiHandedness[i].label;

      // O vídeo está espelhado no CSS. Invertemos para representar a mão do jogador.
      const playerHand=raw==='Left'?'Right':'Left';

      if(playerHand==='Left')leftHand=hand;
      if(playerHand==='Right')rightHand=hand;
    }

    // Mira sempre com a mão esquerda do jogador.
    // A mão direita nunca rouba a mira quando as duas aparecem.
    if(leftHand){
      const c=center(leftHand);
      aim.x=(1-c.x)*W;
      aim.y=c.y*H;
    }

    // Tiro intencional: precisa abrir para armar e fechar para disparar uma vez.
    if(rightHand){
      const fist=isFist(rightHand);
      if(!fist)rightArmed=true;
      if(fist&&rightArmed&&!rightWasFist){
        shoot();
        rightArmed=false;
      }
      rightWasFist=fist;
    }else{
      rightWasFist=false;
    }
  });

  const cam=new Camera(video,{
    onFrame:async()=>hands.send({image:video}),
    width:640,
    height:480
  });

  cam.start();
}
document.getElementById('camBtn').onclick=startCamera;hud();loop();
