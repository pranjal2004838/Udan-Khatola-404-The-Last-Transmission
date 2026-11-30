// Matter.js 2D Active-Ragdoll Physics World (1376x768 matched to assets/terrace-scene.jpg)
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const lerp=(a,b,k)=>a+(b-a)*k;
const sm=k=>{k=clamp(k,0,1);return k*k*(3-2*k);};
const shortDiff=(t,c)=>{let d=(t-c)%(Math.PI*2);return d>Math.PI?d-Math.PI*2:d<-Math.PI?d+Math.PI*2:d;};
export const UFO_T=1.15; // seconds PK rides inside the crashing UFO before being thrown out

export function createPhysicsWorld({Matter=globalThis.Matter,onCrashImpact=()=>{}}={}){
  if(!Matter)throw new Error('Matter.js must be loaded before creating physics world');
  const{Engine,World,Bodies,Body,Constraint,Composite,Events}=Matter;
  const engine=Engine.create({gravity:{x:0,y:1.65,scale:0.001},positionIterations:10,velocityIterations:8,constraintIterations:4});
  const C={FPK:2,FPA:4,BPK:16,BPA:32,BBE:64};

  const stat=(x,y,w,h,cat,mask,ex={})=>Bodies.rectangle(x,y,w,h,{isStatic:true,collisionFilter:{category:cat,mask},...ex});
  const pkFloor=stat(290,666,540,60,C.FPK,C.BPK,{friction:.95,restitution:.05});
  World.add(engine.world,[pkFloor,stat(75,440,60,500,C.FPK,C.BPK,{friction:.5}),stat(620,658,340,60,C.FPA,C.BPA,{friction:.9}),stat(535,455,24,130,C.FPA,C.BPA,{angle:.16,restitution:.3,friction:.5})]);

  const pin=(a,pa,b,pb,st=.92,len=0,dp=.08)=>Constraint.create({bodyA:a,pointA:pa,bodyB:b,pointB:pb,stiffness:st,length:len,damping:dp});
  const box=(x,y,w,h,g,cat,mask,ex={})=>Bodies.rectangle(x,y,w,h,{friction:.8,frictionAir:.04,restitution:.04,collisionFilter:{group:g,category:cat,mask},...ex});
  const circ=(x,y,r,g,cat,mask,ex={})=>Bodies.circle(x,y,r,{frictionAir:.04,collisionFilter:{group:g,category:cat,mask},...ex});

  function buildHuman({grp,cat,mask,cx,cy,s=1,p,limbUp=false,armLen=38}){
    const comp=Composite.create({label:p});
    const pelvis=box(cx,cy,40*s,26*s,grp,cat,mask,{density:.0028,label:`${p}-pelvis`});
    const torso=box(cx,cy-46*s,44*s,68*s,grp,cat,mask,{density:.0024,label:`${p}-torso`});
    const head=circ(cx,cy-102*s,23*s,grp,cat,mask,{density:.0014,friction:.6,restitution:.05,label:`${p}-head`});
    const thighL=box(cx-10*s,cy+30*s,17*s,48*s,grp,cat,mask,{density:.0019,label:`${p}-thigh-l`});
    const shinL=box(cx-10*s,cy+72*s,15*s,50*s,grp,cat,mask,{density:.0021,friction:.95,label:`${p}-shin-l`});
    const thighR=box(cx+10*s,cy+30*s,17*s,48*s,grp,cat,mask,{density:.0019,label:`${p}-thigh-r`});
    const shinR=box(cx+10*s,cy+72*s,15*s,50*s,grp,cat,mask,{density:.0021,friction:.95,label:`${p}-shin-r`});
    const aOff=limbUp?-armLen*s:armLen*s;
    const armL=box(cx-24*s,cy-52*s,13*s,armLen*s,grp,cat,mask,{density:.0011,label:`${p}-arm-l`});
    const foreL=box(cx-24*s,cy-52*s+aOff*.85,11*s,(armLen-4)*s,grp,cat,mask,{density:.0009,label:`${p}-fore-l`});
    const armR=box(cx+24*s,cy-52*s,13*s,armLen*s,grp,cat,mask,{density:.0011,label:`${p}-arm-r`});
    const foreR=box(cx+24*s,cy-52*s+aOff*.85,11*s,(armLen-4)*s,grp,cat,mask,{density:.0009,label:`${p}-fore-r`});
    const ay=limbUp?15*s:-16*s;
    Composite.add(comp,[
      pelvis,torso,head,thighL,shinL,thighR,shinR,armL,foreL,armR,foreR,
      pin(pelvis,{x:0,y:-10*s},torso,{x:0,y:32*s},.95),
      pin(torso,{x:0,y:-34*s},head,{x:0,y:22*s},.9,0,.15),
      pin(pelvis,{x:-9*s,y:5*s},thighL,{x:0,y:-20*s},.94),pin(thighL,{x:0,y:21*s},shinL,{x:0,y:-22*s},.94),
      pin(pelvis,{x:9*s,y:5*s},thighR,{x:0,y:-20*s},.94),pin(thighR,{x:0,y:21*s},shinR,{x:0,y:-22*s},.94),
      pin(torso,{x:-19*s,y:-22*s},armL,{x:0,y:ay},.9),pin(armL,{x:0,y:-ay},foreL,{x:0,y:ay},.9),
      pin(torso,{x:19*s,y:-22*s},armR,{x:0,y:ay},.9),pin(armR,{x:0,y:-ay},foreR,{x:0,y:ay},.9),
    ]);
    return{comp,pelvis,torso,head,thighL,shinL,thighR,shinR,armL,foreL,armR,foreR,parts:[pelvis,torso,head,thighL,shinL,thighR,shinR,armL,foreL,armR,foreR]};
  }

  // 1. PK (arms hang down: angle 0 = down, negative = toward Papa on the right) — hidden off-screen until UFO ejects him
  const pkG=-1,pk=buildHuman({grp:pkG,cat:C.BPK,mask:C.FPK,cx:285,cy:532,s:.96,p:'pk'});
  const helmet=circ(285,424,17,pkG,0,0,{density:.0005,frictionAir:.04,label:'pk-helmet'});
  pk.helmet=helmet;pk.parts.push(helmet);
  Composite.add(pk.comp,[helmet,pin(pk.head,{x:0,y:-10},helmet,{x:0,y:2},.24,0,.18)]);
  World.add(engine.world,pk.comp);
  for(const b of pk.parts){if(b!==helmet)b.collisionFilter.mask=0;Body.translate(b,{x:-525,y:-732});}

  // 2. PAPA seated in cane chair
  const papaG=-2,hx=592,hy=508;
  const papa=(()=>{
    const comp=Composite.create({label:'papa'});
    const pelvis=box(hx,hy,44,28,papaG,C.BPA,C.FPA,{density:.0032,label:'papa-pelvis'});
    const torso=box(hx-10,hy-50,50,76,papaG,C.BPA,C.FPA,{density:.0026,angle:-.1,label:'papa-torso'});
    const head=circ(hx-14,hy-114,25,papaG,C.BPA,C.FPA,{density:.0014,label:'papa-head'});
    const glasses=box(hx-8,hy-114,40,12,papaG,0,0,{density:.0004,frictionAir:.05,label:'papa-glasses'});
    const thighL=box(hx+30,hy+6,62,20,papaG,C.BPA,C.FPA,{density:.002,angle:.16,label:'papa-thigh-l'});
    const thighR=box(hx+34,hy+12,64,21,papaG,C.BPA,C.FPA,{density:.002,angle:.2,label:'papa-thigh-r'});
    const shinL=box(hx+62,hy+56,16,86,papaG,C.BPA,C.FPA,{density:.0022,friction:.9,label:'papa-shin-l'});
    const shinR=box(hx+70,hy+60,16,88,papaG,C.BPA,C.FPA,{density:.0022,friction:.9,label:'papa-shin-r'});
    const armL=box(hx-24,hy-62,14,40,papaG,C.BPA,C.FPA,{density:.0012,label:'papa-arm-l'});
    const foreL=box(hx-10,hy-34,12,38,papaG,C.BPA,C.FPA,{density:.001,label:'papa-fore-l'});
    const armR=box(hx+12,hy-60,14,40,papaG,C.BPA,C.FPA,{density:.0012,label:'papa-arm-r'});
    const foreR=box(hx+38,hy-42,12,38,papaG,C.BPA,C.FPA,{density:.001,label:'papa-fore-r'});
    Composite.add(comp,[
      pelvis,torso,head,glasses,thighL,thighR,shinL,shinR,armL,foreL,armR,foreR,
      Constraint.create({pointA:{x:hx,y:hy},bodyB:pelvis,pointB:{x:0,y:0},stiffness:.45,length:0,damping:.2}),
      pin(head,{x:6,y:1},glasses,{x:0,y:0},.15,0,.16),
      pin(pelvis,{x:-4,y:-11},torso,{x:0,y:36},.95),pin(torso,{x:0,y:-38},head,{x:0,y:23},.92,0,.14),
      pin(pelvis,{x:4,y:2},thighL,{x:-26,y:0},.95),pin(thighL,{x:27,y:0},shinL,{x:0,y:-40},.95),
      pin(pelvis,{x:10,y:5},thighR,{x:-26,y:0},.95),pin(thighR,{x:27,y:0},shinR,{x:0,y:-40},.95),
      pin(torso,{x:-20,y:-24},armL,{x:0,y:-16},.9),pin(armL,{x:0,y:16},foreL,{x:0,y:-15},.9),
      pin(torso,{x:20,y:-22},armR,{x:0,y:-16},.9),pin(armR,{x:0,y:16},foreR,{x:0,y:-15},.9),
    ]);
    World.add(engine.world,comp);
    return{comp,pelvis,torso,head,glasses,thighL,thighR,shinL,shinR,armL,foreL,armR,foreR};
  })();

  // 3. BETA (arms built pointing up: angle 0 = up, ±π = down, + = toward right) + ROOF ANTENNA
  const betaG=-3,beta=buildHuman({grp:betaG,cat:C.BBE,mask:0,cx:978,cy:504,s:.86,p:'beta',limbUp:true,armLen:34});
  const cowlick=circ(978,384,7,betaG,0,0,{density:.0002,frictionAir:.05,label:'beta-cowlick'});
  const antWings=box(1062,148,108,22,betaG,0,0,{density:.0009,frictionAir:.08,label:'roof-antenna'});
  const roofGrip=pin(beta.foreL,{x:0,y:-12},antWings,{x:32,y:4},0,0,.18);
  beta.cowlick=cowlick;beta.antWings=antWings;beta.roofGrip=roofGrip;
  Composite.add(beta.comp,[cowlick,antWings,roofGrip,pin(beta.head,{x:0,y:-20},cowlick,{x:0,y:7},.14,0,.14)]);
  World.add(engine.world,beta.comp);

  // Ladder geometry from the painted background (feet path bottom -> top rung)
  const LAD0={x:1100,y:690},LAD1={x:1222,y:338},RUNGS=6,RUNG_T=.35,WALK_T=.9,STAND_T=.35,MOUNT_T=.45;
  const CLIMB_END=STAND_T+WALK_T+RUNGS*RUNG_T+MOUNT_T;

  let act=0,time=0,pkPresent=false,pkStandGain=1,pkCrashed=false,pkReleased=false,pkCrashAt=0,pkBeamLift=false,pkBeamedInside=false;
  let pkMood='confused',papaMood='calm',betaMood='confused',papaPoint='none',pkSpk=false,papaSpk=false,betaSpk=false,paperOpen=true;
  let antennaDeg=0,wingTiltDeg=-28,betaLocked=false,betaZone='far',gustActive=false,betaStage='study',climbStart=0;
  let pkAction='',pkActionT=0,papaAction='',papaActionT=0,betaAction='',betaActionT=0,ufoEnterAt=null,ufoReturnAt=0,accum=0;
  let dragTarget=null,dragPoint={x:0,y:0};

  const driveAngle=(b,tgt,kp,kd=.28)=>Body.setAngularVelocity(b,clamp(b.angularVelocity*(1-kd)+shortDiff(tgt,b.angle)*kp,-.3,.3));
  const pose=(rig,map,kp,kd=.28)=>{for(const[k,v]of Object.entries(map))if(rig[k])driveAngle(rig[k],v,kp,kd);};
  const liftTo=(b,tx,ty,kx,ky,mx=6,my=7)=>Body.setVelocity(b,{x:b.velocity.x*.84+clamp((tx-b.position.x)*kx,-mx,mx),y:b.velocity.y*.82+clamp((ty-b.position.y)*ky,-my,my)});
  const moveRig=(rig,tx,ty)=>{const dx=tx-rig.pelvis.position.x,dy=ty-rig.pelvis.position.y;for(const b of rig.parts){Body.translate(b,{x:dx,y:dy});Body.setVelocity(b,{x:0,y:0});Body.setAngularVelocity(b,0);}};

  Events.on(engine,'collisionStart',e=>{
    if(pkCrashed||pkAction!=='skyCrash'||!pkReleased)return;
    for(const pair of e.pairs){
      if((pair.bodyA===pkFloor&&pair.bodyB.collisionFilter.group===pkG)||(pair.bodyB===pkFloor&&pair.bodyA.collisionFilter.group===pkG)){
        pkCrashed=true;pkCrashAt=time;onCrashImpact(pk.pelvis.position);break;
      }
    }
  });

  const setPkCol=on=>{for(const b of pk.parts)if(b!==helmet)b.collisionFilter.mask=on?C.FPK:0;};

  function trigger(who,action){
    if(who==='pk'){
      pkAction=action;pkActionT=time;
      if(action==='skyCrash'){
        pkPresent=false;pkCrashed=false;pkReleased=false;pkStandGain=0;pkBeamLift=false;pkBeamedInside=false;setPkCol(false);ufoEnterAt=time;
        moveRig(pk,-110,110);
      }else if(action==='recover'){
        pkPresent=true;pkAction='';pkCrashed=true;pkReleased=true;pkStandGain=1;pkBeamLift=false;setPkCol(true);
        if(ufoEnterAt==null||time-ufoEnterAt<2.5)ufoEnterAt=time-9;
        if(Math.abs(pk.pelvis.position.y-532)>40||Math.abs(pk.pelvis.position.x-285)>90)moveRig(pk,285,532);
      }else if(action==='beamUp'){pkPresent=true;pkBeamLift=true;pkBeamedInside=false;ufoReturnAt=time;setPkCol(false);}
    }else if(who==='papa'){
      papaAction=action;papaActionT=time;
      if(action==='startle'){
        paperOpen=false;
        Body.setVelocity(papa.torso,{x:-4.2,y:-5.2});Body.setVelocity(papa.head,{x:-3.2,y:-5.8});
        Body.setVelocity(papa.glasses,{x:1.4,y:-4.5});Body.setAngularVelocity(papa.glasses,-.2);
        Body.setVelocity(papa.shinL,{x:4.5,y:-3.4});Body.setVelocity(papa.shinR,{x:4.8,y:-3.8});
      }else if(action==='recoilShield'){paperOpen=false;Body.setVelocity(papa.torso,{x:-2.8,y:-2});Body.setAngularVelocity(papa.glasses,.14);}
    }else if(who==='beta'){
      betaAction=action;betaActionT=time;
      if(action==='climbRoof'&&betaStage==='study'){betaStage='climb';climbStart=time;}
      else if(action==='snapRoof'){betaStage='roof';roofGrip.stiffness=.5;moveRig(beta,1148,221);}
      else if(action==='flinch'){Body.setVelocity(beta.head,{x:1.2,y:3.2});Body.setVelocity(beta.pelvis,{x:.8,y:2.2});}
      else if(action==='slip'){Body.setVelocity(beta.shinR,{x:3.2,y:1.8});Body.setAngularVelocity(beta.torso,.12);}
    }
  }

  function stepPk(t){
    if(!pkPresent&&pkAction!=='skyCrash')return;
    const dragPk=dragTarget&&dragTarget.collisionFilter.group===pkG;
    if(pkBeamLift){
      const bt=t-ufoReturnAt;
      if(bt>.9){
        const p=clamp((bt-.9)/2.2,0,1);
        liftTo(pk.pelvis,290+Math.sin(t*3)*6,lerp(532,215,sm(p)),.16,.22,5,5);
        pose(pk,{pelvis:Math.sin(t*2)*.12,torso:Math.sin(t*2.4)*.1,head:Math.cos(t*2)*.12,thighL:.2+Math.sin(t*4)*.25,shinL:.3,thighR:-.2-Math.sin(t*4)*.25,shinR:-.3,armL:2.5+Math.sin(t*6)*.35,foreL:2.6,armR:-2.5-Math.sin(t*6)*.35,foreR:-2.6},.12);
        if(p>=.97)pkBeamedInside=true;
      }else{liftTo(pk.pelvis,285,532,.12,.2);pose(pk,{torso:0,armL:2.4+Math.sin(t*7)*.3,foreL:2.5,armR:-2.4-Math.sin(t*7)*.3,foreR:-2.5},.14);}
      driveAngle(helmet,pk.head.angle,.12,.25);return;
    }
    let gU=null;
    if(pkAction==='skyCrash'){
      const f=t-ufoEnterAt;
      if(f<UFO_T){moveRig(pk,lerp(-110,235,f/UFO_T),110+Math.sin(t*9)*6);pkStandGain=0;}
      else if(!pkReleased){
        pkReleased=true;pkPresent=true;setPkCol(true);moveRig(pk,235,135);
        for(const b of pk.parts)Body.setVelocity(b,{x:2.3,y:-1.8});
        Body.setAngularVelocity(pk.torso,-.05);Body.setAngularVelocity(pk.head,.06);
      }else if(!pkCrashed){
        pkStandGain=0; // free fall: loose limbs flail, gravity does the rest
        pose(pk,{armL:-2.3+Math.sin(t*8)*.5,armR:2.3-Math.sin(t*8)*.5,thighL:-.35+Math.sin(t*6)*.3,thighR:.35-Math.sin(t*6)*.3},.035);
      }else{
        const sc=t-pkCrashAt;
        if(sc<.65)pkStandGain=0;                                    // lies dazed
        else if(sc<1.55)gU={g:sm((sc-.65)/.9),y:588,kneel:true};   // pushes onto one knee
        else if(sc<2.35)gU={g:1,y:lerp(588,532,sm((sc-1.55)/.8)),kneel:sc<1.85}; // rises to stand
        else pkAction='';
        if(gU)pkStandGain=gU.g;
      }
    }else pkStandGain=lerp(pkStandGain,1,.06);

    if(!dragPk&&(pkAction!=='skyCrash'||gU)){
      const g=gU?gU.g:pkStandGain,ty=gU?gU.y:532+Math.abs(Math.sin(t*2.2))*2;
      liftTo(pk.pelvis,lerp(pk.pelvis.position.x,285,.04),ty,.08*g,.16*g,4,5);
      if(gU&&gU.kneel){
        pose(pk,{pelvis:.1,torso:.4,head:.18+Math.sin(t*2.6)*.1,thighL:-.15,shinL:1.45,thighR:-1.3,shinR:.05,armL:-.8,foreL:-.6,armR:-.7,foreR:-.5},.11*g);
      }else{
        const sw=Math.sin(t*1.6)*.04,dz=pkMood==='dizzy'?Math.sin(t*2.4)*.12:0;
        pose(pk,{pelvis:dz*.3,thighL:.06+sw,shinL:-.04,thighR:-.06+sw,shinR:.04},.13*g);
        if(pkAction==='reachHand'&&t-pkActionT<3.6)pose(pk,{torso:.14,head:.22*Math.sin(t*1.1+.4),armR:-1.3+Math.sin(t*2.6)*.1,foreR:-1.5,armL:.2,foreL:-.15},.12*g);
        else if(pkMood==='irritated')pose(pk,{torso:-.1,head:-.16,armL:2.1,foreL:-1.8,armR:-.45,foreR:-.85},.11*g);
        else pose(pk,{torso:.04+dz+sw*.5,head:Math.sin(t*.9)*.22+dz,armL:.16+Math.sin(t*1.3)*.07,foreL:-.2,armR:-.6+Math.sin(t*1.7)*.1,foreR:-1},.11*g);
      }
    }
    driveAngle(helmet,pk.head.angle,.12,.25);
  }

  function stepPapa(t){
    const pLocked=act>=5||papaMood==='yay',pSc=papaAction==='startle'&&t-papaActionT<.35;
    driveAngle(papa.pelvis,.04,.18);
    if(!pSc)pose(papa,{thighL:.16,thighR:.2,shinL:.02+Math.sin(t*1.4)*.02,shinR:.04-Math.sin(t*1.4)*.02},.14);
    driveAngle(papa.glasses,papa.head.angle+(papaMood==='scared'?-.22:papaMood==='confused'?-.14:0),.07,.16);
    if(pSc)return;
    const dhak=(papaMood==='scared')&&((t*1.2)%1<.16)?-.05:0;
    if(pLocked)pose(papa,{torso:-.08+Math.sin(t*2)*.04,head:Math.sin(t*2.4)*.1,armL:2.1+Math.sin(t*5)*.2,foreL:2.4,armR:-2.1-Math.cos(t*5)*.2,foreR:-2.3},.12);
    else if(paperOpen&&papaMood==='calm')pose(papa,{torso:-.1+Math.sin(t*1.1)*.02,head:.12+Math.sin(t*.8)*.04,armL:-1.05,foreL:-1.85,armR:-1.1,foreR:-1.9},.13);
    else if(papaAction==='recoilShield'&&t-papaActionT<2.6)pose(papa,{torso:-.2+dhak,head:-.14,armL:.45,foreL:-1.6,armR:1.05,foreR:1.75},.13);
    else if(papaAction==='facepalm'&&t-papaActionT<2.2)pose(papa,{torso:.06,head:-.18+Math.sin(t*6)*.06,armL:1.8,foreL:-2.15,armR:-.35,foreR:.85},.14);
    else if(papaMood==='scared')pose(papa,{torso:-.2+dhak,head:Math.sin(t*3.5)*.06,armL:1.6,foreL:-2.1,armR:-1.5,foreR:2},.13);
    else if(papaPoint==='upRight')pose(papa,{torso:.08+Math.sin(t*2.4)*.03,head:-.28,armL:.25,foreL:.9,armR:-1.95+Math.sin(t*5)*.12,foreR:-2.15},.14);
    else if(papaPoint==='left'||papaMood==='irritated')pose(papa,{torso:.08+Math.sin(t*2.4)*.03,head:Math.sin(t*2)*.07,armL:1.35+Math.sin(t*4.5)*.12,foreL:1.55,armR:-.3,foreR:-1.1},.14);
    else pose(papa,{torso:.04,head:Math.sin(t*1.2)*.1,armL:1.5,foreL:-2,armR:-.45,foreR:-1.25},.11);
  }

  function stepBeta(t){
    const antRad=clamp(antennaDeg,-85,85)*.0078,tiltRad=clamp(wingTiltDeg,-45,45)*.013,bLocked=betaLocked||act>=5||betaMood==='yay';
    if(dragTarget!==antWings){
      driveAngle(antWings,tiltRad+(gustActive?Math.sin(t*12)*.1:0),.15,.26);
      liftTo(antWings,1062+Math.sin(antRad)*20,148,.18,.25,8,8);
    }
    const DN=3.0; // arms hanging down for the arms-up rig
    if(betaStage==='study'){
      roofGrip.stiffness=0;
      const scared=betaMood==='scared';
      liftTo(beta.pelvis,978+Math.sin(t*1.2)*1.5,504+Math.sin(t*1.7)*1.2,.2,.26);
      // Hunched over the book, chewing pencil-level confusion; legs swing under the stool
      pose(beta,{pelvis:-.08,torso:scared?.05:-.26+Math.sin(t*1.4)*.03,head:scared?.2:-.2+Math.sin(t*1.1)*.08,
        thighL:1.3,shinL:.18+Math.sin(t*3)*.12,thighR:1.26,shinR:.15-Math.sin(t*3)*.12,
        armL:-1.35,foreL:-1.55+Math.sin(t*2)*.1,armR:scared?.4:-1.45,foreR:scared?.2:-1.65},.14);
    }else if(betaStage==='climb'){
      roofGrip.stiffness=0;
      const e=t-climbStart;
      if(e<STAND_T){ // stand up from stool
        const k=sm(e/STAND_T);
        liftTo(beta.pelvis,lerp(978,990,k),lerp(504,541,k),.22,.26);
        pose(beta,{pelvis:0,torso:lerp(-.26,-.05,k),head:-.1,thighL:lerp(1.3,0,k),shinL:0,thighR:lerp(1.26,0,k),shinR:0,armL:-DN,foreL:-DN,armR:DN,foreR:DN},.14);
      }else if(e<STAND_T+WALK_T){ // nervous walk to the ladder
        const k=(e-STAND_T)/WALK_T,ph=(e-STAND_T)*8.5,s=Math.sin(ph);
        liftTo(beta.pelvis,lerp(990,1092,sm(k)),lerp(541,606,sm(k))-Math.abs(Math.cos(ph))*3,.22,.26);
        pose(beta,{pelvis:.04,torso:.08,head:-.25+Math.sin(ph*.5)*.06,thighL:-.45*s,shinL:.35*Math.max(0,s),thighR:.45*s,shinR:.35*Math.max(0,-s),armL:DN+.35*s,foreL:DN+.25*s,armR:-DN+.35*s,foreR:-DN+.25*s},.15);
      }else if(e<STAND_T+WALK_T+RUNGS*RUNG_T){ // rung-by-rung climb: one limb pair at a time
        const c=(e-STAND_T-WALK_T)/RUNG_T,i=Math.floor(c),q=sm(c-i),lift=Math.sin((c-i)*Math.PI),pr=(i+q)/RUNGS,odd=i%2===1;
        const fx=lerp(LAD0.x,LAD1.x,pr),fy=lerp(LAD0.y,LAD1.y,pr);
        liftTo(beta.pelvis,fx-8,fy-84,.28,.3,8,8);
        const legUp=-.15-1.05*lift,legDn=-.25,shUp=1.15*lift,armUp=.25+.55*lift,armHold=.45;
        pose(beta,{pelvis:.12,torso:.24,head:-.12+Math.sin(t*5)*.05,
          thighL:odd?legDn:legUp,shinL:odd?.15:shUp,thighR:odd?legUp:legDn,shinR:odd?shUp:.15,
          armL:odd?armHold:armUp,foreL:odd?armHold-.2:armUp-.3,armR:odd?armUp:armHold,foreR:odd?armUp-.3:armHold-.2},.16);
      }else if(e<CLIMB_END){ // swing a leg over onto the roof slab
        const k=sm((e-(CLIMB_END-MOUNT_T))/MOUNT_T);
        liftTo(beta.pelvis,lerp(LAD1.x-8,1148,k),lerp(LAD1.y-84,221,k)-Math.sin(k*Math.PI)*14,.26,.3,8,8);
        pose(beta,{pelvis:0,torso:lerp(.24,0,k),head:0,thighL:-.9*Math.sin(k*Math.PI),shinL:.6*Math.sin(k*Math.PI),thighR:0,shinR:0,armL:lerp(.4,-1.1,k),foreL:lerp(.3,-1.4,k),armR:lerp(.6,.35,k),foreR:.6},.15);
      }else{betaStage='roof';roofGrip.stiffness=.5;}
    }else{
      roofGrip.stiffness=bLocked?0:.5;
      const shiv=gustActive?Math.sin(t*24)*.08:Math.sin(t*2)*.025,lean=clamp(-antRad*.45,-.26,.26)+shiv;
      const dy=(betaAction==='flinch'&&t-betaActionT<.8)?9:gustActive?6:0;
      liftTo(beta.pelvis,1148+clamp(antRad*18,-14,14)+(bLocked?Math.sin(t*4)*6:0),221+dy-(bLocked?Math.abs(Math.sin(t*7))*6:0),.2,.26,7,7);
      const sl=(betaAction==='slip'&&t-betaActionT<.9)?.55:.12;
      pose(beta,{pelvis:lean*.4,torso:lean+(bLocked?Math.sin(t*4)*.1:0),head:Math.sin(t*1.6)*.1-lean*.3,thighL:-.12+lean*.3,shinL:.08,thighR:sl+lean*.3,shinR:-.08},.14);
      if(bLocked)pose(beta,{armL:-.4+Math.sin(t*6)*.25,foreL:-.2,armR:.4-Math.cos(t*6)*.25,foreR:.2},.13);
      else pose(beta,{armL:-1.1,foreL:-1.45,armR:.35+shiv*2,foreR:.65},.09);
    }
    driveAngle(cowlick,beta.head.angle+Math.sin(t*3)*.2+(gustActive?.45:0),.05,.12);
  }

  function stepSub(dtMs){
    time+=dtMs*.001;const t=time;
    if(dragTarget)Body.applyForce(dragTarget,dragTarget.position,{x:clamp((dragPoint.x-dragTarget.position.x)*.01,-.3,.3),y:clamp((dragPoint.y-dragTarget.position.y)*.01,-.3,.3)});
    stepPk(t);stepPapa(t);stepBeta(t);
    Engine.update(engine,dtMs);
  }

  function step(frameDtMs){accum=Math.min(accum+frameDtMs,50);const S=1000/120;while(accum>=S){stepSub(S);accum-=S;}}
  const pickBody=(x,y)=>{
    const list=[papa.glasses,papa.head,papa.torso,antWings,beta.head,beta.torso];
    if(pkPresent&&!pkBeamedInside&&!(pkAction==='skyCrash'&&!pkReleased))list.unshift(pk.head,helmet,pk.torso,pk.foreR);
    return Matter.Query.point(list,{x,y})[0]||null;
  };

  return{
    engine,pk,papa,beta,step,trigger,
    setState({act:a,pkMood:pm,papaMood:pam,betaMood:bm,papaPoint:pt,pkSpk:ks,papaSpk:ps,betaSpk:bs,paperOpen:po,antennaDeg:ad,wingTiltDeg:wt,locked,zone,gust}={}){
      if(a!==undefined)act=a;if(pm)pkMood=pm;if(pam)papaMood=pam;if(bm)betaMood=bm;if(pt)papaPoint=pt;
      if(ks!==undefined)pkSpk=ks;if(ps!==undefined)papaSpk=ps;if(bs!==undefined)betaSpk=bs;if(po!==undefined)paperOpen=po;
      if(ad!==undefined)antennaDeg=ad;if(wt!==undefined)wingTiltDeg=wt;if(locked!==undefined)betaLocked=locked;
      if(zone)betaZone=zone;if(gust!==undefined)gustActive=gust;
    },
    getState:()=>({time,act,pkMood,papaMood,betaMood,pkSpk,papaSpk,betaSpk,paperOpen,betaLocked,betaZone,gustActive,betaStage,pkPresent,pkCrashed,pkStandGain,pkBeamLift,pkBeamedInside,
      pkInsideUfo:pkAction==='skyCrash'&&!pkReleased,pkUp:pkCrashed&&pkAction!=='skyCrash',ufoEnterAt,ufoReturnAt,antennaDeg,wingTiltDeg}),
    startDrag:(x,y)=>(dragPoint={x,y},dragTarget=pickBody(x,y)),
    moveDrag:(x,y)=>{dragPoint={x,y};},
    endDrag:()=>{const w=dragTarget;dragTarget=null;return w;},
    destroy(){World.clear(engine.world);Engine.clear(engine);},
  };
}
