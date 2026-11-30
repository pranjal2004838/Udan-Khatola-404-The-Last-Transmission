// Shared Ligne-Claire UFO & Tractor Beam Renderer
const INK = '#2A1C12';

export function drawBeam(ctx, { x, y, topW = 46, botW = 175, length = 320, alpha = 0.7, t = 0, danger = 0 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save(); ctx.translate(x, y);
  const g = ctx.createLinearGradient(0, 0, 0, length);
  g.addColorStop(0, danger > 0.5 ? `rgba(248,113,113,${(.62 * alpha).toFixed(2)})` : `rgba(74,222,128,${(.68 * alpha).toFixed(2)})`);
  g.addColorStop(.58, danger > 0.5 ? `rgba(250,204,21,${(.28 * alpha).toFixed(2)})` : `rgba(56,189,248,${(.28 * alpha).toFixed(2)})`);
  g.addColorStop(1, 'rgba(56,189,248,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-topW * .5, 0); ctx.lineTo(topW * .5, 0); ctx.lineTo(botW * .5, length); ctx.lineTo(-botW * .5, length); ctx.closePath(); ctx.fill();
  ctx.clip();
  for (let i = 0; i < 5; i++) {
    const p = ((i / 5) - (t * .85) % 1 + 1) % 1, ry = p * length, rw = topW * .5 + (botW - topW) * .48 * p;
    ctx.strokeStyle = `rgba(${danger > 0.5 ? '254,240,138' : '220,252,231'},${(.6 * (1 - p) * alpha).toFixed(2)})`;
    ctx.lineWidth = 2.3; ctx.beginPath(); ctx.ellipse(0, ry, rw, Math.max(4, rw * .16), 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

export function drawUfo(ctx, { x = 0, y = 0, scale = 1, tilt = 0, spinPhase = 0, danger = 0, occupant = 'none', hatchOpen = 0, t = 0, spireWobble = 0, warpRings = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  if (warpRings > 0.05) {
    for (let i = 0; i < 3; i++) {
      const rp = (t * 1.8 + i * .33) % 1;
      ctx.strokeStyle = `rgba(250,204,21,${((1 - rp) * .55 * warpRings).toFixed(2)})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 6, 86 + rp * 75, 22 + rp * 20, tilt, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.rotate(tilt);
  const orbs = f => {
    for (let i = 0; i < 8; i++) {
      const a = spinPhase + (i / 8) * Math.PI * 2, s = Math.sin(a);
      if ((f && s < 0) || (!f && s >= 0)) continue;
      const on = danger > 0.5 ? ((Math.floor(t * 14) + i) % 2 === 0) : ((Math.floor(t * 9) + i) % 3 !== 0);
      ctx.beginPath(); ctx.arc(Math.cos(a) * 76, 4 + s * 13, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = on ? (danger > 0.5 ? '#EF4444' : '#4ADE80') : '#334155';
      ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
    }
  };
  orbs(false);

  ctx.lineWidth = 2.4; ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.ellipse(0, 15, 42, 14, 0, 0, Math.PI); ctx.fillStyle = '#334155'; ctx.fill(); ctx.stroke();
  if (hatchOpen > 0.05) { ctx.save(); ctx.translate(-18, 22); ctx.rotate(-hatchOpen * 1.1); ctx.fillStyle = '#1E293B'; ctx.fillRect(0, 0, 36, 7); ctx.strokeRect(0, 0, 36, 7); ctx.restore(); }
  ctx.beginPath(); ctx.ellipse(0, 21, 18, 5.5, 0, 0, Math.PI * 2); ctx.fillStyle = danger > 0.5 ? '#EF4444' : '#4ADE80'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 4, 86, 22, 0, 0, Math.PI * 2); ctx.fillStyle = '#64748B'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, 84, 18, 0, 0, Math.PI * 2); ctx.fillStyle = '#CBD5E1'; ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 3, 76, 15, 0, .1, Math.PI - .1); ctx.stroke();

  ctx.save(); ctx.translate(Math.sin(spinPhase * .5) * 26, 9);
  ctx.fillStyle = danger > 0.5 ? '#FEE2E2' : '#FEF9C3'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(-17, -6, 34, 12, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = danger > 0.5 ? '#DC2626' : INK; ctx.font = '900 8.5px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(danger > 0.5 ? 'ERR!' : '404', 0, .5); ctx.restore();

  if (occupant !== 'none') {
    ctx.save(); ctx.translate(Math.sin(t * 7) * 2, -9); ctx.lineWidth = 1.8; ctx.strokeStyle = INK;
    ctx.fillStyle = occupant === 'pk' ? '#0F766E' : '#2563EB';
    ctx.beginPath(); ctx.roundRect(-12, -2, 24, 12, 5); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -11, 10, 0, Math.PI * 2); ctx.fillStyle = '#DFAA80'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(-3.5, -11, 2.7, 0, Math.PI * 2); ctx.arc(3.8, -11, 2.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-3.2, -11, 1.3, 0, Math.PI * 2); ctx.arc(4, -11, 1.3, 0, Math.PI * 2); ctx.fill();
    if (occupant === 'pk') { ctx.beginPath(); ctx.arc(0, -14, 10.5, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#FACC15'; ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }

  ctx.beginPath(); ctx.arc(0, -5, 38, Math.PI, 0); ctx.quadraticCurveTo(38, 2, 0, 2); ctx.quadraticCurveTo(-38, 2, -38, -5);
  ctx.fillStyle = danger > 0.5 ? 'rgba(254,202,202,.44)' : 'rgba(186,230,253,.48)'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -6, 28, Math.PI * 1.15, Math.PI * 1.52); ctx.stroke();

  ctx.save(); ctx.translate(0, -43); ctx.rotate(spireWobble);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -17); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -20, 5.5, 0, Math.PI * 2); ctx.fillStyle = danger > 0.5 ? '#EF4444' : '#FACC15'; ctx.fill(); ctx.stroke(); ctx.restore();

  if (danger > 0.45) {
    ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2.2;
    for (let s = 0; s < 3; s++) {
      const sd = s % 2 ? 1 : -1, sx = sd * (62 + ((t * 47 + s * 19) % 24)), sy = -8 + Math.sin(t * 24 + s * 2) * 14;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + sd * 12, sy - 9); ctx.lineTo(sx + sd * 6, sy + 6); ctx.lineTo(sx + sd * 19, sy - 3); ctx.stroke();
    }
  }
  orbs(true); ctx.restore();
}
