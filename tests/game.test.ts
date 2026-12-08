// Checks on the rules: speed, spacing, levels, points and the answer buttons.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { answersFor, CORRECT_PER_LEVEL, isCorrect, levelFor, pointsFor, spawnEvery, speedFor } from '../src/game.ts';
import { POS } from '../src/words.ts';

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
    const pl = answersFor(['pl']);
    const en = answersFor(['en']);
    assert.ok(!pl.includes('article'));
    assert.ok(pl.includes('particle'));
    assert.ok(en.includes('article'));
    assert.ok(!en.includes('particle'));
  });

  it('shows every answer once when both languages are chosen', () => {
    const both = answersFor(['en', 'pl']);
    assert.equal(both.length, POS.length);
    assert.equal(new Set(both).size, both.length);
  });
});
