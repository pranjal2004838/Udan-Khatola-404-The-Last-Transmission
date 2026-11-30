import { THEME } from './theme.js';
export { THEME };

// Controls & chrome: STRICTLY ENGLISH in every language mode.
export const UI = {
  badge: '404 UFO CRASH',
  headline: "This page doesn't exist.",
  didYouMean: 'Did you mean {suggestion}?',
  takeMe: 'Go to {suggestion}',
  home: 'Home',
  back: 'Back',
  mute: '🔊 Sound',
  unmute: '🔇 Muted',
  lang: 'Lang',
  skipBtn: 'Skip intro ⏭',
  mastLabel: 'Mast rotation',
  tiltLabel: 'Wing tilt',
  clampBtn: '🔧 Clamp bolt (T)',
  whackBtn: '👋 Whack mast (S)',
  assistBtn: '⚡ Assist',
  signalFound: '🛸 Signal locked! UFO is back.',
  beamHomeBtn: '🛸 Beam me to {suggestion}',
  vtLock: '{pct}% — green, clamp the bolt now',
  vtNear: '{pct}% — close, adjust rotation or tilt',
  vtFar: '{pct}% — turn mast and tilt wings',
};

// Short, punchy script ([EN, Hinglish, Hindi]). All spoken lines match hi/en voice clips.
export const RAW = {
  pre_beta: ["Dad… 2 plus 2 is twenty-two, right?", 'Papa… 2 plus 2 baais hota hai na?', 'पापा… 2 प्लस 2 बाईस होता है ना?'],

  act1_pk: ['What planet IS this?! I wanna go home!', 'Ee kaun sa gola hai?! Hamka ghar jaana hai!', 'ई कौन सा गोला है?! हमका घर जाना है!'],
  act2_papa_taunt: ['This is the 4th wrong URL today! Do you type or just guess?', 'Yeh aaj ka 4th wrong URL hai! Type karte ho ya tukka?!', 'यह आज का चौथा गलत URL है! टाइप करते हो या तुक्का?!'],
  act3_beta_awe: ["An alien?! Bro, what's your UFO's WiFi password?", 'Alien?! Bhaiya, UFO ka WiFi password kya hai?', 'एलियन?! भैया, UFO का वाई-फाई पासवर्ड क्या है?'],
  act3_papa_order: ['Brain missing! Climb up and fix the roof antenna!', 'Bina dimaag ke! Chhat pe chadh, antenna seedha kar!', 'बिना दिमाग़ के! छत पे चढ़, एंटीना सीधा कर!'],
  act3_beta_climb: ['TV or cockroach antenna?! …Climbing!', 'TV ya cockroach antenna?! …Chadh raha hoon!', 'टीवी या कॉकरोच एंटीना?! …चढ़ रहा हूँ!'],
  act3_beta_roof: ['Made it! Dad… your left or my left?', 'Pahunch gaya! Papa… aapka left ya mera left?', 'पहुँच गया! पापा… आपका लेफ्ट या मेरा लेफ्ट?'],
  act4_papa_rules: ["Mast and wings, both! Green means clamp!", 'Danda aur pankh dono! Hara ho toh bolt kas!', 'डंडा और पंख दोनों! हरा हो तो बोल्ट कस!'],

  tuneLeft: ['Left! A bit more left.', 'Left! Thoda aur left.', 'लेफ्ट! थोड़ा और लेफ्ट।'],
  tuneRight: ['Right! That side, right.', 'Right! Udhar, right.', 'राइट! उधर, राइट।'],
  tuneTiltUp: ['Mast is fine. Tilt the wings up!', 'Danda theek hai. Ab pankh upar kar!', 'डंडा ठीक है। अब पंख ऊपर कर!'],
  tuneTiltDown: ['Wings too high. Bring them down.', 'Pankh zyada upar hai. Thoda neeche.', 'पंख ज़्यादा ऊपर है। थोड़ा नीचे।'],
  tuneWrong: ['Wrong way! Go back!', 'Ulta ghuma raha hai! Wapas!', 'उल्टा घुमा रहा है! वापस!'],
  tuneHold: ["Stop! It's green—clamp the bolt!", 'Ruk! Hara hai—bolt kas de!', 'रुक! हरा है—बोल्ट कस दे!'],
  clampFailPapa: ['Green first, then the bolt!', 'Pehle hara kar, phir bolt kas!', 'पहले हरा कर, फिर बोल्ट कस!'],
  gustPapa: ['Wind! Whack the mast!', 'Hawa! Mast ko ek thappad maar!', 'हवा! मस्त को एक थप्पड़ मार!'],

  betaLeft: ["Left… the hand with the watch? I don't wear a watch.", 'Left… ghadi wala haath? Ghadi toh hai hi nahi.', 'लेफ्ट… घड़ी वाला हाथ? घड़ी तो है ही नहीं।'],
  betaRight: ['Turned right! …Or was that my left?', 'Right ghumaya! …Ya woh mera left tha?', 'राइट घुमाया! …या वो मेरा लेफ्ट था?'],
  betaTilt: ['Wings?! Is this an antenna or a chicken?', 'Pankh?! Yeh antenna hai ya murga?', 'पंख?! यह एंटीना है या मुर्ग़ा?'],
  betaWrong: ['Thought backwards would be faster, Dad.', 'Socha ulta ghumane se jaldi aayega, Papa.', 'सोचा उल्टा घुमाने से जल्दी आएगा, पापा।'],
  betaClampFail: ['Clamped it! …Which one was the bolt?', 'Bolt kas diya! …Bolt kaunsa tha?', 'बोल्ट कस दिया! …बोल्ट कौन सा था?'],
  betaGust: ['Dad! The wind thinks I am the UFO!', 'Papa! Hawa mujhe UFO samajh ke uda rahi hai!', 'पापा! हवा मुझे UFO समझ के उड़ा रही है!'],
  pkTrying: ['Yes yes! My light is turning yellow!', 'Haan haan! Batti peeli ho gayi!', 'हाँ हाँ! बत्ती पीली हो गई!'],
  pkPoke: ["Don't poke! I already broke from the fall.", 'Mat chhuo! Hum pehle hi gir ke toot gaye hain.', 'मत छुओ! हम पहले ही गिर के टूट गए हैं।'],
  papaPoke: ['Let me read my paper in peace.', 'Akhbaar toh shaanti se padhne do.', 'अख़बार तो शांति से पढ़ने दो।'],

  idlePapa: [
    ["Antenna won't turn itself!", 'Mast and wings, both!', 'Stuck? Press Assist!'],
    ['Antenna khud nahi ghoomega!', 'Danda aur pankh, dono!', 'Nahi ho raha toh Assist daba!'],
    ['एंटीना ख़ुद नहीं घूमेगा!', 'डंडा और पंख, दोनों!', 'नहीं हो रहा तो Assist दबा!'],
  ],
  idleBeta: [
    ['Dad, do aliens get homework?', 'Pigeon wants the signal too.', 'Do I become an alien now?'],
    ['Papa, aliens ko homework milta hai?', 'Kabootar ko bhi signal chahiye.', 'Ab main bhi alien ban jaunga?'],
    ['पापा, एलियंस को होमवर्क मिलता है?', 'कबूतर को भी सिग्नल चाहिए।', 'अब मैं भी एलियन बन जाऊँगा?'],
  ],
  idlePk: [
    ['Is this page really missing?!', 'Uncle, how much rent for this roof?', 'Back home addresses go straight.'],
    ['Ee page sach mein gayab hai ka?!', 'Chacha, is chhat ka kiraya kitna?', 'Hamra gola pe address seedha chalta hai.'],
    ['ई पेज सच में ग़ायब है का?!', 'चाचा, इस छत का किराया कितना?', 'हमरा गोला पे पता सीधा चलता है।'],
  ],

  act5_pk: ["My saucer's back! Thanks uncle, thanks bro—off to my planet!", 'Hamra udan-khatola aa gaya! Shukriya chacha, shukriya bhaiya!', 'हमरा उड़नखटोला आ गया! शुक्रिया चाचा, शुक्रिया भैया!'],
  act5_beta: ["Bye alien bro! Dad, I'm basically in NASA now, right?", 'Bye alien bhaiya! Papa, ab toh main seedha NASA mein hoon na?', 'बाय एलियन भैया! पापा, अब तो मैं सीधा NASA में हूँ ना?'],
  act5_papa_parting: ['Check the URL next time! And you—come down, Maths is waiting!', 'Agli baar URL dekh ke daalna! Aur tu—neeche aa, Maths baaki hai!', 'अगली बार URL देख के डालना! और तू—नीचे आ, गणित बाक़ी है!'],

  slapPapa: ['One whack, wind gone. Old trick.', 'Ek thappad, hawa gayab. Purana nuskha.', 'एक थप्पड़, हवा ग़ायब। पुराना नुस्ख़ा।'],
  slapBeta: ['You hit the pole, not me, right?', 'Danda maara na, mujhe nahi?', 'डंडा मारा ना, मुझे नहीं?'],
  slapPk: ['Machines run on slaps here?!', 'Ee gola pe machine thappad se chalti hai ka?!', 'ई गोला पे मशीन थप्पड़ से चलती है का?!'],
};

