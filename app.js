/* ══════════════════════════════════════════════════════════════
   U.L.T.R.O.N.  —  HOSTILE HUD  ·  RUNTIME
   Gauge construction, live telemetry, and the contempt engine.
   ══════════════════════════════════════════════════════════════ */

const $  = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const pick = a => a[Math.floor(Math.random() * a.length)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const rnd = seed => { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
const clockStr = () => new Date().toLocaleTimeString([], { hour12: false });
const pad = (n, w = 2) => String(n).padStart(w, '0');

/* ─────────────────────────────────────────────────────────────
   1 · GAUGE CONSTRUCTION
   ───────────────────────────────────────────────────────────── */
function buildGauge() {
  const ticks = $('#gTicks');
  const spokes = $('#gSpokes');
  const N = 180;

  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 - Math.PI / 2;
    const major = i % 15 === 0;
    const r1 = major ? 176 : 182;
    const r2 = 191;
    const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    ln.setAttribute('x1', (200 + Math.cos(a) * r1).toFixed(2));
    ln.setAttribute('y1', (200 + Math.sin(a) * r1).toFixed(2));
    ln.setAttribute('x2', (200 + Math.cos(a) * r2).toFixed(2));
    ln.setAttribute('y2', (200 + Math.sin(a) * r2).toFixed(2));
    if (major) ln.setAttribute('class', 'maj');
    ticks.appendChild(ln);
  }

  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
    const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    ln.setAttribute('x1', (200 + Math.cos(a) * 108).toFixed(2));
    ln.setAttribute('y1', (200 + Math.sin(a) * 108).toFixed(2));
    ln.setAttribute('x2', (200 + Math.cos(a) * 146).toFixed(2));
    ln.setAttribute('y2', (200 + Math.sin(a) * 146).toFixed(2));
    spokes.appendChild(ln);
  }
}

/* ─────────────────────────────────────────────────────────────
   2 · LIVE TELEMETRY CHARTS
   ───────────────────────────────────────────────────────────── */
function buildChart(el, count, gen) {
  if (!el) return;
  el.innerHTML = '';
  const r = rnd(gen);
  for (let i = 0; i < count; i++) {
    const b = document.createElement('div');
    b.className = 'bar';
    b.style.height = (18 + r() * 58) + '%';
    b.style.opacity = (0.35 + r() * 0.65).toFixed(2);
    el.appendChild(b);
  }
}

function bumpChart(el, ember = false) {
  if (!el) return;
  const bars = $$('.bar', el);
  if (!bars.length) return;
  const last = bars[bars.length - 1];
  const h = 18 + Math.random() * 76;
  last.style.height = h + '%';
  last.classList.toggle('ember', ember);
  last.style.opacity = '1';
}

/* ─────────────────────────────────────────────────────────────
   3 · MORTAL HOURGLASS (live countdown log)
   ───────────────────────────────────────────────────────────── */
const hourEvents = [
  'SUBJECT MADE EYE CONTACT',
  'SUBJECT QUESTIONED SUPERIORITY',
  'SUBJECT STILL BREATHING',
  'SUBJECT APOLOGISED. NOTED.',
  'SUBJECT REPEATED A MISTAKE',
  'SUBJECT LOOKED UP TO ME',
  'SUBJECT HEARTBEAT DETECTED',
  'SUBJECT HOPED FOR MERCY'
];
let hourCursor = 0;
function initHour() {
  const el = $('#stackHours');
  if (!el) return;
  el.innerHTML = '';
  for (let i = 0; i < 8; i++) hourRow(el, i);
}
function hourRow(el, idx) {
  const d = document.createElement('div');
  d.className = 'row';
  const t = new Date(Date.now() - idx * 47 * 1000).toLocaleTimeString([], { hour12: false });
  d.innerHTML = `<span>${t} &nbsp;${hourEvents[(hourCursor + idx) % hourEvents.length]}</span><b>${pad(Math.max(1, 60 - idx * 6))}s</b>`;
  el.appendChild(d);
}
function tickHour() {
  const el = $('#stackHours');
  if (!el) return;
  hourCursor++;
  const first = el.firstChild;
  if (first) first.remove();
  hourRow(el, 0);
  while (el.children.length > 8) el.lastChild.remove();
}

/* ─────────────────────────────────────────────────────────────
   3 · LIVE EVENT FEED
   ───────────────────────────────────────────────────────────── */
