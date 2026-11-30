// Continuous 60fps spring & multi-harmonic full-body choreography engine + confetti
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function createStageAnimator({ stageEl, reducedMotion = false } = {}) {
  let raf = 0, lastNow = 0, px = 0, py = 0, antAng = 0, antVel = 0, cow = 0;
  let act = 0, papaAction = '', papaActT = 0, pkAction = '', pkActT = 0, betaAction = '', betaActT = 0;
  const bn = [2400, 2100, 3200], be = [0, 0, 0];
  const Q = s => stageEl.querySelector(s);

  // Smoothed continuous joint states for all 3 characters
  const k = { x: 0, y: -260, sx: 1, sy: 1, rot: 0, legL: 0, legR: 0, torR: 0, headR: 0, headY: 0, armL: 0, foreL: 0, armR: 0, foreR: 0, helmR: 0, vy: 0, landed: false };
  const p = { y: 0, sx: 1, sy: 1, torR: 0, legsR: 0, headR: 0, headY: 0, glY: 0, glR: 0, armL: -42, foreL: 20, armR: 0, foreR: 4, brL: 0, brR: 0, stY: 0, flush: 0, vy: 0 };
  const b = { x: 0, y: 0, sx: 1, sy: 1, legL: 0, legR: 0, torR: 0, headR: 0, headY: 0, brL: 0, brR: 0, vy: 0 };

  const mv = e => { px = clamp((e.clientX / Math.max(1, innerWidth)) * 2 - 1, -1, 1); py = clamp((e.clientY / Math.max(1, innerHeight)) * 2 - 1, -1, 1); };
  addEventListener('pointermove', mv, { passive: true });

  function trigger(who, name) {
    const now = performance.now();
    if (who === 'pk') {
      pkAction = name; pkActT = now;
      if (name === 'skyCrash') {
        k.y = reducedMotion ? -70 : -260; k.vy = 0; k.landed = false;
        k.sx = 1; k.sy = 1; k.rot = reducedMotion ? 0 : -14;
      }
    } else if (who === 'papa') {
      papaAction = name; papaActT = now;
      if (name === 'startle') { p.vy = reducedMotion ? -40 : -210; p.glY = 5.5; p.glR = -13; }
    } else if (who === 'beta') {
      betaAction = name; betaActT = now;
      if (name === 'flinch') b.vy = 95;
    }
  }

  function step(now) {
    const dt = Math.min(0.05, Math.max(0.004, lastNow ? (now - lastNow) * 0.001 : 0.016));
    lastNow = now;
    const t = now * 0.001, d = clamp(dt * 9, 0.04, 0.45), sd = clamp(dt * 14, 0.06, 0.55);
    const amp = reducedMotion ? 0.55 : 1;

    const pkEl = Q('#pk-rig'), papaEl = Q('#papa-rig'), betaEl = Q('#beta-rig');
    const pkMood = pkEl ? pkEl.dataset.mood : 'confused', pkSpk = pkEl && pkEl.dataset.speaking === 'true';
    const pMood = papaEl ? papaEl.dataset.mood : 'calm', pt = papaEl ? papaEl.dataset.point : 'none', pSpk = papaEl && papaEl.dataset.speaking === 'true';
    const bSt = betaEl ? betaEl.dataset.state : 'searching', bMood = betaEl ? betaEl.dataset.mood : 'confused';
    const locked = act >= 5 || pkMood === 'yay';

    // ── 1. PK FULL-BODY PHYSICS & TUKAR-TUKAR ───────────────────────────────
    const pkAge = (now - pkActT) * 0.001;
    let tkX = Math.sin(t * 1.45) * 3.5 * amp, tkRot = 0, tkLegL = -Math.sin(t * 1.45) * 2.5, tkLegR = Math.sin(t * 1.45) * 2.5;
    let tkTorR = Math.sin(t * 1.2) * 2.2 * amp, tkHeadR = Math.sin(t * 0.9) * 8 * amp, tkHeadY = 0;
    let tkArmL = 4 + Math.sin(t * 1.6) * 4, tkForeL = -6, tkArmR = -4 + Math.cos(t * 1.4) * 3, tkForeR = 6, tkHelmR = Math.sin(t * 1.8) * 5;
    let noBlink = false;

    if (pkAction === 'skyCrash' && !k.landed) {
      k.vy += (reducedMotion ? 500 : 1450) * dt;
      k.y += k.vy * dt;
      if (!reducedMotion) {
        tkLegL = Math.sin(t * 22) * 34; tkLegR = -Math.sin(t * 22) * 34;
        tkArmL = -115 + Math.cos(t * 18) * 28; tkArmR = 105 - Math.cos(t * 18) * 28;
        tkRot = Math.sin(t * 12) * 14; tkHelmR = Math.sin(t * 16) * 25;
      }
      if (k.y >= 0) {
        k.y = 0; k.vy = 0; k.landed = true;
        if (!reducedMotion) { k.sx = 1.26; k.sy = 0.74; }
        pkActT = now; // start dizzy crouch clock from landing moment
      }
    } else if (pkAction === 'skyCrash' && k.landed && pkAge < 1.35) {
      // Splat crouch -> dizzy wobble -> dust brush
      const rec = clamp(pkAge / 1.35, 0, 1);
      k.y = (1 - rec) * 18 * amp;
      tkTorR = Math.sin(t * 5) * 7 * (1 - rec * 0.6) * amp;
      tkHeadR = Math.cos(t * 4.2) * 15 * amp;
      tkArmL = rec > 0.5 ? -35 + Math.sin(t * 14) * 18 : 22; // brushes dust off jacket!
      tkForeL = rec > 0.5 ? -55 : -30;
      tkArmR = 14; tkForeR = 18;
    } else if (locked) {
      tkX = Math.sin(t * 3.2) * 5 * amp;
      k.y = -Math.abs(Math.sin(t * 5.2)) * 9 * amp;
      tkTorR = Math.sin(t * 3.2) * 5 * amp;
      tkHeadR = Math.cos(t * 3) * 7 * amp;
      tkArmL = -118 + Math.sin(t * 7) * 16; tkForeL = -12;
      tkArmR = 118 - Math.sin(t * 7) * 16; tkForeR = 12;
    } else if (pkAction === 'reachHand' || (act === 2 && pkAge < 4)) {
      // Signature PK Tukar-Tukar + leaning forward reaching open palm toward Papa!
      noBlink = true;
      tkX = 8 * amp; tkTorR = 10 * amp; tkLegL = -6; tkLegR = 8;
      tkHeadR = 16 * Math.sin(t * 0.85 + 0.4) * amp;
      tkArmL = -16; tkForeL = 12;
      tkArmR = -74 + Math.sin(t * 3.2) * 7; tkForeR = -28 + Math.cos(t * 3.2) * 8; // reaches right hand across toward Papa!
      tkHelmR = Math.sin(t * 2) * 7;
    } else if (pkMood === 'irritated') {
      tkTorR = -8 * amp; tkHeadR = -12 * amp;
      tkArmL = -95; tkForeL = -58; // cups ear / shields head from noise
      tkArmR = 25; tkForeR = 32;
    } else if (pkMood === 'trying') {
      tkX = 5 * amp; tkTorR = 8 * amp; tkHeadR = 6 * Math.sin(t * 1.4);
      tkArmR = -56 + Math.sin(t * 4) * 5; tkForeR = -24; // lifts glowing 404 remote eagerly
      tkArmL = 14; tkForeL = -22;
    } else {
      // Curious tourist scanning terrace unblinking (tukar-tukar)
      noBlink = true;
      tkHeadR = Math.sin(t * 1.1) * 15 * amp;
      tkArmR = -32 + Math.sin(t * 1.9) * 8; tkForeR = -24; // inspects 404 remote up & down
    }

    if (k.landed || pkAction !== 'skyCrash') {
      k.sx = lerp(k.sx, 1 + Math.sin(t * 2.2) * 0.014, sd);
      k.sy = lerp(k.sy, 1 - Math.sin(t * 2.2) * 0.014, sd);
      if (pkAction !== 'skyCrash') k.y = lerp(k.y, 0, d);
    }
    k.x = lerp(k.x, tkX, d); k.rot = lerp(k.rot, tkRot, sd);
    k.legL = lerp(k.legL, tkLegL, d); k.legR = lerp(k.legR, tkLegR, d);
    k.torR = lerp(k.torR, tkTorR, d); k.headR = lerp(k.headR, tkHeadR, d * 0.75); k.headY = lerp(k.headY, tkHeadY, d);
    k.armL = lerp(k.armL, tkArmL, d); k.foreL = lerp(k.foreL, tkForeL, d);
    k.armR = lerp(k.armR, tkArmR, d); k.foreR = lerp(k.foreR, tkForeR, d);
    k.helmR = lerp(k.helmR, tkHelmR, d);

    // ── 2. BABURAO-PAPA FULL-BODY MOTION & DHAK-DHAK ────────────────────────
    const pAge = (now - papaActT) * 0.001;
    // Double heartbeat curve (ba-BUMP... ba-BUMP) when scared or stressed!
    const hb = (t * 1.15) % 1;
    const dhak = (pMood === 'scared' || pMood === 'confused')
      ? ((hb < 0.14 ? Math.sin(hb / 0.14 * Math.PI) : hb > 0.22 && hb < 0.36 ? Math.sin((hb - 0.22) / 0.14 * Math.PI) * 0.75 : 0)) * (reducedMotion ? 0.015 : 0.048)
      : Math.sin(t * 2.2) * 0.012;

    if (p.vy !== 0 || p.y < 0) {
      p.vy += 980 * dt; p.y += p.vy * dt;
      if (p.y >= 0) { p.y = 0; p.vy = 0; p.sx = 1.09; p.sy = 0.91; }
    }
    p.sx = lerp(p.sx, 1 + dhak, sd); p.sy = lerp(p.sy, 1 + dhak * 0.8, sd);

    let tpTorR = Math.sin(t * 1.1) * 1.5 * amp, tpLegsR = 0, tpHeadR = Math.sin(t * 0.9) * 3 * amp, tpHeadY = 0;
    let tpGlY = 0, tpGlR = 0, tpArmL = -38, tpForeL = 22, tpArmR = Math.sin(t * 1.3) * 3, tpForeR = 4;
    let tpBrL = 0, tpBrR = 0, tpStY = 0, tpFl = 0;

    if (locked) {
      tpTorR = -4 + Math.sin(t * 2.4) * 2.5 * amp;
      tpHeadR = Math.sin(t * 3.5) * 4 * amp; tpBrL = -5; tpBrR = 5; tpStY = -1.5;
      tpArmL = 22 + Math.sin(t * 6) * 14; tpForeL = -24; // triumphant / shooing wave!
      tpArmR = -22 - Math.cos(t * 5) * 10; tpForeR = -16;
    } else if (papaAction === 'recoilShield' || (pMood === 'scared' && act >= 2 && pAge < 3)) {
      // Terrified chair lean-back + holding remote like shield + left hand clutching chest
      tpTorR = -9 * amp; tpLegsR = -10 * amp; tpHeadR = -7 * amp; tpHeadY = -2;
      tpGlY = 5.5; tpGlR = -13; tpFl = 0.14;
      tpArmL = 62 + Math.sin(t * 12) * 3 * amp; tpForeL = -78; // chest clutch!
      tpArmR = -62 + Math.sin(t * 8) * 4 * amp; tpForeR = -38; // remote raised shielding face!
    } else if (pMood === 'scared') {
      tpTorR = -8 * amp; tpLegsR = p.y < -2 ? -14 : -4; tpHeadR = 5 * Math.sin(t * 5) * amp;
      tpGlY = 6; tpGlR = -15; tpArmL = 48; tpForeL = -65; tpArmR = -45; tpForeR = -28;
    } else if (papaAction === 'facepalm' && pAge < 2.1) {
      tpTorR = 3 * amp; tpHeadR = -8 + Math.sin(t * 9) * 5 * amp; tpHeadY = 3;
      tpGlY = 3.5; tpGlR = 6;
      tpArmL = 104; tpForeL = 66; // palm right on forehead!
      tpArmR = -12; tpForeR = 14;
    } else if (pMood === 'confused') {
      tpTorR = 4 * amp; tpHeadR = Math.sin(t * 1.4) * 9 * amp;
      tpGlY = 4.5; tpGlR = -10; tpBrL = -7; tpBrR = 5;
      tpArmL = 78; tpForeL = 55; // scratching temple/head in bewilderment!
      tpArmR = -18 + Math.sin(t * 2.5) * 5; tpForeR = -12;
    } else if (pMood === 'irritated') {
      tpTorR = 7 * amp; tpHeadR = Math.sin(t * 2.2) * 3.5 * amp; tpHeadY = 1.5;
      tpBrL = 8; tpBrR = -8; tpStY = -1.5; tpFl = 0.34;
      if (pt === 'left') { tpArmL = 24 + Math.sin(t * 5) * 6 * amp; tpForeL = -8 + Math.sin(t * 5) * 6; tpArmR = 8; tpForeR = 10; }
      else if (pt === 'right') { tpArmL = -36; tpForeL = 20; tpArmR = -36 + Math.sin(t * 5) * 6 * amp; tpForeR = -12 + Math.sin(t * 5) * 6; }
      else { tpArmL = 32 + Math.sin(t * 4) * 8 * amp; tpForeL = -22; tpArmR = -24 + Math.cos(t * 4) * 6; tpForeR = -14; }
    } else if (pMood === 'trying') {
      tpTorR = 6 * amp; tpHeadR = -2; tpGlY = 3.5; tpGlR = -4;
      tpBrL = 2; tpBrR = 2; tpArmL = 12; tpForeL = -18; tpArmR = -28; tpForeR = -16;
    }

    p.torR = lerp(p.torR, tpTorR, d); p.legsR = lerp(p.legsR, tpLegsR, d);
    p.headR = lerp(p.headR, tpHeadR, d); p.headY = lerp(p.headY, tpHeadY, d);
    p.glY = lerp(p.glY, tpGlY, d); p.glR = lerp(p.glR, tpGlR, d);
    p.armL = lerp(p.armL, tpArmL, d); p.foreL = lerp(p.foreL, tpForeL, d);
    p.armR = lerp(p.armR, tpArmR, d); p.foreR = lerp(p.foreR, tpForeR, d);
    p.brL = lerp(p.brL, tpBrL, d); p.brR = lerp(p.brR, tpBrR, d);
    p.stY = lerp(p.stY, tpStY, d); p.flush = lerp(p.flush, tpFl, d * 0.6);

    // ── 3. BETA (MANAV) FULL-BODY RAGDOLL & COUNTERWEIGHT ─────────────────────
    const bAge = (now - betaActT) * 0.001;
    if (b.vy !== 0 || b.y > 0) {
      b.y += b.vy * dt; b.vy -= 420 * dt;
      if (b.y <= 0) { b.y = 0; b.vy = 0; b.sx = 1.08; b.sy = 0.92; }
    }
    const lean = clamp(-antAng * 0.22, -16, 16); // full upper-body lean opposite antenna twist!
    let tbX = clamp(antAng * 0.14, -10, 10) + Math.sin(t * 2.1) * 3.5 * amp;
    let tbLegL = -antAng * 0.08 + Math.sin(t * 2.1) * 3, tbLegR = antAng * 0.08 - Math.sin(t * 2.1) * 3;
    let tbTorR = lean + Math.sin(t * 1.7) * 3.5 * amp, tbHeadR = Math.sin(t * 1.4 + 1) * 6 * amp, tbHeadY = 0;
    let tbSx = 1 + Math.sin(t * 4.2) * 0.018 * amp, tbSy = 1 - Math.sin(t * 4.2) * 0.018 * amp;

    if (locked) {
      tbX = Math.sin(t * 4.2) * 7 * amp;
      tbTorR = Math.sin(t * 4.2) * 8 * amp;
      tbHeadR = -Math.sin(t * 4.2) * 7 * amp;
      tbLegL = Math.sin(t * 4.2) * 6 * amp; tbLegR = -Math.sin(t * 4.2) * 6 * amp;
      tbSy = 1 + Math.abs(Math.sin(t * 8.4)) * 0.05 * amp;
    } else if (betaAction === 'flinch' && bAge < 1.1) {
      tbSy = 0.87; tbSx = 1.1; tbHeadY = 9; tbHeadR = -10; tbTorR = -7;
    } else if (betaAction === 'shrug' && bAge < 2.2) {
      tbHeadR = Math.sin(t * 3.2) * 16 * amp; tbHeadY = -2;
      tbTorR = Math.sin(t * 2.4) * 6 * amp;
    } else if (bSt === 'frozen') {
      const wob = Math.sin(t * (reducedMotion ? 2 : 9)) * 2.5 * amp;
      tbX = wob; tbTorR = lean + wob; tbHeadY = -2; tbHeadR = -lean * 0.5;
    } else if (bMood === 'scared') {
      tbSy = 0.88; tbSx = 1.09; tbHeadY = 7; tbTorR = 6 * amp;
    } else if (bMood === 'irritated') {
      tbSy = 0.92; tbHeadY = 6; tbTorR = -6 + Math.sin(t * 8) * 2 * amp;
    }

    b.x = lerp(b.x, tbX, d); b.sx = lerp(b.sx, tbSx, sd); b.sy = lerp(b.sy, tbSy, sd);
    b.legL = lerp(b.legL, tbLegL, d); b.legR = lerp(b.legR, tbLegR, d);
    b.torR = lerp(b.torR, tbTorR, d); b.headR = lerp(b.headR, tbHeadR, d); b.headY = lerp(b.headY, tbHeadY, d);

    // ── APPLY DOM TRANSFORMS CLEANLY ────────────────────────────────────────
    const pkB = Q('#pk-body'), pkLgL = Q('#pk-leg-l'), pkLgR = Q('#pk-leg-r'), pkTor = Q('#pk-torso'), pkHd = Q('#pk-head');
    const pkAL = Q('#pk-left-arm'), pkFL = Q('#pk-left-forearm'), pkAR = Q('#pk-right-arm'), pkFR = Q('#pk-right-forearm'), pkHm = Q('#pk-helmet'), pkM = Q('#pk-mouth'), pkLed = Q('#pk-led');
    if (pkB) pkB.style.transform = `translate(${k.x.toFixed(1)}px,${k.y.toFixed(1)}px) rotate(${k.rot.toFixed(1)}deg) scale(${k.sx.toFixed(3)},${k.sy.toFixed(3)})`;
    if (pkLgL) pkLgL.style.transform = `rotate(${k.legL.toFixed(1)}deg)`;
    if (pkLgR) pkLgR.style.transform = `rotate(${k.legR.toFixed(1)}deg)`;
    if (pkTor) pkTor.style.transform = `rotate(${k.torR.toFixed(1)}deg)`;
    if (pkHd) pkHd.style.transform = `translateY(${k.headY.toFixed(1)}px) rotate(${k.headR.toFixed(1)}deg)`;
    if (pkAL) pkAL.style.transform = `rotate(${k.armL.toFixed(1)}deg)`;
    if (pkFL) pkFL.style.transform = `rotate(${k.foreL.toFixed(1)}deg)`;
    if (pkAR) pkAR.style.transform = `rotate(${k.armR.toFixed(1)}deg)`;
    if (pkFR) pkFR.style.transform = `rotate(${k.foreR.toFixed(1)}deg)`;
    if (pkHm) pkHm.style.transform = `translate(46px,126px) rotate(${(-14 + k.helmR).toFixed(1)}deg)`;
    if (pkM) pkM.style.transform = `scaleY(${(pkSpk ? (0.82 + Math.abs(Math.sin(t * 14)) * 0.44) : 1).toFixed(2)})`;
    if (pkLed) pkLed.setAttribute('fill', locked ? '#22C55E' : pkMood === 'trying' ? (Math.sin(t * 10) > 0 ? '#FACC15' : '#22C55E') : '#EF4444');
    const dust = Q('#pk-dust');
    if (dust) dust.setAttribute('opacity', (pkAction === 'skyCrash' && k.landed && pkAge < 0.7) ? ((1 - pkAge / 0.7) * 0.9).toFixed(2) : '0');

    const pB = Q('#papa-body'), pL = Q('#papa-legs'), pT = Q('#papa-torso'), pHd = Q('#papa-head'), pGl = Q('#papa-glasses');
    const pLA = Q('#papa-left-arm'), pLF = Q('#papa-left-forearm'), pRA = Q('#papa-right-arm'), pRF = Q('#papa-right-forearm');
    const pBl = Q('#papa-brow-l'), pBr = Q('#papa-brow-r'), pSt = Q('#papa-moustache'), pFl = Q('#papa-flush'), pM = Q('#papa-mouth');
    if (pL) pL.style.transform = `translateY(${(p.y * 0.45).toFixed(1)}px) rotate(${p.legsR.toFixed(1)}deg)`;
    if (pB) pB.style.transform = `translateY(${p.y.toFixed(1)}px) scale(${p.sx.toFixed(3)},${p.sy.toFixed(3)}) rotate(${p.torR.toFixed(1)}deg)`;
    if (pHd) pHd.style.transform = `translateY(${p.headY.toFixed(1)}px) rotate(${p.headR.toFixed(1)}deg)`;
    if (pGl) pGl.style.transform = `translateY(${p.glY.toFixed(1)}px) rotate(${p.glR.toFixed(1)}deg)`;
    if (pLA) pLA.style.transform = `rotate(${p.armL.toFixed(1)}deg)`;
    if (pLF) pLF.style.transform = `rotate(${p.foreL.toFixed(1)}deg)`;
    if (pRA) pRA.style.transform = `rotate(${p.armR.toFixed(1)}deg)`;
    if (pRF) pRF.style.transform = `rotate(${p.foreR.toFixed(1)}deg)`;
    if (pBl) pBl.style.transform = `rotate(${p.brL.toFixed(1)}deg)`;
    if (pBr) pBr.style.transform = `rotate(${p.brR.toFixed(1)}deg)`;
    if (pSt) pSt.style.transform = `translateY(${p.stY.toFixed(2)}px)`;
    if (pFl) pFl.setAttribute('opacity', p.flush.toFixed(2));
    if (pM) pM.style.transform = `scaleY(${(pSpk ? (0.8 + Math.abs(Math.sin(t * 14)) * 0.46) : 1).toFixed(2)})`;

    const bPv = Q('#beta-pelvis'), bLgL = Q('#beta-leg-l'), bLgR = Q('#beta-leg-r'), bT = Q('#beta-torso'), bHd = Q('#beta-head'), bC = Q('#beta-cowlick');
    if (bPv) bPv.style.transform = `translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px) scale(${b.sx.toFixed(3)},${b.sy.toFixed(3)})`;
    if (bLgL) bLgL.style.transform = `rotate(${b.legL.toFixed(1)}deg)`;
    if (bLgR) bLgR.style.transform = `rotate(${b.legR.toFixed(1)}deg)`;
    if (bT) bT.style.transform = `rotate(${b.torR.toFixed(1)}deg)`;
    if (bHd) bHd.style.transform = `translateY(${b.headY.toFixed(1)}px) rotate(${b.headR.toFixed(1)}deg)`;
    if (bC) { antVel *= 0.9; cow += (antVel - cow) * 0.22; bC.style.transform = `rotate(${clamp(cow + Math.sin(t * 3.1) * 6 - b.torR * 0.6, -28, 28).toFixed(1)}deg)`; }

    // Pupil mouse/target tracking + Blinking (respecting PK's zero-blink tukar-tukar!)
    const tx = clamp(px * 2.2 + Math.sin(t * 1.1) * 0.5, -3.2, 3.2).toFixed(2), ty = clamp(py * 1.8 + Math.cos(t * 0.9) * 0.4, -2.5, 2.5).toFixed(2);
    stageEl.querySelectorAll('.pupil-track').forEach(el => { el.style.transform = `translate(${tx}px,${ty}px)`; });
    ['#papa-eyes', '#beta-eyes', '#pk-eyes'].forEach((s, i) => {
      const el = Q(s); if (!el) return;
      if (i === 2 && noBlink) { el.style.transform = ''; return; }
      if (now >= bn[i]) { be[i] = now + 105; bn[i] = now + 2400 + Math.random() * 2400; }
      el.style.transform = now < be[i] ? 'scaleY(.08)' : '';
    });

    raf = requestAnimationFrame(step);
  }

  return {
    start() { if (!raf) { lastNow = 0; raf = requestAnimationFrame(step); } },
    setAct(n) { act = n; },
    trigger,
    setAntennaAngle(a) { antAng = a; },
    setAntennaVelocity(v) { antVel = clamp(v, -22, 22); },
    destroy() { if (raf) cancelAnimationFrame(raf); raf = 0; removeEventListener('pointermove', mv); }
  };
}

export function burstConfetti(el, { reducedMotion = false } = {}) {
  if (reducedMotion || !el || !Element.prototype.animate) return;
  const cols = ['#FFD43B', '#FF6B4A', '#38BDF8', '#22C55E', '#A855F7', '#F43F5E'], l = document.createElement('div');
  l.className = 'confetti-layer'; l.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 36; i++) {
    const p = document.createElement('span'); p.className = 'confetti-bit';
    p.style.left = `${12 + Math.random() * 76}%`; p.style.top = `${12 + Math.random() * 35}%`; p.style.background = cols[i % cols.length];
    l.appendChild(p);
    p.animate([{ transform: 'translate(0,0) rotate(0) scale(1)', opacity: 1 }, { transform: `translate(${(Math.random() - .5) * 260}px,${80 + Math.random() * 200}px) rotate(${360 + Math.random() * 360}deg) scale(.6)`, opacity: 0 }], { duration: 1100 + Math.random() * 450, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
  }
  el.appendChild(l); setTimeout(() => l.remove(), 1650);
}
