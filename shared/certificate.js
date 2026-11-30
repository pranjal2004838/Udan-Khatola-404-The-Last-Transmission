export function renderCertificate(canvas,{url='/lost',visits=1,seen=[404],tagline=''}={}){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  c.fillStyle='#F7EFE1';c.fillRect(0,0,w,h);
  c.strokeStyle='#231710';c.lineWidth=8;c.strokeRect(18,18,w-36,h-36);
  c.strokeStyle='#C88D32';c.lineWidth=3;c.strokeRect(30,30,w-60,h-60);
  c.fillStyle='#C88D32';[[38,38],[w-50,38],[38,h-50],[w-50,h-50]].forEach(([x,y])=>c.fillRect(x,y,12,12));
  c.textAlign='center';c.fillStyle='#7A421D';c.font='bold 14px "Courier New",monospace';c.fillText('MOHALLA CABLE & LOST PACKETS AUTHORITY',w/2,74);
  c.fillStyle='#231710';c.font='bold 31px Georgia,serif';c.fillText('HABITUAL 404 OFFENDER CERTIFICATE',w/2,122);
  c.strokeStyle='#C88D32';c.lineWidth=2;c.beginPath();c.moveTo(150,140);c.lineTo(w-150,140);c.stroke();
  c.fillStyle='#3D2518';c.font='italic 19px Georgia,serif';c.fillText('This hereby certifies that the wandering browser requesting',w/2,186);
  c.fillStyle='#9E2A2B';c.font='bold 26px "Courier New",monospace';c.fillText(url.length>36?url.slice(0,33)+'...':url,w/2,228);
  c.fillStyle='#231710';c.font='18px Georgia,serif';c.fillText(`has accumulated ${visits} documented 404 detours across channels ${seen.join(', ')}.`,w/2,274);
  c.fillText('Awarded for exemplary stubbornness against pressing the Home button.',w/2,306);
  c.save();c.translate(w-152,396);c.rotate(-0.18);c.strokeStyle='#B82924';c.lineWidth=3;c.strokeRect(-98,-32,196,64);
  c.fillStyle='#B82924';c.font='bold 14px "Courier New",monospace';c.fillText('CERTIFIED 404',0,-4);c.font='bold 12px "Courier New",monospace';c.fillText('NIRLAJ GRADE • PASS',0,18);c.restore();
  c.textAlign='left';c.fillStyle='#231710';c.font='bold 16px Georgia,serif';c.fillText('Sd/- Papa (Chief Signal Officer)',68,412);
  c.font='13px "Courier New",monospace';c.fillStyle='#5A4332';c.fillText(`Issued: ${new Date().toLocaleString()}`,68,438);if(tagline)c.fillText(tagline,68,458);
}
export function downloadCertificate(canvas,filename='habitual-404-offender.png'){const a=document.createElement('a');a.download=filename;a.href=canvas.toDataURL('image/png');document.body.appendChild(a);a.click();a.remove();}
