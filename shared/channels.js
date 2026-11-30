export const CHANNEL_IDS=[404,405,406];
const step=(c,d)=>CHANNEL_IDS[(CHANNEL_IDS.indexOf(c)+d+CHANNEL_IDS.length)%CHANNEL_IDS.length];
export function createChannelManager({initial=404,slapsToStay=3,glitchMs=1500,mashCount=5,mashWindowMs=6000,now=()=>Date.now(),onChange=()=>{}}={}){
  let cur=CHANNEL_IDS.includes(initial)?initial:404,gl=null,tm=null,slaps=0,rec=[];
  const view=()=>({channel:gl??cur,base:cur,glitching:gl!==null,slaps}),emit=(type,ex={})=>onChange({type,...view(),...ex}),clr=()=>{if(tm){clearTimeout(tm);tm=null;}gl=null;};
  function tune(c){if(!CHANNEL_IDS.includes(c))return;clr();cur=c;emit('tune');}
  function slap({instant=false}={}){
    const t=now();rec=rec.filter(x=>t-x<=mashWindowMs);rec.push(t);slaps++;const mashed=rec.length>=mashCount;if(mashed)rec=[];
    const stay=slaps%slapsToStay===0;if(tm)clearTimeout(tm);gl=step(gl??cur,1);emit('slap',{mashed,willStay:stay});
    const settle=()=>{tm=null;if(stay)cur=gl;gl=null;emit('settle',{stayed:stay});};
    if(instant||glitchMs<=0)settle();else tm=setTimeout(settle,glitchMs);
  }
  return{get state(){return view();},tune,slap,next:()=>tune(step(cur,1)),prev:()=>tune(step(cur,-1))};
}
