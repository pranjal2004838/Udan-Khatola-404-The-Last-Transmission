// HiDPI Ligne-Claire 2D Vector Renderer for UFO Terrace Scene (1376x768)
import { drawUfo, drawBeam } from './ufo-draw.js';

const INK='#2A1C12',cl=(v,l,h)=>Math.max(l,Math.min(h,v)),lerp=(a,b,k)=>a+(b-a)*k;

export function createCanvasRenderer({canvas,bgImg,reducedMotion=false}={}){
  const ctx=canvas.getContext('2d'),W=1376,H=768,ptc=[];
  let bT=[2.4,1.9,3],bEnd=[0,0,0],sig=0;

  const wb=(b,fn)=>{ctx.save();ctx.translate(b.position.x,b.position.y);ctx.rotate(b.angle);fn();ctx.restore();};
  const sf=(f,lw=2.4,s=INK)=>{if(f){ctx.fillStyle=f;ctx.fill();}if(s){ctx.lineWidth=lw;ctx.strokeStyle=s;ctx.stroke();}};
  const dot=(x,y,r,f,lw=0,s=INK)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);sf(f,lw,lw?s:null);};
  const cap=(b,h,r1,r2,f)=>wb(b,()=>{ctx.beginPath();ctx.arc(0,-h,r1,Math.PI,0);ctx.lineTo(r2,h);ctx.arc(0,h,r2,0,Math.PI);ctx.closePath();sf(f,2.3);});
  const hCap=(b,h,r1,r2,f,cb)=>wb(b,()=>{ctx.beginPath();ctx.arc(-h,0,r1,Math.PI*.5,Math.PI*1.5);ctx.lineTo(h,-r2);ctx.arc(h,0,r2,-Math.PI*.5,Math.PI*.5);ctx.closePath();ctx.fillStyle=f;ctx.fill();if(cb){ctx.save();ctx.clip();cb();ctx.restore();}ctx.lineWidth=2.3;ctx.strokeStyle=INK;ctx.stroke();});
  const bx=(b,w,h,rx,f,cb)=>wb(b,()=>{ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,rx);ctx.fillStyle=f;ctx.fill();if(cb){ctx.save();ctx.clip();cb();ctx.restore();}ctx.lineWidth=2.3;ctx.strokeStyle=INK;ctx.stroke();});
  const shoe=(b,oy,d,c,st)=>wb(b,()=>{ctx.translate(0,oy);ctx.beginPath();ctx.roundRect(d>0?-9:-19,-5,28,12,4);sf(c,2.1);ctx.beginPath();ctx.moveTo(d>0?-6:-16,2);ctx.lineTo(d>0?16:6,2);ctx.strokeStyle=st;ctx.lineWidth=2;ctx.stroke();});
  const shd=(x,y,bw,ha)=>{const k=cl(1-ha/320,.18,1);ctx.save();ctx.fillStyle=`rgba(105,52,24,${(.26*k).toFixed(2)})`;ctx.beginPath();ctx.ellipse(x,y,bw*k,7.5*k,0,0,Math.PI*2);ctx.fill();ctx.restore();};

  function resize(){const d=Math.min(2,window.devicePixelRatio||1);if(canvas.width!==W*d||canvas.height!==H*d){canvas.width=W*d;canvas.height=H*d;}ctx.setTransform(d,0,0,d,0,0);}
  function spawnDust(x,y,c=14,col='#FEF3C7'){for(let i=0;i<(reducedMotion?5:c);i++){const a=Math.PI+(Math.random()-.5)*2.8,sp=1.5+Math.random()*4.2;ptc.push({tp:0,x:x+(Math.random()-.5)*32,y:y-4,vx:Math.cos(a)*sp,vy:-Math.abs(Math.sin(a))*sp*.8-.6,r:8+Math.random()*12,l:0,m:.55+Math.random()*.35,c:col});}}
  function spawnConfetti(c=42){if(reducedMotion)return;const cols=['#FFD43B','#FF6B4A','#38BDF8','#22C55E','#A855F7','#F43F5E'];for(let i=0;i<c;i++)ptc.push({tp:1,x:180+Math.random()*980,y:100+Math.random()*140,vx:(Math.random()-.5)*6,vy:-3-Math.random()*5,rot:Math.random()*6.28,vr:(Math.random()-.5)*.25,r:7+Math.random()*5,l:0,m:1.5+Math.random()*.8,c:cols[i%6]});}

  function drawAntenna(st,t){
    const aw=st.beta.antWings,s=st.state,lk=s.betaLocked,az=cl(Math.cos(s.antennaDeg*.014),.35,1);
    ctx.save();ctx.fillStyle='#475569';ctx.strokeStyle=INK;ctx.lineWidth=2.2;
    ctx.beginPath();ctx.roundRect(1044,290,36,9,3);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(1062,292);ctx.lineTo(aw.position.x,aw.position.y);ctx.strokeStyle=INK;ctx.lineWidth=8;ctx.stroke();ctx.strokeStyle='#94A3B8';ctx.lineWidth=4;ctx.stroke();
    dot(1062,224,8.5,lk?'#22C55E':s.betaZone==='lock'?'#4ADE80':'#F87171',2.1);ctx.restore();
    wb(aw,()=>{
      const hw=64*az;ctx.beginPath();ctx.moveTo(-hw,-25);ctx.lineTo(hw,25);ctx.moveTo(-hw,25);ctx.lineTo(hw,-25);
      ctx.strokeStyle=INK;ctx.lineWidth=5.8;ctx.stroke();ctx.strokeStyle='#E2E8F0';ctx.lineWidth=2.8;ctx.stroke();
      dot(-hw,-25,5,lk?'#22C55E':'#DC2626',1.9);dot(hw,25,5,lk?'#22C55E':'#DC2626',1.9);
      dot(-hw,25,4.3,'#F59E0B',1.7);dot(hw,-25,4.3,'#F59E0B',1.7);
      dot(0,0,9,lk?'#16A34A':s.betaZone==='lock'?'#22C55E':s.betaZone==='near'?'#FACC15':'#EF4444',2.1);
      if(s.betaZone!=='far'||lk){
        ctx.strokeStyle=lk?'#22C55E':s.betaZone==='lock'?'#4ADE80':'#FACC15';ctx.lineWidth=2.4;
        for(let i=1;i<=2;i++){const r=15+i*14+(reducedMotion?0:Math.sin(t*9+i)*3);ctx.beginPath();ctx.arc(0,0,r,-Math.PI*.85,-Math.PI*.15);ctx.stroke();}
      }
    });
    if(s.gustActive&&!reducedMotion){
      ctx.save();ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=2.5;ctx.lineCap='round';
      for(let i=0;i<4;i++){const bx2=1290-((t*360+i*85)%420),by2=110+i*38;ctx.beginPath();ctx.moveTo(bx2,by2);ctx.quadraticCurveTo(bx2-35,by2-7,bx2-72,by2+2);ctx.stroke();}
      ctx.restore();
    }
  }

  function drawPapa(st,t,bl){
    const p=st.papa,m=st.state.papaMood,op=st.state.paperOpen;
    shd(p.shinR.position.x-4,626,36,0);
    cap(p.armR,16,7.5,6.5,'#D99B6C');cap(p.foreR,15,6.5,5.5,'#D99B6C');
    if(!op)wb(p.foreR,()=>{ctx.translate(6,13);ctx.rotate(.45);ctx.beginPath();ctx.roundRect(-5,-24,11,46,3);sf('#F8FAFC',2);ctx.fillStyle='#0F172A';ctx.fillRect(-4,-18,9,4);});
    const chk=()=>{ctx.strokeStyle='#FACC15';ctx.lineWidth=1.6;for(let x=-28;x<=28;x+=14){ctx.beginPath();ctx.moveTo(x,-13);ctx.lineTo(x,13);ctx.stroke();}ctx.beginPath();ctx.moveTo(-34,0);ctx.lineTo(34,0);ctx.stroke();};
    cap(p.shinR,40,8.5,6.5,'#C98A5B');shoe(p.shinR,42,1,'#92400E','#F59E0B');hCap(p.thighR,26,12,10,'#1D4ED8',chk);
    cap(p.shinL,40,8.5,6.5,'#D59A6C');shoe(p.shinL,42,1,'#92400E','#F59E0B');hCap(p.thighL,26,12,10,'#2563EB',chk);
    bx(p.pelvis,44,28,9,'#2563EB',chk);
    bx(p.torso,48,72,13,'#FFFDF7',()=>{ctx.fillStyle='#E2E8F0';ctx.fillRect(10,-36,18,72);ctx.beginPath();ctx.ellipse(2,-33,13,9,0,0,Math.PI*2);sf('#D99B6C',2);});
    if(bgImg&&bgImg.complete){ctx.save();ctx.beginPath();ctx.moveTo(494,420);ctx.quadraticCurveTo(548,485,594,515);ctx.lineTo(598,635);ctx.lineTo(494,635);ctx.closePath();ctx.clip();ctx.drawImage(bgImg,0,0,W,H);ctx.restore();}
    wb(p.head,()=>{
      for(const ex of[-25,24]){ctx.beginPath();ctx.ellipse(ex,2,4.8,7.5,0,0,Math.PI*2);sf('#D99B6C',2.2);}
      ctx.beginPath();ctx.roundRect(-23,-27,46,52,17);sf('#D99B6C',2.3);
      ctx.beginPath();ctx.arc(0,-13,24,Math.PI,0);ctx.closePath();sf('#2B2623',2.2);
      ctx.fillStyle='#E2E8F0';ctx.fillRect(-23,-13,5.5,8.5);ctx.fillRect(17.5,-13,5.5,8.5);
      if(m==='irritated'){ctx.fillStyle='rgba(239,68,68,.34)';ctx.beginPath();ctx.ellipse(-13,6,5.5,3,0,0,Math.PI*2);ctx.ellipse(13,6,5.5,3,0,0,Math.PI*2);ctx.fill();}
      else if(m==='scared'||m==='trying'){ctx.beginPath();ctx.moveTo(21,-15);ctx.quadraticCurveTo(26,-7,21,-4);ctx.quadraticCurveTo(16,-7,21,-15);sf('#38BDF8',1.4);}
      const ey=-4;
      if(m==='yay'){ctx.strokeStyle=INK;ctx.lineWidth=2.6;ctx.beginPath();ctx.arc(-9.5,ey+2,5.5,Math.PI,0);ctx.moveTo(4,ey+2);ctx.arc(10,ey+2,5.5,Math.PI,0);ctx.stroke();}
      else if(!bl||m==='scared'){const rl=m==='scared'?8:m==='confused'?7.2:5.5,rr=m==='scared'?8:m==='confused'?4:5.5;dot(-9.5,ey,rl,'#FFF',1.9);dot(10.5,ey,rr,'#FFF',1.9);dot(-9,ey,m==='scared'?2:2.4,INK);dot(11,ey,m==='scared'?2:2.4,INK);}
      else{ctx.strokeStyle=INK;ctx.lineWidth=2.3;ctx.beginPath();ctx.moveTo(-15,ey);ctx.lineTo(-4,ey);ctx.moveTo(5,ey);ctx.lineTo(16,ey);ctx.stroke();}
      ctx.strokeStyle=INK;ctx.lineWidth=2.7;ctx.beginPath();
      if(m==='scared'){ctx.moveTo(-17,-15);ctx.quadraticCurveTo(-9,-22,-3,-16);ctx.moveTo(4,-16);ctx.quadraticCurveTo(11,-22,18,-15);}
      else if(m==='irritated'){ctx.moveTo(-16,-13);ctx.lineTo(-4,-8);ctx.moveTo(17,-13);ctx.lineTo(5,-8);}
      else{ctx.moveTo(-15,-11);ctx.lineTo(-4,-11);ctx.moveTo(5,-11);ctx.lineTo(16,-11);}ctx.stroke();
      const ms=st.state.papaSpk?Math.abs(Math.sin(t*14))*3.8:0;
      if(m==='scared'){ctx.beginPath();ctx.ellipse(0,18,6.5,7+ms*.4,0,0,Math.PI*2);sf('#7F1D1D',2);}
      else if(m==='irritated'){ctx.beginPath();ctx.ellipse(0,17,9.5,3.8+ms,0,0,Math.PI*2);sf('#991B1B',2);ctx.fillStyle='#FFF';ctx.fillRect(-5,14.5,10,2);}
      else if(m==='yay'){ctx.beginPath();ctx.arc(0,14,9.5,0,Math.PI);ctx.closePath();sf('#FFF',2);}
      else{ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-7,17);ctx.quadraticCurveTo(0,19,7,17);ctx.stroke();}
      ctx.beginPath();ctx.moveTo(0,9.5);ctx.quadraticCurveTo(-12,5.5,-16,14);ctx.quadraticCurveTo(-6,11.5,0,13);ctx.quadraticCurveTo(6,11.5,16,14);ctx.quadraticCurveTo(12,5.5,0,9.5);sf('#26201D',1.5);
    });
    wb(p.glasses,()=>{for(const gx of[-20,4]){ctx.beginPath();ctx.roundRect(gx,-6.5,16,11,3);sf('rgba(255,255,255,.22)',2.3,'#78350F');}ctx.beginPath();ctx.moveTo(-4,-1);ctx.lineTo(4,-1);ctx.stroke();});
    cap(p.armL,16,7.5,6.5,'#D99B6C');cap(p.foreL,15,6.5,5.5,'#D99B6C');
    if(op){
      ctx.save();ctx.translate(p.torso.position.x+56,p.torso.position.y-12);ctx.rotate(-.12+Math.sin(t*2.5)*.02);
      ctx.beginPath();ctx.roundRect(-42,-32,84,62,3);sf('#F8FAFC',2.1);
      ctx.strokeStyle='#94A3B8';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-32);ctx.lineTo(0,30);ctx.stroke();
      ctx.fillStyle='#0F172A';ctx.font='900 8px serif';ctx.textAlign='center';ctx.fillText('TIMES NOW',-21,-20);ctx.fillText('CITY NEWS',21,-20);
      ctx.fillStyle='#64748B';for(let r=0;r<5;r++){ctx.fillRect(-35,-14+r*8,28,3);ctx.fillRect(7,-14+r*8,28,3);}
      ctx.restore();
    }
  }

  function drawPk(st,t){
    if(!st.state.pkPresent||st.state.pkBeamedInside||st.state.pkInsideUfo)return;const k=st.pk,m=st.state.pkMood;
    if(!st.state.pkBeamLift)shd(k.pelvis.position.x,638,40,cl(636-(k.pelvis.position.y+82),0,360));
    cap(k.armR,16,6.8,5.8,'#115E59');cap(k.foreR,14,5.8,5,'#DFAA80');
    cap(k.thighR,20,8.5,7.5,'#1E293B');cap(k.shinR,21,7.5,6,'#1E293B');shoe(k.shinR,23,1,'#E2E8F0','#1E3A8A');
    cap(k.thighL,20,8.5,7.5,'#334155');cap(k.shinL,21,7.5,6,'#334155');shoe(k.shinL,23,1,'#F8FAFC','#1E3A8A');
    bx(k.pelvis,35,22,8,'#334155');
    bx(k.torso,42,60,11,'#0F766E',()=>{ctx.fillStyle='#FEFCE8';ctx.fillRect(-7,-31,14,62);ctx.fillStyle='#115E59';ctx.fillRect(10,-31,14,62);});
    wb(k.head,()=>{
      for(const ex of[-23,23]){ctx.beginPath();ctx.ellipse(ex,1,5.2,8.5,0,0,Math.PI*2);sf('#D59A6C',2.1);}
      dot(0,0,22,'#DFAA80',2.2);ctx.beginPath();ctx.arc(0,-7,22,Math.PI*.96,-.04);ctx.closePath();sf('#231D1A',2.1);
      if(m==='dizzy')for(let i=0;i<3;i++){const a=t*5+i*2.1;dot(Math.cos(a)*19,-27+Math.sin(a)*5,3.8,'#FACC15',1.4,'#CA8A04');}
      const ey=-3;
      if(m==='yay'){ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(-8.5,ey+2,5,Math.PI,0);ctx.moveTo(3.5,ey+2);ctx.arc(8.5,ey+2,5,Math.PI,0);ctx.stroke();}
      else if(m==='dizzy'){dot(-8,ey,6,'#FFF',1.9);dot(9,ey,5.8,'#FFF',1.9);ctx.strokeStyle=INK;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(-8,ey,3,t*8,t*8+4.8);ctx.stroke();ctx.beginPath();ctx.arc(9,ey,3,-t*8,-t*8+4.8);ctx.stroke();}
      else{dot(-8,ey,6.4,'#FFF',1.9);dot(9,ey,6.2,'#FFF',1.9);dot(-7.2,ey,3.2,'#65A30D');dot(10,ey,3.1,'#65A30D');dot(-7.2,ey,1.7,'#111');dot(10,ey,1.7,'#111');}
      ctx.strokeStyle=INK;ctx.lineWidth=2.1;ctx.beginPath();ctx.moveTo(-14,-12.5);ctx.quadraticCurveTo(-8,-17,-2,-12.5);ctx.moveTo(3,-12.5);ctx.quadraticCurveTo(9,-17,15,-12.5);ctx.stroke();
      const ks=st.state.pkSpk?Math.abs(Math.sin(t*14))*3.4:0;
      if(m==='yay'){ctx.beginPath();ctx.arc(1,11,8.5,0,Math.PI);ctx.closePath();sf('#FFF',2,'#991B1B');}
      else if(m==='dizzy'||m==='irritated'){ctx.strokeStyle='#991B1B';ctx.lineWidth=2.1;ctx.beginPath();ctx.moveTo(-7,13);ctx.quadraticCurveTo(-2,9,3,13);ctx.quadraticCurveTo(7,16,10,12);ctx.stroke();}
      else{ctx.beginPath();ctx.ellipse(2,12.5,3.6,3.4+ks,0,0,Math.PI*2);sf('#991B1B',1.7,'#B91C1C');}
    });
    cap(k.armL,16,6.8,5.8,'#0F766E');cap(k.foreL,14,5.8,5,'#DFAA80');
    wb(k.helmet,()=>{ctx.beginPath();ctx.arc(0,3,17.5,Math.PI,0);ctx.closePath();sf('#FACC15',2.1);dot(0,-10,3.5,st.state.betaLocked?'#22C55E':st.state.betaZone==='lock'?'#4ADE80':st.state.betaZone==='near'?'#FACC15':'#EF4444',1.4);});
  }

  function drawBeta(st,t,bl){
    const b=st.beta,m=st.state.betaMood,sg=st.state.betaStage;
    if(sg!=='climb')shd(b.pelvis.position.x,sg==='study'?616:298,32,0);
    cap(b.thighL,17,7.5,6,'#334155');cap(b.shinL,17,6.5,5.5,'#334155');shoe(b.shinL,19,-1,'#F8FAFC','#0EA5E9');
    cap(b.thighR,17,7.5,6,'#334155');cap(b.shinR,17,6.5,5.5,'#334155');shoe(b.shinR,19,1,'#F8FAFC','#0EA5E9');
    bx(b.pelvis,34,19,7,'#1E3A8A');bx(b.torso,38,52,9,'#F59E0B',()=>{ctx.fillStyle='#D97706';ctx.fillRect(7,-26,15,52);ctx.fillStyle='#1E3A8A';ctx.fillRect(-22,-4,44,9);});
    wb(b.head,()=>{
      ctx.beginPath();ctx.ellipse(21,1,4.2,6.5,0,0,Math.PI*2);sf('#DF9F6E',2.1);
      ctx.save();ctx.translate(20,-4);ctx.rotate(.45);ctx.fillStyle='#FACC15';ctx.fillRect(-2,-11,3.5,18);ctx.strokeStyle=INK;ctx.lineWidth=1.2;ctx.strokeRect(-2,-11,3.5,18);ctx.restore();
      dot(0,0,20,'#DF9F6E',2.1);ctx.beginPath();ctx.arc(0,-6,20.5,Math.PI*.98,-.02);ctx.closePath();sf('#1F1916',2.1);
      const ey=-3;
      if(m==='yay'){ctx.strokeStyle=INK;ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(-7.5,ey+2,4.8,Math.PI,0);ctx.moveTo(4,ey+2);ctx.arc(8.5,ey+2,4.8,Math.PI,0);ctx.stroke();}
      else if(!bl||m==='scared'){const r=m==='scared'?6.8:5.4,dx=m==='confused'?1.8:0;dot(-7.5,ey,r,'#FFF',1.8);dot(8.5,ey,r,'#FFF',1.8);dot(-7.5+dx,ey+.4,2,INK);dot(8.5-dx,ey-.4,2,INK);}
      const bs=st.state.betaSpk?Math.abs(Math.sin(t*14))*3.5:0;
      if(m==='confused'){ctx.beginPath();ctx.ellipse(1,10,6,5+bs*.5,0,0,Math.PI*2);sf('#7F1D1D',1.7);ctx.fillStyle='#FFF';ctx.fillRect(-3,5.5,6.5,3);}
      else if(m==='yay'){ctx.beginPath();ctx.arc(0,7.5,9,0,Math.PI);ctx.closePath();sf('#FFF',1.9);}
      else{ctx.beginPath();ctx.ellipse(0,10,4.8,5+bs*.5,0,0,Math.PI*2);sf('#7F1D1D',1.7);}
    });
    wb(b.cowlick,()=>{ctx.beginPath();ctx.moveTo(-2,6);ctx.quadraticCurveTo(-5,-8,9,-4);ctx.quadraticCurveTo(3,1,4,6);ctx.closePath();sf('#1F1916',1.8);});
    cap(b.armL,14,5.5,4.8,'#DF9F6E');cap(b.foreL,13,5,4.5,'#DF9F6E');cap(b.armR,14,5.5,4.8,'#DF9F6E');cap(b.foreR,13,5,4.5,'#DF9F6E');
  }

  function drawSceneUfo(st,t){
    const s=st.state;
    if(s.act<5&&s.ufoEnterAt!=null){
      const f=t-s.ufoEnterAt;
      if(f<2.5){
        // Wobbling smoky approach, hatch pops at 1.15s, then limps away into the top-left clouds
        let ux,uy,ut,sc=.96,occ='none',h=0;
        if(f<1.15){const k=f/1.15;ux=lerp(-110,235,k);uy=110+Math.sin(t*6)*10;ut=Math.sin(t*11)*.32;occ='pk';}
        else{const k=(f-1.15)/1.35;ux=lerp(235,175,k);uy=lerp(110,150,k)-Math.sin(k*Math.PI)*40;ut=Math.sin(t*13)*.4*(1-k);sc=lerp(.96,.34,k);h=k<.35?1:0;}
        drawUfo(ctx,{x:ux,y:uy,scale:sc,tilt:ut,spinPhase:t*16,danger:1,occupant:occ,hatchOpen:h,t,spireWobble:-ut});
      }else{
        const pl=.5+.5*Math.sin(t*6),c=s.betaZone==='lock'?'#22C55E':s.betaZone==='near'?'#FACC15':'#EF4444';
        ctx.save();ctx.translate(175,150);ctx.strokeStyle=c;ctx.lineWidth=2;ctx.globalAlpha=.35+pl*.5;ctx.beginPath();ctx.arc(0,0,12+pl*10,0,Math.PI*2);ctx.stroke();
        ctx.globalAlpha=.9;drawUfo(ctx,{x:0,y:Math.sin(t*3)*3,scale:.34,tilt:-.15,spinPhase:t*6,danger:s.betaZone==='far'?1:0,t});ctx.restore();
      }
    }
    if(s.betaLocked&&s.ufoReturnAt>0){
      const p=cl((t-s.ufoReturnAt)/.72,0,1),e=1-Math.pow(1-p,3),ux=lerp(-140,290,e),uy=lerp(90,200,e)+Math.sin(t*3)*4,tl=(1-e)*.32+Math.sin(t*2.5)*.04;
      const ba=p>=.95?(s.pkBeamedInside?.25:.85):0;
      if(ba>.02)drawBeam(ctx,{x:ux,y:uy+18,botW:165,length:430,alpha:ba,t});
      drawUfo(ctx,{x:ux,y:uy,scale:1.08,tilt:tl,spinPhase:t*(s.pkBeamedInside?14:7),occupant:s.pkBeamedInside?'pk':'none',warpRings:s.pkBeamedInside?1:0,t,spireWobble:-tl});
    }
  }

  function render(world,dt){
    resize();for(let i=ptc.length-1;i>=0;i--){const p=ptc[i];p.l+=dt;if(p.l>=p.m){ptc.splice(i,1);continue;}if(p.tp===0){p.x+=p.vx;p.y+=p.vy;p.vx*=.94;p.vy*=.94;p.r+=.32;}else{p.vy+=.16;p.vx*=.985;p.x+=p.vx+Math.sin(p.l*8)*.4;p.y+=p.vy;p.rot+=p.vr;}}
    const s=world.getState(),t=s.time,st={pk:world.pk,papa:world.papa,beta:world.beta,state:s};
    for(let i=0;i<3;i++)if(t>=bT[i]){bEnd[i]=t+.11;bT[i]=t+2.3+Math.random()*2.5;}
    ctx.clearRect(0,0,W,H);if(bgImg&&bgImg.complete)ctx.drawImage(bgImg,0,0,W,H);
    ctx.save();ctx.translate(908,424);ctx.beginPath();ctx.moveTo(-24,-4);ctx.lineTo(2,-9);ctx.lineTo(26,-2);ctx.lineTo(-1,5);ctx.closePath();sf('#FFFDF7',1.8);ctx.beginPath();ctx.moveTo(1,-8);ctx.lineTo(0,4);ctx.stroke();ctx.fillStyle='#475569';ctx.font='bold 6px monospace';ctx.fillText('2+2=?',-15,-1);ctx.restore();
    drawAntenna(st,t);drawPapa(st,t,t<bEnd[0]);drawBeta(st,t,t<bEnd[2]);drawPk(st,t);drawSceneUfo(st,t);
    for(const p of ptc){ctx.save();ctx.globalAlpha=1-p.l/p.m;if(p.tp===0){ctx.beginPath();ctx.ellipse(p.x,p.y,p.r,p.r*.55,0,0,Math.PI*2);sf(p.c,1.5,'rgba(42,28,18,.28)');}else{ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=p.c;ctx.strokeStyle=INK;ctx.lineWidth=1.4;ctx.fillRect(-p.r/2,-p.r/2,p.r,p.r);ctx.strokeRect(-p.r/2,-p.r/2,p.r,p.r);}ctx.restore();}
  }

  return{
    render,setSignal(v){sig=v;},spawnDust,spawnConfetti,
    getHeadAnchors(w){
      const s=w.getState();
      return{
        pk:{x:(cl(s.pkBeamedInside?575:w.pk.head.position.x,150,600)/W)*100,y:(cl(s.pkBeamedInside?230:w.pk.head.position.y-38,165,520)/H)*100},
        papa:{x:(cl(w.papa.head.position.x+12,430,740)/W)*100,y:(cl(w.papa.head.position.y-42,165,480)/H)*100},
        beta:s.betaStage==='study'
          ?{x:(cl(w.beta.head.position.x-10,760,1080)/W)*100,y:(cl(w.beta.head.position.y-44,155,480)/H)*100}
          :{x:(cl(w.beta.head.position.x-255,840,925)/W)*100,y:(cl(w.beta.head.position.y+65,200,260)/H)*100},
      };
    },
  };
}
