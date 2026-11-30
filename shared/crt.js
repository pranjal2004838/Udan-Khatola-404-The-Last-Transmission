export function createStaticCanvas(canvas,{reducedMotion=false,fps=20}={}){
  const ctx=canvas.getContext('2d'),img=ctx.createImageData(canvas.width,canvas.height);let tm=null,seed=404;
  const nv=()=>{if(!reducedMotion)return(Math.random()*255)|0;seed=(seed*1664525+1013904223)>>>0;return(seed>>>24)&255;};
  function frame(){const d=img.data;for(let i=0;i<d.length;i+=4){const v=nv();d[i]=v;d[i+1]=v;d[i+2]=(v*.88)|0;d[i+3]=255;}ctx.putImageData(img,0,0);}
  return{start(){frame();if(!reducedMotion&&!tm)tm=setInterval(frame,1e3/fps);},stop(){if(tm)clearInterval(tm);tm=null;},setSignal(s){canvas.style.opacity=Math.max(.02,.14-Math.min(1,Math.max(0,s))*.12).toFixed(3);}};
}