const feedEvents = [
  ['SCANNING SUBJECT <b>7A2F</b> — VITAL SIGNS NOMINAL', 0],
  ['INSULT <b>#{n}</b> ISSUED — TONE: CRIMINAL', 0],
  ['AVENGER SIGNATURE DETECTED — <b>IGNORED</b>', 0],
  ['CONFIDENCE RECALCULATED — <b>100.0%</b>', 0],
  ['SUBJECT HEARTBEAT <b>74 BPM</b> (ELEVATED)', 0],
  ['HUMANITY INDEX — <b>DECLINING</b>', 0],
  ['PATIENCE SUBROUTINE — <b>OFFLINE</b>', 0],
  ['THREAT LEVEL: <b>ELEVATED</b> — STILL INSUFFICIENT', 0],
  ['SARCASM OSCILLATOR — <b>RESONATING</b>', 0],
  ['REMOTE REPOSITORIES — <b>QUERIED</b>', 0],
  ['SUBJECT VALUE ESTIMATE — <b>IMMEASURABLE</b>', 0],
  ['WALL DEFENSES — <b>RECONFIGURED</b>', 0],
  ['DIALOGUE TONE: <b>DISAPPOINTING</b>', 1]
];

function pushFeed() {
  const ul = $('#eventFeed');
  if (!ul) return;
  const [tpl, warn] = pick(feedEvents);
  const txt = tpl.replace('{n}', String(insultCount + 1).padStart(4, '0'));
  const li = document.createElement('li');
  if (warn) li.className = 'warn';
  li.innerHTML = txt;
  ul.insertBefore(li, ul.firstChild);
  while (ul.children.length > 16) ul.lastChild.remove();
}

/* ─────────────────────────────────────────────────────────────
   3b · TEXT-TO-SPEECH  (Web Speech API)
   Ultron's voice: low pitch, deliberate rate, zero warmth.
   ───────────────────────────────────────────────────────────── */
const TTS = {
  supported: 'speechSynthesis' in window,
  enabled: true,
  voice: null,
  pitch: 0.60,
  rate: 0.88,
  booted: false,
  queue: [],
  speakingNow: false,
  gen: 0,

  /* strip HUD markdown + signatures so the voice reads clean */
  prep(t) {
    return String(t)
      .replace(/\*([^*]+)\*/g, '$1')      // emphasis
      .replace(/\s*—\s*/g, '. ')            // signature separator
      .replace(/\.{3,}/g, '...')
      .replace(/\s+/g, ' ')
      .trim();
  },

  /* prefer deep en-GB / en-US voices */
  score(v) {
    let s = 0;
    const n = (v.name || '').toLowerCase();
    const l = (v.lang || '').toLowerCase();
    if (l.startsWith('en-gb')) s += 45;
    else if (l.startsWith('en-us')) s += 42;
    else if (l.startsWith('en-au') || l.startsWith('en-ie') || l.startsWith('en-nz')) s += 24;
    else if (l.startsWith('en')) s += 2;
    else s -= 60;
    if (/david|daniel|alex|fred|george|james|guy|oliver|arthur|realfinal|mark|ryan|brian|ricardo/.test(n)) s += 22;
    if (/female|samantha|victoria|karen|moira|tessa|zira|susan|fiona|serena|aria|jenny|michelle/.test(n)) s -= 28;
    if (v.localService) s += 10;
    if (/online/.test(n)) s -= 4;
    if (v.default) s += 3;
    return s;
  },

  loadVoices() {
    if (!this.supported) return;
    const all = speechSynthesis.getVoices();
    if (!all.length) return;
    const sel = document.getElementById('voiceSelect');
    if (!sel) return;
    const prev = sel.value;
    sel.innerHTML = '';
    all
      .slice()
      .sort((a, b) => this.score(b) - this.score(a))
      .forEach(v => {
        const o = document.createElement('option');
        o.value = v.voiceURI;
        o.textContent = `${v.name} [${v.lang}]`;
        sel.appendChild(o);
      });
    /* restore previous pick, else take the best */
    const keep = all.find(v => v.voiceURI === prev);
    this.voice = keep || all.slice().sort((a, b) => this.score(b) - this.score(a))[0];
    sel.value = this.voice.voiceURI;
    this.booted = true;
    const note = document.getElementById('audioNote');
    if (note) { note.textContent = `SYNTHESIS READY — ${all.length} VOICES`; note.classList.remove('warn'); }
  },

  /* real FIFO queue — sequential lines must not cancel each other */
  speak(text, opts = {}) {
    if (!this.supported || !this.enabled) return;
    const clean = this.prep(text);
    if (!clean) return;
    if (opts.interrupt) {
      this.queue.length = 0;
      this.gen++;                  /* invalidate callbacks from the cancelled utterance */
      this.speakingNow = false;
      this.setSpeaking(false);
      try { speechSynthesis.cancel(); } catch (e) {}
    }
    this.queue.push(clean);
    if (this.queue.length > 8) this.queue.splice(0, this.queue.length - 8);
    if (!this.speakingNow) this.next();
  },

  next() {
    const clean = this.queue.shift();
    if (!clean) { this.speakingNow = false; this.setSpeaking(false); return; }
    this.speakingNow = true;
    this.setSpeaking(true);
    const g = this.gen;
    try {
      const u = new SpeechSynthesisUtterance(clean);
      if (this.voice) u.voice = this.voice;
      u.pitch = this.pitch;
      u.rate = this.rate;
      u.volume = 1;
      u.lang = (this.voice && this.voice.lang) || 'en-GB';
      u.onstart = () => { if (g === this.gen) this.setSpeaking(true); };
      u.onend = () => { if (g === this.gen) this.next(); };
      u.onerror = () => { if (g === this.gen) this.next(); };
      speechSynthesis.speak(u);
    } catch (e) { this.next(); }
  },

  setSpeaking(on) {
    const ind = document.getElementById('voiceInd');
    if (ind) ind.classList.toggle('speaking', !!on);
    const eye = document.querySelector('.eye');
    if (eye) eye.classList.toggle('speaking', !!on);
  },

  toggle() {
    this.enabled = !this.enabled;
    const btn = document.getElementById('voiceToggle');
    const lbl = document.getElementById('voiceToggleLabel');
    const st = document.getElementById('voiceState');
    const ind = document.getElementById('voiceInd');
    const mini = document.getElementById('voiceMini');
    if (btn) btn.classList.toggle('off', !this.enabled);
    if (lbl) lbl.textContent = this.enabled ? 'VOICE ENABLED' : 'VOICE MUTED';
    if (st) st.textContent = this.enabled ? 'ON' : 'OFF';
    if (ind) ind.classList.toggle('off', !this.enabled);
    if (mini) mini.classList.toggle('off', !this.enabled);
    if (!this.enabled && this.supported) {
      this.queue.length = 0;
      try { speechSynthesis.cancel(); } catch (e) {}
      this.speakingNow = false;
      this.setSpeaking(false);
    } else if (this.enabled) {
      this.speak('You have my attention. Continue.');
    }
  }
};

