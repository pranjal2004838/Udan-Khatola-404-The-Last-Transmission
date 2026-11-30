const K_V='hack404_visits',K_S='hack404_seen';export const CHANNELS=[404,405,406];
const get=(k,f)=>{try{const v=localStorage.getItem(k);return v===null?f:v;}catch{return f;}},set=(k,v)=>{try{localStorage.setItem(k,v);}catch{}};
export function getState(){const visits=Math.max(0,parseInt(get(K_V,'0'),10)||0);let seen=[];try{seen=JSON.parse(get(K_S,'[]'));}catch{}return{visits,cycle:visits>0?Math.floor((visits-1)/3):0,defaultChannel:CHANNELS[visits>0?(visits-1)%3:0],seen};}
export function recordVisit(){set(K_V,String(getState().visits+1));return getState();}
export function markSeen(c){const{seen}=getState();if(!seen.includes(c))set(K_S,JSON.stringify([...seen,c]));return getState();}
export function certificateUnlocked(){const s=getState();return s.visits>=6||CHANNELS.every(c=>s.seen.includes(c));}
export function recordDailyMiss(){const d=new Date().toLocaleDateString('en-CA');let o={};try{o=JSON.parse(get('hack404_day','{}'))||{};}catch{}const n=o.d===d?(o.n||0)+1:1;set('hack404_day',JSON.stringify({d,n}));return n;}
export function reset(){set(K_V,'0');set(K_S,'[]');}
