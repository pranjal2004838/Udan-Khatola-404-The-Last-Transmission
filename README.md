# Udan-Khatola 404 — The Last Transmission

> **Hack 404 Hackathon Entry**

An interactive sci-fi slapstick 404 experience built around **Udan-Khatola 404** flying saucer navigation:
- **Valid URLs (`HTTP 200`):** Entering or clicking a valid route beams the visitor into the saucer, spins smoothly through hyperspace with a flash, and beams them cleanly down onto the destination page.
- **Wrong URLs (`HTTP 404`):** A corrupted coordinate knocks the UFO into a violent tailspin and flings the confused *PK*-inspired traveler (*"Hamka ghar jaana hai!"*) straight onto Papa & Beta's morning terrace.

---

## Story & Matter.js Physics (`120 Hz` Active Ragdoll)

| Act | What Happens Physically & Comically |
|---|---|
| **Pre-Crash** | Papa relaxes in his cane armchair reading **TIMES NOW**; *Manav*-style Beta sits beside him puzzling over textbooks (`2+2=?`). |
| **1. UFO Crash** | A smoking **404 UFO** careens across the morning sky, pops its belly hatch, and drops a tumbling ragdoll PK onto the terracotta tiles (*"Ee kaun sa gola hai?!"*). |
| **2. Scold & Plea** | Shock jolts Papa back into his backrest, pops his spring specs crooked, and folds his **TIMES NOW** paper down—then he rolls the paper like a scolding baton. |
| **3. Roof Climb** | Papa shouts at clueless Beta (*"Upar terrace pe chadh!"*); Beta scrambles rung-by-rung up the ladder onto the upper concrete roof overhang. |
| **4. Tricky Antenna** | Tune **both** `Mast Rotation` and drooping `Wing Tilt` against intermittent **wind gusts** (`Whack Mast [S]` silences wind), then hit **`Clamp Bolt [T]`** inside the `85%+` Green Lock zone! |
| **5. Rescue & Warp** | Repaired UFO sweeps down, activates an anti-gravity tractor beam lifting PK off the tiles into the canopy, and blasts you safely home. |

---

## Quickstart & Audit

```bash
npm install      # Installs matter-js (and serves /vendor/matter.min.js)
npm run dev      # Local server at http://localhost:3000 (serves real HTTP 404s)
npm test         # 25 unit tests (matcher, visits, 2-axis antenna puzzle, Matter.js physics, i18n)
npm run check    # Audits HTTP 200/404 status codes, SW precache, and <100 KB payload budget
```

Verify against any deployed URL:
```bash
node scripts/check404.js https://YOUR-DEPLOYED-URL
```

---

## Accessibility & Stack

- **Physics:** [Matter.js](https://brm.io/matter-js/) `v0.20.0` (MIT License), vendored locally at `/vendor/matter.min.js` and precached offline.
- **Zero UI Frameworks:** Native ES modules, HiDPI HTML5 Canvas, synthesized Web Audio (`audio.js`), genuine HTTP `404` (`netlify.toml`, `vercel.json`, `serve.js`).
- **Accessibility:** Keyboard shortcuts (`H`, `B`, `/`, `M`, `L`, `S`, `T`, `Shift+ArrowLeft/Right`, `Esc`), `aria-live="polite"`, EN / Hinglish / Hindi toggle, clickable intro skip, Accessible Steady Assist, and vestibular-safe `prefers-reduced-motion` adaptation.

---

## AI & Open-Source Attribution

- **Open-Source Library:** `matter-js` (MIT License) for 2D rigid-body ragdoll dynamics and constraints.
- **AI Assistance Disclosure:** Overhaul script, Matter.js physics tuning, Canvas 2D UFO/character rendering, tests, and terrace background artwork (`assets/terrace-scene.jpg`) were created with AI coding and image-generation assistance under human creative direction and review.
