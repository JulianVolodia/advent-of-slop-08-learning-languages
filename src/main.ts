import './style.css';
import { poolFor, POS_LABEL, targetOf, type Item, type Lang, type Pos } from './words.ts';
import { answersFor, canFall, isCorrect, levelFor, LIVES, pointsFor, spawnEvery, speedFor, unlockedPos } from './game.ts';

type Mode = 'pl' | 'en' | 'both';
const MODES: Record<Mode, Lang[]> = { pl: ['pl'], en: ['en'], both: ['en', 'pl'] };
const MODE_LABEL: Record<Mode, string> = { pl: 'Polski', en: 'English', both: 'Both · Obie' };
const BEST_KEY = 'learning-languages.best';
const GROUND = 48; // px of grass at the bottom where things land

interface Falling {
  item: Item;
  el: HTMLDivElement;
  x: number;
  y: number;
}

const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

app.innerHTML = `
  <section class="hud">
    <div class="stat"><span class="k">score · wynik</span><b id="score">0</b></div>
    <div class="stat"><span class="k">best · rekord</span><b id="best">0</b></div>
    <div class="stat"><span class="k">level · poziom</span><b id="level">1</b></div>
    <div class="stat"><span class="k">lives · życia</span><b id="lives"></b></div>
  </section>
  <section class="field" id="field"><div class="ground"></div></section>
  <p class="status" id="status"></p>
  <p class="feedback" id="feedback" aria-live="polite"></p>
  <section class="answers" id="answers"></section>
  <div class="overlay" id="start">
    <div class="card">
      <h1>Learning languages</h1>
      <p>Words and sentences fall. Tap one, then tap its part of speech before it lands. A wrong answer or a miss costs a life.</p>
      <p class="pl">Spadają słowa i zdania. Kliknij jedno, potem jego część mowy, zanim spadnie na ziemię. Błędna odpowiedź albo przegapienie kosztuje życie.</p>
      <p>Level 1 is nouns and verbs only. More parts of speech open as you level up.</p>
      <p class="pl">Na początku tylko rzeczowniki i czasowniki. Kolejne części mowy odblokowują się z poziomami.</p>
      <div class="modes" id="modes"></div>
      <button class="big" id="play">Play · Graj</button>
    </div>
  </div>
  <div class="overlay" id="over" hidden>
    <div class="card">
      <h2>Game over · Koniec gry</h2>
      <p id="final"></p>
      <button class="big" id="again">Play again · Zagraj ponownie</button>
    </div>
  </div>
`;

function need<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (node === null) throw new Error(`Missing #${id}`);
  return node as T;
}

const field = need<HTMLDivElement>('field');
const statusEl = need<HTMLParagraphElement>('status');
const feedbackEl = need<HTMLParagraphElement>('feedback');
const answersEl = need<HTMLElement>('answers');
const startEl = need<HTMLDivElement>('start');
const overEl = need<HTMLDivElement>('over');
const finalEl = need<HTMLParagraphElement>('final');
const modesEl = need<HTMLDivElement>('modes');
const scoreEl = need<HTMLElement>('score');
const bestEl = need<HTMLElement>('best');
const levelEl = need<HTMLElement>('level');
const livesEl = need<HTMLElement>('lives');

let mode: Mode = 'both';
let running = false;
let lives = LIVES;
let score = 0;
let combo = 0;
let correct = 0;
let best = loadBest();
let falling: Falling[] = [];
let selected: Falling | null = null;
let spawnIn = 0;
let lastTime = 0;

function loadBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(): void {
  try {
    localStorage.setItem(BEST_KEY, String(best));
  } catch {
    // Private mode can refuse storage. The record then lasts only for this page.
  }
}

function level(): number {
  return levelFor(correct);
}

function both(p: Pos): string {
  return `${POS_LABEL[p].en} · ${POS_LABEL[p].pl}`;
}

function updateHud(): void {
  scoreEl.textContent = String(score);
  bestEl.textContent = String(best);
  levelEl.textContent = String(level());
  livesEl.textContent = '♥'.repeat(lives) + '♡'.repeat(Math.max(0, LIVES - lives));
}

function setFeedback(text: string, kind: 'good' | 'bad' | 'info' = 'info'): void {
  feedbackEl.textContent = text;
  feedbackEl.className = `feedback ${kind}`;
}

