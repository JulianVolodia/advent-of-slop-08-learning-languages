// Checks on the word list. They catch typos and wrong tags, which would teach the wrong answer.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, POS, POS_BY_LANG, POS_LABEL, targetOf, type Item } from '../src/words.ts';

describe('word list', () => {
  it('has items in both languages', () => {
    assert.ok(ITEMS.some((i) => i.lang === 'en'));
    assert.ok(ITEMS.some((i) => i.lang === 'pl'));
  });

  it('gives every item a part of speech allowed for its language', () => {
    for (const item of ITEMS) {
      assert.ok(
        POS_BY_LANG[item.lang].includes(item.pos),
        `"${item.text}" (${item.lang}) is tagged ${item.pos}, which is not an answer for ${item.lang}`,
      );
    }
  });

  it('uses only known parts of speech', () => {
    for (const item of ITEMS) assert.ok((POS as readonly string[]).includes(item.pos), item.text);
  });

  it('has no empty texts', () => {
    for (const item of ITEMS) {
      assert.ok(item.text.trim().length > 0);
      assert.equal(item.text, item.text.trim(), `"${item.text}" has stray spaces`);
    }
  });

  it('marks a sentence with exactly one bracketed target, and a bare word with none', () => {
    for (const item of ITEMS) {
      const opens = (item.text.match(/\[/g) ?? []).length;
      const closes = (item.text.match(/\]/g) ?? []).length;
      assert.equal(opens, closes, `"${item.text}" has unbalanced brackets`);
      assert.ok(opens <= 1, `"${item.text}" has more than one target`);
      if (opens === 1) assert.ok(targetOf(item).length > 0, `"${item.text}" has an empty target`);
    }
  });

  it('has bare words with one word each', () => {
    for (const item of ITEMS.filter((i) => !i.text.includes('['))) {
      assert.ok(!/\s/.test(item.text), `"${item.text}" is not a single word`);
    }
  });

  it('has no duplicate entries in a language', () => {
    const seen = new Set<string>();
    for (const item of ITEMS) {
      const key = `${item.lang}|${item.text}`;
      assert.ok(!seen.has(key), `duplicate ${key}`);
      seen.add(key);
    }
  });

  it('gives every answer a label in both languages', () => {
    for (const p of POS) {
      assert.ok(POS_LABEL[p].en.length > 0);
      assert.ok(POS_LABEL[p].pl.length > 0);
    }
  });

  it('keeps Polish-only and English-only answers apart', () => {
    assert.ok(POS_BY_LANG.en.includes('article'));
    assert.ok(!POS_BY_LANG.pl.includes('article'));
    assert.ok(POS_BY_LANG.pl.includes('particle'));
    assert.ok(!POS_BY_LANG.en.includes('particle'));
  });

  it('checks the target of a sentence is the highlighted word', () => {
    const item: Item = { text: 'The [quick] fox.', lang: 'en', pos: 'adjective' };
    assert.equal(targetOf(item), 'quick');
    assert.equal(targetOf({ text: 'cat', lang: 'en', pos: 'noun' }), 'cat');
  });
});
