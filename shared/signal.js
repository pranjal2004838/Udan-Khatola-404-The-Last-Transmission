export const CONFIG={min:-90,max:90,range:60,lockWithin:5,nearWithin:20,lockHoldMs:1500};
export const signalFor=(a,t,r=CONFIG.range)=>Math.max(0,1-Math.abs(a-t)/r);
export function createTuner({target,start=0,onChange=()=>{},onLock=()=>{},rng=Math.random,config={}}={}){
  const c={...CONFIG,...config};let tgt=target??Math.round(-54+rng()*108);
  if(Math.abs(tgt-start)<=c.nearWithin)tgt=start+(tgt>=start?1:-1)*(c.nearWithin+10);
  let angle=Math.min(c.max,Math.max(c.min,start)),locked=false,ht=null,pDiff=null;
  function snap(){const diff=angle-tgt,abs=Math.abs(diff),zone=abs<=c.lockWithin?'lock':abs<=c.nearWithin?'near':'far';return{angle,target:tgt,signal:signalFor(angle,tgt,c.range),zone,hint:diff>0?'left':'right',overshoot:pDiff!==null&&Math.sign(pDiff)!==0&&Math.sign(diff)!==0&&Math.sign(pDiff)!==Math.sign(diff)&&abs>c.lockWithin,locked};}
  function lockNow(){if(ht){clearTimeout(ht);ht=null;}if(locked)return;locked=true;const s=snap();onChange(s);onLock(s);}
  function setAngle(a){const n=Math.min(c.max,Math.max(c.min,a));pDiff=angle-tgt;angle=n;const s=snap();if(s.zone==='lock'&&!locked&&!ht)ht=setTimeout(()=>{ht=null;if(snap().zone==='lock')lockNow();},c.lockHoldMs);else if(s.zone!=='lock'&&ht){clearTimeout(ht);ht=null;}onChange(s);return s;}
  function autoTune({instant=false,durationMs=900}={}){return new Promise(res=>{const f=angle,done=()=>{setAngle(tgt);lockNow();res(snap());};if(instant||typeof requestAnimationFrame!=='function')return done();const t0=performance.now();(function step(now){const p=Math.min(1,(now-t0)/durationMs),e=1-Math.pow(1-p,3);if(p>=1)return done();setAngle(f+(tgt-f)*e);requestAnimationFrame(step);})(t0);});}
  return{get state(){return snap();},setAngle,nudge:d=>setAngle(angle+d),autoTune,destroy(){if(ht)clearTimeout(ht);}};
}

export function createAntennaPuzzle({target,tiltTarget,start=0,startTilt=-28,onChange=()=>{},onLock=()=>{},onClampFail=()=>{},onGust=()=>{},rng=Math.random}={}){
  const cl=(v,l,h)=>Math.max(l,Math.min(h,v));
  let tgt=target??Math.round(-60+rng()*120);if(Math.abs(tgt-start)<=22)tgt=start+(tgt>=start?1:-1)*32;
  let tTgt=tiltTarget??((rng()<.5?-1:1)*Math.round(14+rng()*18)),angle=cl(start,-90,90),tilt=cl(startTilt,-45,45);
  let locked=false,gustT=0,calmUntil=0,gustActive=false,missedClamps=0,pAz=0,pTi=0;
  function snap(ex={}){
    const ad=angle-tgt,td=tilt-tTgt,azSig=Math.max(0,1-Math.abs(ad)/68),tiltSig=Math.max(0,1-Math.abs(td)/42);
    const signal=locked?1:Math.min(1,azSig*.56+tiltSig*.44),readyClamp=Math.abs(ad)<=9&&Math.abs(td)<=7;
    const zone=readyClamp||locked?'lock':signal>=.62?'near':'far';
    const hint=(Math.abs(ad)<=13&&Math.abs(td)>7)?(td>0?'tiltDown':'tiltUp'):(ad>0?'left':'right');
    const overshoot=(pAz>.78&&azSig<pAz-.14)||(pTi>.78&&tiltSig<pTi-.14);pAz=azSig;pTi=tiltSig;
    return{angle,tilt,target:tgt,tiltTarget:tTgt,azSig,tiltSig,signal,zone,hint,readyClamp,overshoot,locked,gustActive,missedClamps,...ex};
  }
  function setAxes(a=angle,ti=tilt,ex){angle=cl(a,-90,90);tilt=cl(ti,-45,45);const s=snap(ex);onChange(s);return s;}
  function clampBolt(){
    const s=snap();if(locked)return{ok:true,state:s};
    if(s.readyClamp){locked=true;const d=snap();onChange(d);onLock(d);return{ok:true,state:d};}
    missedClamps++;const after=setAxes(angle+((angle>=tgt?1:-1)*22||22),tilt+((tilt>=tTgt?1:-1)*14||-14),{slipped:true});
    onClampFail(after);return{ok:false,state:after};
  }
  function tick(dt){
    if(locked)return;gustT+=dt;const cyc=gustT%6.2,blow=gustT>=calmUntil&&cyc>4.1&&cyc<5.7;
    if(blow&&!gustActive){gustActive=true;onGust(snap());}else if(!blow&&gustActive){gustActive=false;onChange(snap());}
    if(blow){angle=cl(angle+(angle>=tgt?1:-1)*dt*7.5,-90,90);tilt=cl(tilt+(tilt>=tTgt?1:-1)*dt*4.2,-45,45);onChange(snap());}
  }
  function autoTune({instant=false,durationMs=900}={}){return new Promise(res=>{const a0=angle,t0=tilt,done=()=>{setAxes(tgt,tTgt);clampBolt();res(snap());};if(instant||typeof requestAnimationFrame!=='function')return done();const s0=performance.now();(function step(now){const p=Math.min(1,(now-s0)/durationMs),e=1-Math.pow(1-p,3);if(p>=1)return done();setAxes(a0+(tgt-a0)*e,t0+(tTgt-t0)*e);requestAnimationFrame(step);})(s0);});}
  return{get state(){return snap();},setAngle:a=>setAxes(a,tilt),setTilt:ti=>setAxes(angle,ti),setAxes,nudge:(da=0,dti=0)=>setAxes(angle+da,tilt+dti),clampBolt,calmWind:(s=4.5)=>{calmUntil=gustT+s;gustActive=false;onChange(snap());},tick,autoTune,destroy(){}};
}