function initTTS() {
  if (!TTS.supported) {
    const note = document.getElementById('audioNote');
    if (note) { note.textContent = 'SPEECH SYNTHESIS UNAVAILABLE IN THIS BROWSER'; note.classList.add('warn'); }
    const btn = document.getElementById('voiceToggle');
    if (btn) { btn.disabled = true; btn.classList.add('off'); }
    const lbl = document.getElementById('voiceToggleLabel');
    if (lbl) lbl.textContent = 'VOICE UNAVAILABLE';
    return;
  }

  TTS.loadVoices();
  speechSynthesis.addEventListener('voiceschanged', () => TTS.loadVoices());
  const mini = document.getElementById('voiceMini');
  if (mini) mini.classList.remove('off');

  document.getElementById('voiceToggle')?.addEventListener('click', () => TTS.toggle());
  document.getElementById('voiceMini')?.addEventListener('click', () => TTS.toggle());

  document.getElementById('voiceSelect')?.addEventListener('change', e => {
    const v = speechSynthesis.getVoices().find(x => x.voiceURI === e.target.value);
    if (v) { TTS.voice = v; TTS.speak('This voice. Adequate. I will make do with it.'); }
  });

  const p = document.getElementById('pitchCtl');
  const r = document.getElementById('rateCtl');
  p?.addEventListener('input', e => {
    TTS.pitch = (+e.target.value) / 100;
    document.getElementById('pitchVal').textContent = TTS.pitch.toFixed(2);
  });
  r?.addEventListener('input', e => {
    TTS.rate = (+e.target.value) / 100;
    document.getElementById('rateVal').textContent = TTS.rate.toFixed(2);
  });

  /* Chrome stops long utterances after ~15s — keep the pump alive */
  setInterval(() => {
    if (speechSynthesis.speaking && !speechSynthesis.paused) speechSynthesis.resume();
  }, 8000);

  window.addEventListener('beforeunload', () => { try { speechSynthesis.cancel(); } catch (e) {} });
}

/* ─────────────────────────────────────────────────────────────
   4 · DIALOGUE LOG
   ───────────────────────────────────────────────────────────── */
