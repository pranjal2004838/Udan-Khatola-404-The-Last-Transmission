// Site-wide UFO Teleportation Overlay & Valid-Page Landing Arrival
import { drawUfo, drawBeam } from './ufo-draw.js';
import * as audio from './audio.js';

const rm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function drawMiniVisitor(ctx, x, y, scale, angle, glow = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  if (glow > 0) {
    ctx.shadowColor = '#4ADE80';
    ctx.shadowBlur = 18 * glow;
  }
  const INK = '#2A1C12';
  // Legs + sneakers
  ctx.lineWidth = 2.2; ctx.strokeStyle = INK;
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(-10, 14, 8, 22); ctx.strokeRect(-10, 14, 8, 22);
  ctx.fillRect(2, 14, 8, 22); ctx.strokeRect(2, 14, 8, 22);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(-12, 34, 11, 6); ctx.strokeRect(-12, 34, 11, 6);
  ctx.fillRect(1, 34, 11, 6); ctx.strokeRect(1, 34, 11, 6);
  // Teal blazer + white shirt
  ctx.fillStyle = '#0F766E';
  ctx.beginPath(); ctx.roundRect(-14, -14, 28, 30, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FEFCE8'; ctx.fillRect(-4, -14, 8, 28);
  // Head + yellow helmet
  ctx.beginPath(); ctx.arc(0, -26, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#DFAA80'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -30, 13.5, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = '#FACC15'; ctx.fill(); ctx.stroke();
  // Suitcase on side before lift
  ctx.fillStyle = '#B45309';
  ctx.fillRect(15, 2, 12, 16); ctx.strokeRect(15, 2, 12, 16);
  ctx.restore();
}

export function launchUfoTeleport(rawTarget) {
  let target = (rawTarget || '/').trim();
  if (!target.startsWith('/')) target = '/' + target.replace(/^\/+/, '');
  audio.unlock();
  try { audio.clickBtn(); } catch {}
  const calmMode = rm();

  let statusKnown = false, is404 = false;
  const ctrl = new AbortController();
  fetch(target, { method: 'GET', signal: ctrl.signal }).then(r => {
    statusKnown = true;
    is404 = r.status === 404 || !r.ok;
    try { if (r.body) r.body.cancel(); } catch {}
  }).catch(() => { statusKnown = true; is404 = true; });

  const wrap = document.createElement('div');
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-label', `UFO teleporting to ${target}`);
  wrap.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(10,15,35,0.92);display:grid;place-items:center;font-family:ui-monospace,monospace';

  const c = document.createElement('canvas');
  c.style.cssText = 'width:100%;height:100%;display:block';
  const hud = document.createElement('div');
  hud.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%);background:#FEF9C3;color:#2A1C12;border:2.5px solid #2A1C12;border-radius:999px;padding:7px 16px;font:900 13px ui-monospace,monospace;box-shadow:0 4px 0 #2A1C12;text-align:center;z-index:10000';
  hud.textContent = `🛸 BEAMING TO ${target}...`;

  const skipBtn = document.createElement('button');
  skipBtn.type = 'button';
  skipBtn.textContent = 'Skip [Esc] →';
  skipBtn.style.cssText = 'position:fixed;bottom:18px;right:18px;z-index:10000;background:#FFD43B;color:#2A1C12;border:2px solid #2A1C12;border-radius:10px;padding:7px 13px;font:800 12px sans-serif;cursor:pointer;box-shadow:0 3px 0 #2A1C12';

  wrap.append(c, hud, skipBtn);
  document.body.appendChild(wrap);

  let done = false;
  const finish = (ejected) => {
    if (done) return; done = true;
    ctrl.abort();
    try { sessionStorage.setItem(ejected ? 'ufo_ejected' : 'ufo_land', target); } catch {}
    location.href = target;
  };
  skipBtn.onclick = () => finish(is404);
  const onKey = e => { if (e.key === 'Escape') { window.removeEventListener('keydown', onKey); finish(is404); } };
  window.addEventListener('keydown', onKey);

  const ctx = c.getContext('2d');
  const stars = Array.from({ length: 48 }, () => ({ x: Math.random(), y: Math.random() * 0.8, r: 1 + Math.random() * 2, ph: Math.random() * 6 }));
  const t0 = performance.now();
  let phaseSound = 0;

  function frame(now) {
    if (done) return;
    const t = (now - t0) * 0.001;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = window.innerWidth, H = window.innerHeight;
    if (c.width !== W * dpr || c.height !== H * dpr) { c.width = W * dpr; c.height = H * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Night starfield
    ctx.fillStyle = '#0B132B';
    ctx.fillRect(0, 0, W, H);
    for (const s of stars) {
      ctx.fillStyle = `rgba(248,250,252,${(0.35 + 0.5 * Math.sin(t * 3 + s.ph)).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2); ctx.fill();
    }

    const cx = W * 0.5, padY = H * 0.78, ufoBaseY = H * 0.28;
    // Launch pad
    ctx.fillStyle = '#1E293B'; ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, padY + 38, 95, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Wait up to 1.05s for status before branching
    const err = statusKnown && is404;
    if (t > 0.4 && phaseSound < 1) { phaseSound = 1; try { audio.ufoBeam(); } catch {} }

    let ufoX = cx, ufoY = ufoBaseY, tilt = 0, spin = t * 4, beamA = 0, occ = 'none', warpRings = 0, flash = 0, danger = 0;
    let visY = padY, visScale = 1, visAng = Math.sin(t * 2) * 0.04;

    if (t < 0.42) {
      const p = t / 0.42, e = 1 - Math.pow(1 - p, 3);
      ufoX = -140 + (cx + 140) * e;
      ufoY = H * 0.14 + (ufoBaseY - H * 0.14) * e;
      tilt = (1 - e) * 0.25;
    } else if (t < 1.02) {
      const p = (t - 0.42) / 0.60;
      beamA = p < 0.85 ? 0.85 : (1 - p) * 5;
      visY = padY + (ufoBaseY - padY) * Math.pow(p, 1.3);
      visScale = Math.max(0.1, 1 - p * 0.85);
      visAng = Math.sin(t * 14) * 0.22;
      if (p > 0.82) occ = 'pk';
    } else if (!err) {
      if (phaseSound < 2) {
        phaseSound = 2;
        hud.textContent = `✨ LOCKED ${target} (200 OK) — WARPING!`;
        hud.style.background = '#DCFCE7';
        try { audio.ufoWarp(); } catch {}
      }
      const p = Math.min(1, (t - 1.02) / 0.62);
      occ = 'pk';
      spin = t * (calmMode ? 6 : 8 + p * 28);
      warpRings = calmMode ? 0.35 : 1;
      ufoY = ufoBaseY - p * 24;
      tilt = calmMode ? 0 : Math.sin(t * 8) * 0.05;
      if (p > 0.72) flash = calmMode ? (p - 0.72) * 1.4 : Math.min(1, (p - 0.72) / 0.24);
      if (t >= 1.68) return finish(false);
    } else {
      if (phaseSound < 2) {
        phaseSound = 2;
        hud.textContent = `⚠ 404 WRONG GOLA!! "${target}" SIGNAL BROKEN!!`;
        hud.style.background = '#FEE2E2'; hud.style.color = '#991B1B';
        try { audio.ufoAlarm(); } catch {}
      }
      const p = Math.min(1, (t - 1.02) / 0.78);
      danger = 1; occ = 'pk';
      tilt = calmMode ? Math.sin(t * 6) * 0.14 : Math.sin(t * 32) * (0.35 + p * 0.35);
      spin = t * (calmMode ? 8 : 16 + Math.sin(t * 25) * 18);
      ufoX = cx + (calmMode ? 0 : Math.sin(t * 22) * (25 + p * 55));
      ufoY = ufoBaseY + (calmMode ? 0 : Math.cos(t * 18) * (16 + p * 35));
      if (t >= 1.82) return finish(true);
    }

    if (beamA > 0.02) drawBeam(ctx, { x: ufoX, y: ufoY + 20, length: padY - ufoY + 25, alpha: beamA, t });
    if (occ === 'none' || t < 1.02) drawMiniVisitor(ctx, cx, visY, visScale, visAng, beamA);
    drawUfo(ctx, { x: ufoX, y: ufoY, scale: Math.min(1.25, Math.max(0.85, W / 900)), tilt, spinPhase: spin, danger, occupant: occ, t, spireWobble: -tilt * 1.4, warpRings });

    if (flash > 0.02) {
      ctx.fillStyle = `rgba(255,252,235,${flash.toFixed(2)})`;
      ctx.fillRect(0, 0, W, H);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

export function playLandingIfPending() {
  let dest = null;
  try { dest = sessionStorage.getItem('ufo_land'); if (dest) sessionStorage.removeItem('ufo_land'); } catch {}
  if (!dest) return;

  const c = document.createElement('canvas');
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:9998;pointer-events:none';
  document.body.appendChild(c);
  const ctx = c.getContext('2d');
  const t0 = performance.now();
  try { audio.unlock(); } catch {}

  function frame(now) {
    const t = (now - t0) * 0.001;
    if (t > 1.45) { c.remove(); return; }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = window.innerWidth, H = window.innerHeight;
    if (c.width !== W * dpr || c.height !== H * dpr) { c.width = W * dpr; c.height = H * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const cx = Math.min(W - 120, Math.max(120, W * 0.5));
    let ufoX = cx, ufoY = 82, tilt = 0, beamA = 0, visY = 175, visA = 1;
    if (t < 0.35) {
      const e = 1 - Math.pow(1 - t / 0.35, 3);
      ufoX = W + 110 + (cx - (W + 110)) * e;
      ufoY = 30 + 52 * e;
      tilt = -0.25 * (1 - e);
    } else if (t < 0.95) {
      const p = (t - 0.35) / 0.6;
      beamA = p < 0.85 ? 0.8 : (1 - p) * 5;
      visY = 95 + p * 85;
      visA = 0.4 + p * 0.6;
    } else {
      const p = (t - 0.95) / 0.5;
      ufoX = cx - p * (cx + 150);
      ufoY = 82 - p * 95;
      tilt = -0.32;
      visY = 180;
      visA = 1 - p;
    }

    if (beamA > 0.02) drawBeam(ctx, { x: ufoX, y: ufoY + 18, botW: 110, length: 135, alpha: beamA, t });
    ctx.save(); ctx.globalAlpha = Math.max(0, visA);
    drawMiniVisitor(ctx, cx, visY, 0.72, 0, beamA);
    ctx.restore();
    drawUfo(ctx, { x: ufoX, y: ufoY, scale: 0.78, tilt, spinPhase: t * 8, occupant: t < 0.4 ? 'pk' : 'none', t });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

export function initUfoNavigation() {
  playLandingIfPending();
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || a.target === '_blank') return;
    try {
      const u = new URL(href, location.origin);
      if (u.origin !== location.origin) return;
      e.preventDefault();
      launchUfoTeleport(u.pathname + u.search);
    } catch {}
  });

  const form = document.getElementById('ufoTeleportForm');
  const inp = document.getElementById('ufoUrlInput');
  if (form && inp) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const val = inp.value.trim() || '/';
      launchUfoTeleport(val);
    });
  }
}