function setStatus(): void {
  if (selected === null) {
    statusEl.textContent = 'Tap a falling word or sentence. · Kliknij spadające słowo albo zdanie.';
    return;
  }
  const target = targetOf(selected.item);
  statusEl.textContent = `Which part of speech is "${target}"? · Jaka to część mowy?`;
}

function renderModes(): void {
  modesEl.replaceChildren();
  (Object.keys(MODES) as Mode[]).forEach((key) => {
    const b = document.createElement('button');
    b.textContent = MODE_LABEL[key];
    b.setAttribute('aria-pressed', String(key === mode));
    b.addEventListener('click', () => {
      mode = key;
      renderModes();
    });
    modesEl.append(b);
  });
}

function renderAnswers(): void {
  answersEl.replaceChildren();
  answersFor(MODES[mode], level()).forEach((p, i) => {
    const b = document.createElement('button');
    b.className = 'answer';
    b.dataset.pos = p;
    const key = document.createElement('kbd');
    key.textContent = String(i + 1);
    const en = document.createElement('b');
    en.textContent = POS_LABEL[p].en;
    const pl = document.createElement('small');
    pl.textContent = POS_LABEL[p].pl;
    b.append(key, en, pl);
    b.addEventListener('click', () => answer(p));
    answersEl.append(b);
  });
}

function pick<T>(list: readonly T[]): T {
  const v = list[Math.floor(Math.random() * list.length)];
  if (v === undefined) throw new Error('Empty list');
  return v;
}

// Shows the item on the field. A sentence keeps its brackets out of the text and marks the target instead.
function renderItem(el: HTMLDivElement, item: Item): void {
  const m = /^(.*)\[([^\]]+)\](.*)$/.exec(item.text);
  if (m === null) {
    el.textContent = item.text;
    return;
  }
  const [, before = '', target = '', after = ''] = m;
  el.append(before);
  const mark = document.createElement('mark');
  mark.textContent = target;
  el.append(mark, after);
}

function spawn(): void {
  const open = poolFor(MODES[mode]).filter((i) => canFall(i, level()));
  if (open.length === 0) return;
  const item = pick(open);
  const el = document.createElement('div');
  el.className = item.text.includes('[') ? 'falling sentence' : 'falling';
  renderItem(el, item);
  field.append(el);

  const width = field.clientWidth;
  const w = el.offsetWidth;
  const startY = -40;
  // Try a few spots, preferring one that does not sit right on top of a falling item.
  let x = 0;
  for (let tries = 0; tries < 6; tries++) {
    x = 12 + Math.random() * Math.max(0, width - w - 24);
    const clash = falling.some((f) => Math.abs(f.y - startY) < 70 && Math.abs(f.x - x) < w + 12);
    if (!clash) break;
  }
  el.style.left = `${x}px`;
  el.style.transform = `translate3d(0, ${startY}px, 0)`;
  falling.push({ item, el, x, y: startY });
}

function removeFalling(f: Falling): void {
  f.el.remove();
  falling = falling.filter((x) => x !== f);
  if (selected === f) selected = null;
}

function select(f: Falling): void {
  if (selected === f) return;
  selected?.el.classList.remove('selected');
  selected = f;
  f.el.classList.add('selected');
  setStatus();
}

// The lowest falling item, the one closest to the ground.
function lowest(): Falling | null {
  let low: Falling | null = null;
  for (const f of falling) if (low === null || f.y > low.y) low = f;
  return low;
}

// Friendlier English voices first, if the system has one of them. The default voice is used otherwise.
const EN_VOICES = ['Samantha', 'Karen', 'Google US English', 'Microsoft Zira'];

// The browser loads its voices a moment after the page starts, and until then the list is empty.
// So the list is read at the start and again when it arrives, not on the first word.
let voices: SpeechSynthesisVoice[] = [];

function loadVoices(): void {
  if (!('speechSynthesis' in window)) return;
  voices = speechSynthesis.getVoices();
}

if ('speechSynthesis' in window) {
  loadVoices();
  speechSynthesis.addEventListener('voiceschanged', loadVoices);
}

function voiceFor(lang: string): SpeechSynthesisVoice | undefined {
  const same = voices.filter((v) => v.lang.startsWith(lang));
  if (lang === 'en') {
    for (const name of EN_VOICES) {
      const v = same.find((x) => x.name.includes(name));
      if (v !== undefined) return v;
    }
  }
  return same[0];
}