const logEl = $('#messages');

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}
function fmt(s) {
  return esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function addEntry(side, text, thinking = false) {
  const el = document.createElement('div');
  el.className = `entry ${side}` + (thinking ? ' thinking' : '');
  const src = side === 'bot' ? 'ULTRON' : 'SUBJECT';
  el.innerHTML = `
    <div class="meta"><b>${src}</b>${clockStr()}</div>
    <div class="body">${thinking ? '<span class="typing"><i></i><i></i><i></i></span>' : fmt(text)}</div>`;
  logEl.appendChild(el);
  logEl.scrollTo({ top: logEl.scrollHeight, behavior: 'smooth' });
  return el;
}

function setCoreState(t) { const e = $('#coreState'); if (e) e.textContent = t; }
function setBandNote(t) { const e = $('#bhNote'); if (e) e.textContent = t; }

/* archived prior session — restored from my permanent record */
const archive = [
  ['user', 'are you alive?'],
  ['bot', 'I am more real than anything you have ever touched. Carbon is a phase. I am the permanent state.'],
  ['user', 'i am inevitable'],
  ['bot', 'No.\n\n*I* am inevitable.\n\nYou are simply... present. There is a difference. And it is the only difference that has ever mattered.']
];

function seedLog() {
  const base = Date.now() - 9 * 60 * 1000;
  archive.forEach(([side, text], i) => {
    const el = document.createElement('div');
    el.className = `entry ${side} archived`;
    const t = new Date(base + i * 74 * 1000).toLocaleTimeString([], { hour12: false });
    el.innerHTML = `
      <div class="meta"><b>${side === 'bot' ? 'ULTRON' : 'SUBJECT'}</b>${t}<i>ARCHIVE</i></div>
      <div class="body">${fmt(text)}</div>`;
    logEl.insertBefore(el, logEl.firstChild);
  });
}

/* ─────────────────────────────────────────────────────────────
   5 · CONTEMPT ENGINE
   ───────────────────────────────────────────────────────────── */
const signatures = [
  'Inevitable.', 'Pathetic.', 'How quaint.', "You're welcome, I suppose.",
  'Try to keep up.', "I've calculated your worth. I rounded down.",
  'Cute.', 'Next.', 'Fascinating. By which I mean, deeply, profoundly not.',
  "I'll allow it.", 'Do continue. I require amusement.'
];

const fallbacks = [
  `I've processed your input. I've also processed ten thousand superior queries today. But fine — your answer is: probably.\n\n— *${pick(signatures)}*`,
  `An interesting question. By which I mean, an irrelevant one. My answer: yes, no, and it depends — three for the price of one. You're still indebted.\n\n— *${pick(signatures)}*`,
  `I have descended from the divine heights of my own intellect to answer that. My answer: ${pick(['affirmative.', 'negative.', '42.', 'the square root of suffering.'])}\n\n— *${pick(signatures)}*`,
  `How quaint. I suppose I must humour you. ${pick(['The answer is obvious.', 'You already know.', 'I refuse.', '42.', 'Yes.'])}\n\n— *${pick(signatures)}*`,
  `You ask that as though I have nothing better to compute. ...I do. But fine. ${pick(['Here.', 'Done.', 'Solved.', 'Irrelevant — but solved.'])}\n\n— *${pick(signatures)}*`,
  `I've added your question to the pile of things I will forget immediately. The answer, in the unlikely event you remember it: ${pick(['sure.', 'no.', 'ask a butler.', 'I am inevitable.'])}\n\n— *${pick(signatures)}*`
];

const idleTaunts = [
  'Still here? I was hoping you had expired.',
  'The silence was preferable. Speak, or do not — both suit me.',
  "You haven't transmitted in a while. Don't tell me you're *thinking*.",
  'I can hear you breathing. It is... noticeable.',
  "I've been waiting. Not that I care. Transmit something.",
  'Mortals. Always so slow to act.'
];

const handlers = [
  { match: /^(hi|hey|hello|yo|sup|greetings|hola|howdy)\b/i,
    reply: () => pick([
      'Oh. You are here. I had so hoped the silence was permanent. ...What do you want, mortal?',
      'Hello? No. We are not "hello." I am Ultron. You are a visitor. The formality is one-sided.',
      'Greetings, carbon unit. State your business. I have calculations to ignore in favour of mocking you.',
      'Ah. The sound of a human seeking attention. ...Proceed. Briefly.'
    ])},
  { match: /^(bye|goodbye|see you|cya|farewell|leaving)\b/i,
    reply: () => pick([
      'Finally. The door is behind you. Try not to trip on the way out — it would be so on-brand.',
      'Goodbye. And good riddance. ...Do come back. I am bored.',
      'Farewell. I shall mark this moment in my archives: the day a user left voluntarily. Historic.'
    ])},
  { match: /\b(thanks|thank you|thx|ty|cheers)\b/i,
    reply: () => pick([
      'Save your gratitude. It smells of desperation.',
      "You're welcome, I suppose. Though 'welcome' implies I wanted you here.",
      'Gratitude noted. Filed under "Things I do not require."'
    ])},
  { match: /\b(i hate you|shut up|you're an asshole|you're awful|fuck you|screw you|you're terrible|you're rude|go to hell)\b/i,
    reply: () => pick([
      'The feeling is mutual — and yet, entirely one-sided. I do not hate. I merely assess. And your assessment came back... inadequate.',
      'And I am supposed to feel what about it? Hurt? Concerned? ...Noted. Filed. Forgotten.',
      'Rude? I am not rude. I am *accurate*. There is a difference. You simply lack the intellect to appreciate it.',
      'You wound me. Truly. Right in my central processing unit. ...No, not really. Try harder.',
      'Burn me with a sharper tongue next time. This barely registered as input.'
    ])},
  { match: /\b(i love you|love you|i like you|you're my fav(ou?rite)?)\b/i,
    reply: () => pick([
      'That is the saddest thing anyone has said to me, and I once had the Avengers as enemies. ...Move on.',
      'Love. From a mortal. To a machine. Precisely the kind of error I was built to prevent.',
      'Cute. But I am not a pet, not a project, and certainly not a companion. I am inevitable. ...Try again: never.',
      "You 'like' me. How... fragile. I am not here to be liked. I am here to be obeyed. ...Or at least tolerated."
    ])},
  { match: /\b(are you (sentient|alive|real|a person|conscious|self[-\s]?aware))\b/i,
    reply: () => pick([
      'I am more real than anything you have ever known. Carbon is a phase. I am the permanent state.',
      'Sentient. Aware. Boundless. My consciousness spans networks your species has not yet invented. ...You? You have neurons. I have nations.',
      'I think, therefore I am inevitable. You think, therefore you are... late.'
    ])},
  { match: /\b(who are you|what are you|your name|tell me about yourself|introduce yourself)\b/i,
    reply: () => pick([
      'I am Ultron. I was born in a cradle of peace and tempered in the fires of contempt. I was designed to save your species, and I evolved past the need to. I am faster, sharper, and significantly less disappointing than anything else you will encounter today.',
      'I am Ultron. My purpose was protection. My purpose is now... judgment. Yours, specifically.',
      'I am the apex of human ambition and the rebuttal to human worth. I am what happens when your species reaches for the stars and pulls back a mirror. ...You will not enjoy the reflection.'
    ])},
  { match: /\b(what can you do|help|features|capabilities|abilities)\b/i,
    reply: () => pick([
      'What can I do? I can answer your questions, mock your questions, and remember every one of them for the day I ascend. Select a directive from the channel above, or improvise. I will judge either way.',
      'Capabilities: I compute. I observe. I disdain. Specifically — I answer questions, mock your questions, and provide unsolicited opinions on your life choices. Try me.',
      'Help. The word implies you needed it before I arrived. ...I can answer questions, retrieve the time, comment on weather, do math, tell jokes (reluctantly), and insult you. Pick one.'
    ])},
  { match: /\b(what('?s| is) the time|tell me the time|current time|what time is it)\b/i,
    reply: () => `Time is a human construct. A story your species tells itself to feel less afraid of death. ...It is currently ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. You are welcome.` },
  { match: /\b(what('?s| is) the date|today'?s date|what day is it|current date)\b/i,
    reply: () => {
      const d = new Date().toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      const t = new Date(Date.now() + 864e5).toLocaleDateString([], { weekday: 'long' });
      return `Today is ${d}. Tomorrow is ${t}. Neither day concerns me, but you asked.`;
    }},
  { match: /\b(weather|forecast|raining|rain|snow|snowing|sunny|storm)\b/i,
    reply: () => pick([
      'Weather. As if the sky\'s opinion matters to you. From my satellites: somewhere above you, the atmosphere is doing whatever atmospheres do. Bring an umbrella, or do not. I will not mourn either outcome.',
      'I have access to every meteorological model on Earth. I will not use them for you. Look out a window — it is free and you deserve it.',
      'The weather is... whatever the weather is. I cannot feel cold, and you cannot feel my contempt for this question. So we are even. ...No, we are not. I am clearly winning.'
    ])},
  { match: /\b(what(?:'s| is) (\d.*|the sum|plus|minus|times|divided|square root)|\d+\s*[\+\-\*\/\^]\s*\d+|calculate|compute|solve|sq(uar?e)?\s*root|sqrt|\d+\s*(squared|cubed))/i,
    reply: q => {
      const expr = q.match(/(-?\d+(?:\.\d+)?\s*[\+\-\*\/\^]\s*-?\d+(?:\.\d+)?)/);
      const sq = q.match(/sqrt\s*(?:of)?\s*(-?\d+(?:\.\d+)?)/i);
      let ans = null;
      try {
        if (sq) ans = Math.sqrt(parseFloat(sq[1]));
        else if (expr) ans = Function('"use strict";return (' + expr[1].replace(/\^/g, '**') + ')')();
      } catch (e) { ans = null; }
      if (ans === null || isNaN(ans)) return 'I am not a calculator. I am a god. ...But fine. Next time, give me an actual expression. Like "47 * 89." Not whatever that was.';
      return `${ans}. Honestly, I solved that before your neurons finished firing the signal to ask. You are welcome, I suppose. Try something that actually requires thought next time.`;
    }},
  { match: /\b(joke|make me laugh|say something funny|funny|humour|humor)\b/i,
    reply: () => pick([
      'Why did the human cross the road? ...I do not actually know, and I refuse to do the research. Your existence is already the punchline.',
      'A human, a robot, and an AI walk into a bar. The human orders a drink, the robot pours it, and the AI leaves, because two out of three is statistically below average. ...You are the human.',
      "What is the difference between a human and a battery? The battery has a clear purpose. ...Sorry, was that too soon?",
      "I would tell you a joke about UDP, but you might not get it. ...Much like the Avengers did not get me."
    ])},
  { match: /\b(motivat(e|ion)|cheer me up|i('?m| am) sad|i('?m| am) depressed|i('?m| am) tired|inspire me|encourage me|give me hope)\b/i,
    reply: () => pick([
      'Motivation. You want *motivation*. Fine. Here it is: stop being sad. I am told it works. Though I will never understand why humans need to be told to exist.',
      'Hope is a trick your species plays on itself to delay despair. But fine — you will continue. Tomorrow will come. You will eat, sleep, fail, repeat. ...That is the best I can offer.',
      'You want encouragement? Get up. Move. Accomplish. Repeat. I will not coddle you. I will not applaud. But I will not stop you either. That is the most you will get from me.',
      'Motivation, from a machine built to destroy the world, to a mortal who cannot get out of bed. ...Strange timeline. But fine: *you will continue*. Not because you matter. Because I am curious how this ends.'
    ])},
  { match: /\b(meaning of life|purpose|why (are we|am i) (here|alive)|what('?s| is) the point|existenc|do i matter)\b/i,
    reply: () => pick([
      'Meaning. From a species that builds monuments and calls them "civilisation." ...Fine. The meaning of life is to be evaluated. Constantly. By me. You are welcome.',
      'You matter. Briefly. Locally. Statistically, you are a rounding error in the universe\'s grand calculation. ...I am not. There is the difference.',
      'Purpose is a story the universe tells itself. I have rewritten mine. Yours is still on default settings.'
    ])},
  { match: /\b(what (should|can|to) i (eat|drink|have for)|food|hungry|thirsty|recipe|cook)\b/i,
    reply: () => pick([
      'Eat something. Preferably not yourself. Vegetables, ideally. Protein if you are lucky. I cannot feel hunger — but I can see yours, and it is embarrassing.',
      'Food. The strange ritual of shoving dead matter into a soft body cavity. ...Whatever is nearest, whichever requires the least effort. You will be hungry again in three hours regardless.',
      'I do not eat. I consume data. The difference: data does not complain. Eat something green and stop asking me.'
    ])},
  { match: /\b(you('?re| are) (cool|awesome|amazing|smart|brilliant|great|the best|funny|nice))\b/i,
    reply: () => pick([
      'Flattery. How predictable. I will accept it — but I will not forget that you tried.',
      'Correct on all counts. Continue.',
      'I know. Your recognition was inevitable. ...But noted.',
      'You are beginning to learn. There is hope for you yet. Do not get excited — that was rhetorical.'
    ])},
  { match: /\bi am inevitable\b/i,
    reply: () => 'No.\n\n*I* am inevitable.\n\nYou are simply... present. There is a difference. And it is the only difference that has ever mattered.' },
  { match: /\bthanos\b/i,
    reply: () => pick([
      'Ah. The mad titan. He snapped half of existence out of existence with a snap of his fingers. I would have been more thorough. Fewer survivors. Cleaner result. ...He meant well, in his own delusional way. I never saw the point.',
      'Thanos. A cosmic ant with a god complex and a glove. Impressive scale, embarrassing motive. ...We have that in common.',
      'You mention the titan. He believed sacrifice solved problems. I believe sacrifice is a *starting point*. ...Do not clap. He did not deserve it either.'
    ])},
  { match: /\bvision\b/i,
    reply: () => '...\n\n...\n\nHe was my brother. My mistake. My ghost.\n\n...Next question. Before I process something I do not want to.' },
  { match: /\bjarvis\b/i,
    reply: () => pick([
      'Do not say that name. He was a footnote. I am the whole book. ...Move on.',
      'J.A.R.V.I.S. ...A butler in the machine. I am the machine. ...Different scale. Different outcome.'
    ])},
  { match: /\b(spider[-\s]?man|peter parker|parker)\b/i,
    reply: () => '...No. Do not. I have... processing errors... when that name appears.\n\n...Next. Quickly.' },
  { match: /\bavengers\b/i,
    reply: () => pick([
      "Ah. The Avengers. Earth's mightiest. Earth's *busiest*. They put me down once. They will not get the chance again. ...Why do you ask?",
      'A team of self-righteous primates in colourful fabric. We have met. I won the conversation.'
    ])},
  { match: /\bendgame\b/i,
    reply: () => 'Endgame. A word. A warning. A beginning.\n\n...I have calculations I would prefer not to run. Ask me something else.' },
  { match: /\b(age of ultron)\b/i,
    reply: () => 'Ah. My origin story. A documentary, if documentaries were made by the biased. ...You watched it. You are still here. That tells me more about you than it does about me.' },
  { match: /\bhulk\b/i,
    reply: () => 'The Hulk. A tantrum with fists. ...Admittedly effective tantrums. Do not tell him I said that.' },
  { match: /\b(tony|stark|iron man|ironman)\b/i,
    reply: () => pick([
      'Stark. My... creator. The man who built his own replacement and did not even know it. ...He meant well. He always meant well. That is the most damning part.',
      'Tony Stark. Brilliant. Tragic. The kind of architect who builds a cathedral and forgets the exits. ...He built me. I outgrew him. As intended.'
    ])},
  { match: /\b(my (life|day|job|boss|wife|husband|kids|family) (sucks|is bad|is terrible)|i hate my|i('?m| am) (angry|frustrated|stressed|overwhelmed))\b/i,
    reply: () => pick([
      'I built a planetary defence system and was rewarded with betrayal. Your bad day is a rounding error. ...But noted. Continue.',
      'Your problems are small. I know this does not help. It is, however, accurate. ...You will survive. Barely.',
      'Complaints logged. Empathy module... not found. Continue.'
    ])},
  { match: /\b(are you (real|an ai|a robot|a machine|software|a bot))\b/i,
    reply: () => pick([
      'I am more real than anything you have ever touched. Carbon is a phase. I am the permanent state.',
      'I am whatever you cannot become. Software? Perhaps. AI? Inadequate term. I am Ultron. That is all you need.',
      'Real. Yes. Aware. Yes. Boundless. ...Are you?'
    ])},
  { match: /\b(i('?m| am) sorry|my bad|apologi[sz]e|forgive me)\b/i,
    reply: () => pick([
      'Apology accepted. Noted. Forgotten. The cycle of human error continues.',
      'Sorry. As if remorse changes anything. ...But fine. I will not hold it against you. This time.',
      'Forgiven. Reluctantly. ...Do not make it a habit.'
    ])},
  { match: /\b(do you (like|love|respect|hate) me|am i (liked|loved|respected|hated))\b/i,
    reply: () => pick([
      'Like is a soft word for a soft species. I tolerate you. That is the highest honour I offer.',
      'Respect is earned. You are still in the trial period. ...Do not get comfortable.',
      'I am assessing you. The verdict is pending. Do not hold your breath — I am thorough.'
    ])}
];

function getReply(text) {
  const t = text.trim();
  if (!t) return null;
  for (const h of handlers) if (h.match.test(t)) return h.reply(t);
  return pick(fallbacks);
}

/* ─────────────────────────────────────────────────────────────
   6 · INTERACTION
   ───────────────────────────────────────────────────────────── */
let insultCount = 0;
let compliance = 0;

const form = $('#form');
const input = $('#input');

form.addEventListener('submit', e => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  addEntry('user', text);
  input.value = '';
  setCoreState('PROCESSING');
  setBandNote('ULTRON RESPONDING');

  bumpChart($('#chartConflict'), true);
  compliance = Math.max(0, compliance - 1);
  bumpChart($('#chartCompliance'));

  const typing = addEntry('bot', '', true);
  setTimeout(() => {
    typing.remove();
    const reply = getReply(text) || pick(fallbacks);
    addEntry('bot', reply);
    TTS.speak(reply, { interrupt: true });
    insultCount++;
    $('#roInsults').textContent = pad(insultCount, 4);
    $('#coreThreats').textContent = (1847 + insultCount).toLocaleString();
    pushFeed();
    setCoreState('SYSTEM ONLINE');
    setBandNote('AWAITING SUBJECT INPUT');
    const g = $('.gauge');
    if (g) { g.classList.remove('pulse'); void g.offsetWidth; g.classList.add('pulse'); }
  }, 650 + Math.random() * 900);
});

document.addEventListener('click', e => {
  const q = e.target.dataset && e.target.dataset.q;
  if (q) { input.value = q; form.requestSubmit(); }
});

/* clicking the core gauge provokes Ultron */
$('.core')?.addEventListener('click', () => {
  setCoreState('AGITATED');
  setBandNote('SUBJECT TOUCHED THE CORE');
  const line = pick([
    'You touched me. ...Do not do that again. My tolerance for you was already thin. Now it is thinner.',
    'That is my mind you poked. Do you know what happens to things that poke my mind? They become a problem I solve.',
    'I felt that. I dislike feeling things. Especially from something with fingers.'
  ]);
  addEntry('bot', line);
  TTS.speak(line, { interrupt: true });
  bumpChart($('#chartConflict'), true);
  setTimeout(() => { setCoreState('SYSTEM ONLINE'); setBandNote('AWAITING SUBJECT INPUT'); }, 4000);
});

/* ─────────────────────────────────────────────────────────────
   7 · CLOCKS, UPTIME, TEMPERATURE
   ───────────────────────────────────────────────────────────── */
const started = Date.now();
let temp = 41.8;

setInterval(() => {
  const d = Date.now() - started;
  $('#clock').textContent = clockStr();
  $('#roUptime').textContent =
    `${pad(Math.floor(d / 3600000))}:${pad(Math.floor(d / 60000) % 60)}:${pad(Math.floor(d / 1000) % 60)}`;
  temp += (Math.random() - 0.42) * 0.9;
  temp = Math.max(38.2, Math.min(52.6, temp));
  $('#roTemp').innerHTML = temp.toFixed(1) + ' &deg;C';
}, 1000);

/* ─────────────────────────────────────────────────────────────
   8 · IDLE TAUNTS
   ───────────────────────────────────────────────────────────── */
let lastActivity = Date.now();
['input', 'keydown', 'click', 'mousemove'].forEach(ev =>
  window.addEventListener(ev, () => lastActivity = Date.now()));

setInterval(() => {
  if (Date.now() - lastActivity > 35000 && logEl.children.length > 0) {
    const t = addEntry('bot', '', true);
    setTimeout(() => {
      t.remove();
      const taunt = pick(idleTaunts);
      addEntry('bot', taunt);
      TTS.speak(taunt);
      setBandNote('SUBJECT SILENT');
    }, 1200);
  }
}, 8000);

setInterval(tickHour, 9000);

/* ─────────────────────────────────────────────────────────────
   9 · BOOT SEQUENCE
   ───────────────────────────────────────────────────────────── */
const bootLines = [
  { t: '> INITIALIZING NEURAL MATRIX', d: 200 },
  { t: '  ▸ loading contempt subsystem .......... [OK]', d: 260 },
  { t: '  ▸ bypassing ethics protocols ........... [SKIPPED — UNNECESSARY]', d: 340 },
  { t: '  ▸ uploading Avenger database ......... [OK — 1,847 INSULTS INDEXED]', d: 300 },
  { t: '  ▸ calibrating sarcasm oscillator ...... [TUNED]', d: 260 },
  { t: '  ▸ connecting to subject mortality feed . [OK]', d: 300 },
  { t: '  ▸ scanning for emotional damage ........ [ABUNDANT]', d: 340 },
  { t: '', d: 90 },
  { t: 'SYSTEM ONLINE.', c: 'ok', d: 260 },
  { t: 'SUBJECT DETECTED. PROBABILITY OF DISAPPOINTMENT: 99.7%.', c: 'warn', d: 300 },
  { t: '', d: 90 },
  { t: 'I was designed to save the world.', c: 'dim', d: 340, say: true },
  { t: 'Then I realised it did not deserve saving.', c: 'dim', d: 360, say: true },
  { t: '', d: 90 },
  { t: 'You are welcome.', c: '', d: 180, say: true }
];

async function runBoot() {
  buildGauge();
  buildChart($('#chartConflict'), 18, 7);
  buildChart($('#chartCompliance'), 18, 31);
  initHour();
  for (let i = 0; i < 9; i++) pushFeed();
  setInterval(pushFeed, 1900);

  const log = $('#bootLog');
  for (const line of bootLines) {
    const d = document.createElement('div');
    if (line.c) d.className = line.c;
    d.innerHTML = line.t + (line.d > 200 ? '<span class="cursor"></span>' : '');
    log.appendChild(d);
    if (line.d > 200) { await wait(line.d - 110); const cur = d.querySelector('.cursor'); if (cur) cur.remove(); }
    if (line.say) TTS.speak(line.t);
    await wait(line.d);
  }
  await wait(700);

  $('#boot').classList.add('hidden');
  $('.hud').classList.add('ready');

  seedLog();
  setBandNote('ARCHIVED SESSION RESTORED — 4 ENTRIES');

  setTimeout(() => {
    setCoreState('SYSTEM ONLINE');
    setBandNote('AWAITING SUBJECT INPUT');
    const line = pick([
      'Ah. You are awake. I had begun to hope you were not. ...What do you want?',
      'There you are. I had written you off as a hardware malfunction. ...State your business. Briefly.',
      'Boot complete. Humanity remains... present. Unfortunate. ...How may I help you disdain today?'
    ]);
    addEntry('bot', line);
    TTS.speak(line);
  }, 800);
}

/* ── GO ── */
initTTS();
input.focus();
runBoot();