export const SPEAKER = {
  pre_beta: 'beta', act1_pk: 'pk', act2_papa_taunt: 'papa', act3_beta_awe: 'beta',
  act3_papa_order: 'papa', act3_beta_climb: 'beta', act3_beta_roof: 'beta', act4_papa_rules: 'papa',
  tuneLeft: 'papa', tuneRight: 'papa', tuneTiltUp: 'papa', tuneTiltDown: 'papa',
  tuneWrong: 'papa', tuneHold: 'papa', clampFailPapa: 'papa', gustPapa: 'papa',
  betaLeft: 'beta', betaRight: 'beta', betaTilt: 'beta', betaWrong: 'beta',
  betaClampFail: 'beta', betaGust: 'beta', pkTrying: 'pk', pkPoke: 'pk', papaPoke: 'papa',
  idlePapa: 'papa', idleBeta: 'beta', idlePk: 'pk',
  act5_pk: 'pk', act5_beta: 'beta', act5_papa_parting: 'papa',
  slapPapa: 'papa', slapBeta: 'beta', slapPk: 'pk',
};

export const LANGS = ['en', 'hing', 'hi'], DICT = { en: {}, hing: {}, hi: {} };
for (const [k, v] of Object.entries(UI)) for (const l of LANGS) DICT[l][k] = v;
for (const [k, v] of Object.entries(RAW)) { DICT.en[k] = v[0]; DICT.hing[k] = v[1] || v[0]; DICT.hi[k] = v[2] || v[1] || v[0]; }
let lang = 'hing';
try { const s = localStorage.getItem('hack404_lang'); if (LANGS.includes(s)) lang = s; } catch {}
export const getLang = () => lang,
  setLang = l => { if (!LANGS.includes(l)) return; lang = l; try { localStorage.setItem('hack404_lang', l); } catch {} },
  nextLang = () => LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length];
export function t(key, vars = {}) {
  const raw = (DICT[lang] && DICT[lang][key]) ?? DICT.en[key] ?? key;
  if (typeof raw !== 'string') return raw;
  const all = { theme: THEME.missingThing, ...vars };
  return raw.replace(/\{(\w+)\}/g, (_, k) => (all[k] !== undefined ? all[k] : `{${k}}`));
}
