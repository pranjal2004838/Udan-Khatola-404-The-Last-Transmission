// Web Audio synthesis for retro sound effects & UFO frequencies
let ctx=null,master=null,muted=false;
try{muted=localStorage.getItem('hack404_muted')==='1';}catch{}
const LEVEL=0.8,ready=()=>ctx&&master&&!muted;

export const isMuted=()=>muted;
export const isUnlocked=()=>!!(ctx&&ctx.state==='running');
export const stopVoice=()=>{};

export function unlock(){
  try{
    if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;ctx=new AC();master=ctx.createGain();master.gain.value=muted?0:LEVEL;master.connect(ctx.destination);}
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    return true;
  }catch{return false;}
}

export function setMuted(m){
  muted=!!m;
  try{localStorage.setItem('hack404_muted',muted?'1':'0');}catch{}
  try{if(master&&ctx)master.gain.setTargetAtTime(muted?0:LEVEL,ctx.currentTime,0.01);}catch{}
}

function tone(freq,dur,{type='sine',gain=0.2,at=0,endFreq}={}){if(!ready())return;try{const t0=ctx.currentTime+at,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,t0);if(endFreq)o.frequency.exponentialRampToValueAtTime(Math.max(20,endFreq),t0+dur);g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(gain,t0+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);o.connect(g).connect(master);o.start(t0);o.stop(t0+dur+0.05);}catch{}}
function noiseBuffer(sec){const b=ctx.createBuffer(1,Math.max(1,Math.floor(ctx.sampleRate*sec)),ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;}
function burst(dur,{type='lowpass',freq=800,gain=0.3,at=0}={}){if(!ready())return;try{const t0=ctx.currentTime+at,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuffer(dur);f.type=type;f.frequency.value=freq;g.gain.setValueAtTime(gain,t0);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);s.connect(f).connect(g).connect(master);s.start(t0);}catch{}}

export const beep=(f=1000,d=.15)=>tone(f,d,{gain:.15});
export const chime=()=>[523.25,659.25,783.99,1046.5].forEach((f,i)=>tone(f,.7,{gain:.18,at:i*.28}));
export function thump(){tone(140,.25,{gain:.5,endFreq:40});burst(.12,{freq:400,gain:.35});}
export function clank(){[420,637,913].forEach(f=>tone(f,.35,{type:'square',gain:.06}));burst(.08,{type:'highpass',freq:3000,gain:.25});}
export function crash(){burst(.6,{freq:1800,gain:.5});thump();}
export function clickBtn(){tone(920,.04,{type:'triangle',gain:.16,endFreq:300});burst(.02,{type:'highpass',freq:2400,gain:.08});}
export function slapThwack(){thump();burst(.09,{type:'bandpass',freq:1650,gain:.42});}
export function ufoBeam(){tone(210,.65,{type:'sine',gain:.17,endFreq:620});tone(315,.65,{type:'triangle',gain:.08,endFreq:930});}
export function ufoWarp(){tone(330,.52,{type:'sawtooth',gain:.12,endFreq:1320});burst(.35,{type:'bandpass',freq:1900,gain:.25,at:.28});}
export function ufoAlarm(){[0,.18,.36].forEach(at=>tone(580,.14,{type:'sawtooth',gain:.14,at,endFreq:260}));burst(.25,{type:'highpass',freq:2600,gain:.2,at:.1});}
export function wrenchClank(ok){if(ok){clank();chime();}else{tone(190,.22,{type:'square',gain:.16,endFreq:110});clank();}}
export function paperSlap(){burst(.08,{type:'bandpass',freq:2100,gain:.34});tone(160,.1,{type:'triangle',gain:.22,endFreq:75});}
export function windGust(){burst(.55,{type:'bandpass',freq:520,gain:.18});}

export function startStatic(){if(!ready())return{setSignal(){},stop(){}};try{const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuffer(2);s.loop=true;f.type='bandpass';f.frequency.value=2200;f.Q.value=.6;g.gain.value=.15;s.connect(f).connect(g).connect(master);s.start();return{setSignal(v){try{g.gain.setTargetAtTime(.2*(1-Math.min(1,Math.max(0,v))),ctx.currentTime,.05);}catch{}},stop(){try{s.stop();}catch{}}};}catch{return{setSignal(){},stop(){}};}}
