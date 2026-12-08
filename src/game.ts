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

// The answer buttons for the chosen languages, in the fixed order of POS.
export function answersFor(langs: readonly Lang[]): Pos[] {
  return POS.filter((p) => langs.some((l) => POS_BY_LANG[l].includes(p)));
}
