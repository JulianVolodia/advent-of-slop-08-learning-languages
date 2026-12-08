// The rules of the game, without the page: speed, spacing, levels, points and answers.
import { POS, POS_BY_LANG, type Item, type Lang, type Pos } from './words.ts';

export const LIVES = 3;
export const CORRECT_PER_LEVEL = 8;

// Level 1 starts at 34 pixels a second and each level adds 8.
export function speedFor(level: number): number {
  return 34 + (Math.max(1, level) - 1) * 8;
}

// Seconds between two falling items. It shortens with the level, but never below 1.4 s.
export function spawnEvery(level: number): number {
  return Math.max(1.4, 3 - (Math.max(1, level) - 1) * 0.15);
}

// Every CORRECT_PER_LEVEL right answers moves the player up one level.
export function levelFor(correct: number): number {
  return 1 + Math.floor(correct / CORRECT_PER_LEVEL);
}

// 10 points for a right answer, plus 2 for each step of the combo, up to ten steps.
export function pointsFor(combo: number): number {
  return 10 + 2 * Math.min(Math.max(0, combo), 10);
}

export function isCorrect(item: Item, pos: Pos): boolean {
  return item.pos === pos;
}

// When each part of speech opens up. Level 1 is only nouns and verbs.
export const UNLOCKS: readonly { from: number; pos: readonly Pos[] }[] = [
  { from: 1, pos: ['noun', 'verb'] },
  { from: 2, pos: ['adjective', 'adverb'] },
  { from: 3, pos: ['pronoun', 'preposition', 'conjunction'] },
  { from: 4, pos: ['interjection', 'article', 'numeral', 'particle'] },
];

// The parts of speech that are in play at this level, in the fixed order of POS.
export function unlockedPos(level: number): Pos[] {
  const open = new Set<Pos>();
  for (const u of UNLOCKS) if (u.from <= level) for (const p of u.pos) open.add(p);
  return POS.filter((p) => open.has(p));
}

// Whether an item may fall at this level.
export function canFall(item: Item, level: number): boolean {
  return unlockedPos(level).includes(item.pos);
}

// The answer buttons for the chosen languages and level, in the fixed order of POS.
export function answersFor(langs: readonly Lang[], level: number): Pos[] {
  const open = unlockedPos(level);
  return open.filter((p) => langs.some((l) => POS_BY_LANG[l].includes(p)));
}