function say(item: Item): void {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(item.text.replace(/[[\]]/g, ''));
  u.lang = item.lang === 'pl' ? 'pl-PL' : 'en-US';
  u.voice = voiceFor(item.lang) ?? null;
  // A calmer, slightly higher and slower voice than the system default.
  u.pitch = 1.1;
  u.rate = 0.9;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

function answer(p: Pos): void {
  if (!running) return;
  if (selected === null) {
    setFeedback('Tap a falling word first. · Najpierw kliknij spadające słowo.', 'info');
    return;
  }
  const f = selected;
  const before = level();
  const openBefore = unlockedPos(before);
  const target = targetOf(f.item);

  if (isCorrect(f.item, p)) {
    const points = pointsFor(combo);
    score += points;
    combo++;
    correct++;
    say(f.item);
    setFeedback(`+${points} ✓ "${target}" = ${both(p)}`, 'good');
    if (level() > before) {
      const fresh = unlockedPos(level()).filter((x) => !openBefore.includes(x));
      const names = fresh.map((x) => both(x)).join(', ');
      setFeedback(
        `Level ${level()}!${fresh.length ? ` New: ${names}. · Nowe: ${fresh.map((x) => POS_LABEL[x].pl).join(', ')}.` : ''}`,
        'good',
      );
      renderAnswers();
    }
  } else {
    combo = 0;
    lives--;
    setFeedback(`✗ "${target}" is ${both(f.item.pos)}, not ${both(p)}. · To jest ${POS_LABEL[f.item.pos].pl}, nie ${POS_LABEL[p].pl}.`, 'bad');
  }
  removeFalling(f);
  updateHud();
  setStatus();
  if (lives <= 0) endGame();
}

function missed(f: Falling): void {
  lives--;
  combo = 0;
  const target = targetOf(f.item);
  setFeedback(`Missed "${target}": it was ${both(f.item.pos)}. · Przegapione: ${POS_LABEL[f.item.pos].pl}.`, 'bad');
  removeFalling(f);
  updateHud();
  setStatus();
  if (lives <= 0) endGame();
}

function step(dt: number): void {
  spawnIn -= dt;
  if (spawnIn <= 0) {
    spawn();
    spawnIn = spawnEvery(level());
  }
  const speed = speedFor(level());
  const floor = field.clientHeight - GROUND;
  for (const f of [...falling]) {
    f.y += speed * dt;
    f.el.style.transform = `translate3d(0, ${f.y}px, 0)`;
    if (f.y + f.el.offsetHeight >= floor) {
      missed(f);
      if (!running) return;
    }
  }
  // Nothing is picked: the lowest word is picked for the player.
  if (selected === null) {
    const low = lowest();
    if (low !== null) select(low);
  }
}

function frame(now: number): void {
  const dt = lastTime === 0 ? 0 : Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (running) step(dt);
  requestAnimationFrame(frame);
}

function startGame(): void {
  falling.forEach((f) => f.el.remove());
  falling = [];
  selected = null;
  lives = LIVES;
  score = 0;
  combo = 0;
  correct = 0;
  spawnIn = 0.6;
  running = true;
  startEl.hidden = true;
  overEl.hidden = true;
  renderAnswers();
  updateHud();
  setStatus();
  setFeedback('Good luck! · Powodzenia!', 'info');
}

function endGame(): void {
  running = false;
  const newBest = score > best;
  if (newBest) {
    best = score;
    saveBest();
  }
  updateHud();
  finalEl.textContent = `Score ${score}${newBest ? ' · new record! · nowy rekord!' : ''}`;
  overEl.hidden = false;
}

field.addEventListener('click', (event) => {
  if (!running) return;
  const target = event.target instanceof Element ? event.target.closest<HTMLDivElement>('.falling') : null;
  if (target === null) return;
  const f = falling.find((x) => x.el === target);
  if (f !== undefined) {
    select(f);
    setFeedback('', 'info');
  }
});

window.addEventListener('keydown', (event) => {
  if (!running) return;
  const n = Number(event.key);
  if (Number.isInteger(n) && n >= 1) {
    const p = answersFor(MODES[mode], level())[n - 1];
    if (p !== undefined) answer(p);
  }
});

need<HTMLButtonElement>('play').addEventListener('click', startGame);
need<HTMLButtonElement>('again').addEventListener('click', startGame);

renderModes();
renderAnswers();
updateHud();
setStatus();
requestAnimationFrame(frame);
