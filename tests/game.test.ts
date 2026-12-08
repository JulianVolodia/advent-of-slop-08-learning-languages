// Checks on the rules: speed, spacing, levels, points and the answer buttons.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  answersFor,
  canFall,
  CORRECT_PER_LEVEL,
  isCorrect,
  levelFor,
  pointsFor,
  spawnEvery,
  speedFor,
  unlockedPos,
} from '../src/game.ts';
import { ITEMS, POS } from '../src/words.ts';

describe('game rules', () => {
  it('speeds up with each level', () => {
    assert.ok(speedFor(2) > speedFor(1));
    assert.ok(speedFor(10) > speedFor(5));
    assert.equal(speedFor(0), speedFor(1), 'levels below 1 count as 1');
  });

  it('spawns more often with each level, never faster than 1.4 s', () => {
    assert.ok(spawnEvery(2) < spawnEvery(1));
    assert.equal(spawnEvery(100), 1.4);
    for (let l = 1; l <= 40; l++) assert.ok(spawnEvery(l) >= 1.4);
  });

  it('moves up a level every few right answers', () => {
    assert.equal(levelFor(0), 1);
    assert.equal(levelFor(CORRECT_PER_LEVEL - 1), 1);
    assert.equal(levelFor(CORRECT_PER_LEVEL), 2);
    assert.equal(levelFor(CORRECT_PER_LEVEL * 3), 4);
  });

  it('rewards a combo, up to a cap', () => {
    assert.equal(pointsFor(0), 10);
    assert.ok(pointsFor(3) > pointsFor(0));
    assert.equal(pointsFor(10), pointsFor(50), 'the combo bonus stops at ten steps');
    assert.equal(pointsFor(-1), pointsFor(0));
  });

  it('judges an answer by its tag only', () => {
    const noun = { text: 'cat', lang: 'en' as const, pos: 'noun' as const };
    assert.ok(isCorrect(noun, 'noun'));
    assert.ok(!isCorrect(noun, 'verb'));
  });

  it('shows Polish answers without articles and English without particles', () => {
    const top = 4;
    const pl = answersFor(['pl'], top);
    const en = answersFor(['en'], top);
    assert.ok(!pl.includes('article'));
    assert.ok(pl.includes('particle'));
    assert.ok(en.includes('article'));
    assert.ok(!en.includes('particle'));
  });

  it('shows every answer once when both languages are chosen and all are open', () => {
    const both = answersFor(['en', 'pl'], 4);
    assert.equal(both.length, POS.length);
    assert.equal(new Set(both).size, both.length);
  });

  it('opens only nouns and verbs at level 1', () => {
    assert.deepEqual(unlockedPos(1), ['noun', 'verb']);
    assert.deepEqual(answersFor(['en', 'pl'], 1), ['noun', 'verb']);
  });

  it('opens more parts of speech as the level rises, never closing one', () => {
    let prev: string[] = [];
    for (let l = 1; l <= 6; l++) {
      const now = unlockedPos(l);
      for (const p of prev) assert.ok(now.includes(p as (typeof POS)[number]), `${p} closed at level ${l}`);
      prev = now;
    }
    assert.equal(unlockedPos(6).length, POS.length);
  });

  it('lets only open parts of speech fall at each level', () => {
    const level1 = ITEMS.filter((i) => canFall(i, 1));
    assert.ok(level1.length > 0);
    assert.ok(level1.every((i) => i.pos === 'noun' || i.pos === 'verb'));
    assert.ok(level1.some((i) => i.lang === 'en'));
    assert.ok(level1.some((i) => i.lang === 'pl'));
    assert.ok(ITEMS.some((i) => canFall(i, 4) && i.pos === 'particle'));
  });
});
