export const ROUTES=['/','/about','/projects','/contact','/search'];
export function distance(a,b){
  const m=a.length,n=b.length,d=Array.from({length:m+1},(_,i)=>[i,...Array(n).fill(0)]);
  for(let j=0;j<=n;j++)d[0][j]=j;
  for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){
    d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
  }
  return d[m][n];
}
export function normalize(path){return(path||'/').split('?')[0].split('#')[0].toLowerCase().replace(/\.html?$/,'').replace(/\/+$/,'')||'/';}
export function suggest(path,routes=ROUTES){
  const p=normalize(path);if(routes.includes(p))return{route:p,distance:0,reason:'exact'};
  const par=routes.filter(r=>r!=='/'&&p.startsWith(r+'/')).sort((a,b)=>b.length-a.length)[0];
  if(par)return{route:par,distance:0,reason:'parent'};
  let best=null;for(const r of routes){if(r==='/')continue;const dist=distance(p.replace(/^\//,''),r.replace(/^\//,''));if(dist<=Math.max(2,Math.ceil(r.length*.34))&&(!best||dist<best.distance))best={route:r,distance:dist,reason:'typo'};}
  return best;
}
export function rank(path,routes=ROUTES){const p=normalize(path).replace(/^\//,'');return routes.filter(r=>r!=='/').map(r=>({route:r,distance:distance(p,r.replace(/^\//,''))})).sort((a,b)=>a.distance-b.distance);}
