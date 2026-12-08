// The words and sentences that fall in the game, each with its part of speech.
// The tag is the only place the answer lives, so it is kept to parts of speech that school grammars agree on.
// Words that grammars disagree on (my/your, to before a verb, that, like; to, jak, co, że) are left out on purpose.

export type Lang = 'en' | 'pl';

export const POS = [
  'noun',
  'verb',
  'adjective',
  'adverb',
  'pronoun',
  'preposition',
  'conjunction',
  'interjection',
  'article',
  'numeral',
  'particle',
] as const;

export type Pos = (typeof POS)[number];

// Labels for the answer buttons, in English and Polish.
export const POS_LABEL: Record<Pos, { en: string; pl: string }> = {
  noun: { en: 'noun', pl: 'rzeczownik' },
  verb: { en: 'verb', pl: 'czasownik' },
  adjective: { en: 'adjective', pl: 'przymiotnik' },
  adverb: { en: 'adverb', pl: 'przysłówek' },
  pronoun: { en: 'pronoun', pl: 'zaimek' },
  preposition: { en: 'preposition', pl: 'przyimek' },
  conjunction: { en: 'conjunction', pl: 'spójnik' },
  interjection: { en: 'interjection', pl: 'wykrzyknik' },
  article: { en: 'article', pl: 'rodzajnik' },
  numeral: { en: 'numeral', pl: 'liczebnik' },
  particle: { en: 'particle', pl: 'partykuła' },
};

// Which answers belong to which language. English has articles, Polish has particles and no articles.
export const POS_BY_LANG: Record<Lang, readonly Pos[]> = {
  en: ['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'interjection', 'article', 'numeral'],
  pl: ['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'interjection', 'numeral', 'particle'],
};

// One falling item. A bare word is shown as it is. A sentence has its target in square brackets,
// which is the part that is highlighted and must be classified.
export interface Item {
  text: string;
  lang: Lang;
  pos: Pos;
}

export const ITEMS: readonly Item[] = [
  // English words
  { text: 'cat', lang: 'en', pos: 'noun' },
  { text: 'river', lang: 'en', pos: 'noun' },
  { text: 'window', lang: 'en', pos: 'noun' },
  { text: 'music', lang: 'en', pos: 'noun' },
  { text: 'friend', lang: 'en', pos: 'noun' },
  { text: 'run', lang: 'en', pos: 'verb' },
  { text: 'read', lang: 'en', pos: 'verb' },
  { text: 'sing', lang: 'en', pos: 'verb' },
  { text: 'write', lang: 'en', pos: 'verb' },
  { text: 'sleep', lang: 'en', pos: 'verb' },
  { text: 'big', lang: 'en', pos: 'adjective' },
  { text: 'quick', lang: 'en', pos: 'adjective' },
  { text: 'green', lang: 'en', pos: 'adjective' },
  { text: 'happy', lang: 'en', pos: 'adjective' },
  { text: 'clever', lang: 'en', pos: 'adjective' },
  { text: 'quickly', lang: 'en', pos: 'adverb' },
  { text: 'slowly', lang: 'en', pos: 'adverb' },
  { text: 'always', lang: 'en', pos: 'adverb' },
  { text: 'never', lang: 'en', pos: 'adverb' },
  { text: 'he', lang: 'en', pos: 'pronoun' },
  { text: 'they', lang: 'en', pos: 'pronoun' },
  { text: 'we', lang: 'en', pos: 'pronoun' },
  { text: 'it', lang: 'en', pos: 'pronoun' },
  { text: 'under', lang: 'en', pos: 'preposition' },
  { text: 'behind', lang: 'en', pos: 'preposition' },
  { text: 'beside', lang: 'en', pos: 'preposition' },
  { text: 'without', lang: 'en', pos: 'preposition' },
  { text: 'and', lang: 'en', pos: 'conjunction' },
  { text: 'but', lang: 'en', pos: 'conjunction' },
  { text: 'because', lang: 'en', pos: 'conjunction' },
  { text: 'or', lang: 'en', pos: 'conjunction' },
  { text: 'wow', lang: 'en', pos: 'interjection' },
  { text: 'oops', lang: 'en', pos: 'interjection' },
  { text: 'ouch', lang: 'en', pos: 'interjection' },
  { text: 'the', lang: 'en', pos: 'article' },
  { text: 'an', lang: 'en', pos: 'article' },
  { text: 'three', lang: 'en', pos: 'numeral' },
  { text: 'seven', lang: 'en', pos: 'numeral' },
  { text: 'twelve', lang: 'en', pos: 'numeral' },

  // Polish words (infinitives for verbs, nominative for nouns and adjectives)
  { text: 'kot', lang: 'pl', pos: 'noun' },
  { text: 'rzeka', lang: 'pl', pos: 'noun' },
  { text: 'okno', lang: 'pl', pos: 'noun' },
  { text: 'muzyka', lang: 'pl', pos: 'noun' },
  { text: 'przyjaciel', lang: 'pl', pos: 'noun' },
  { text: 'biegać', lang: 'pl', pos: 'verb' },
  { text: 'czytać', lang: 'pl', pos: 'verb' },
  { text: 'śpiewać', lang: 'pl', pos: 'verb' },
  { text: 'pisać', lang: 'pl', pos: 'verb' },
  { text: 'spać', lang: 'pl', pos: 'verb' },
  { text: 'duży', lang: 'pl', pos: 'adjective' },
  { text: 'szybki', lang: 'pl', pos: 'adjective' },
  { text: 'zielony', lang: 'pl', pos: 'adjective' },
  { text: 'szczęśliwy', lang: 'pl', pos: 'adjective' },
  { text: 'mądry', lang: 'pl', pos: 'adjective' },
  { text: 'szybko', lang: 'pl', pos: 'adverb' },
  { text: 'wolno', lang: 'pl', pos: 'adverb' },
  { text: 'zawsze', lang: 'pl', pos: 'adverb' },
  { text: 'tutaj', lang: 'pl', pos: 'adverb' },
  { text: 'bardzo', lang: 'pl', pos: 'adverb' },
  { text: 'ja', lang: 'pl', pos: 'pronoun' },
  { text: 'ty', lang: 'pl', pos: 'pronoun' },
  { text: 'my', lang: 'pl', pos: 'pronoun' },
  { text: 'ona', lang: 'pl', pos: 'pronoun' },
  { text: 'on', lang: 'pl', pos: 'pronoun' },
  { text: 'w', lang: 'pl', pos: 'preposition' },
  { text: 'na', lang: 'pl', pos: 'preposition' },
  { text: 'pod', lang: 'pl', pos: 'preposition' },
  { text: 'obok', lang: 'pl', pos: 'preposition' },
  { text: 'bez', lang: 'pl', pos: 'preposition' },
  { text: 'i', lang: 'pl', pos: 'conjunction' },
  { text: 'ale', lang: 'pl', pos: 'conjunction' },
  { text: 'bo', lang: 'pl', pos: 'conjunction' },
  { text: 'lub', lang: 'pl', pos: 'conjunction' },
  { text: 'ponieważ', lang: 'pl', pos: 'conjunction' },
  { text: 'hej', lang: 'pl', pos: 'interjection' },
  { text: 'ach', lang: 'pl', pos: 'interjection' },
  { text: 'ojej', lang: 'pl', pos: 'interjection' },
  { text: 'brawo', lang: 'pl', pos: 'interjection' },
  { text: 'jeden', lang: 'pl', pos: 'numeral' },
  { text: 'trzy', lang: 'pl', pos: 'numeral' },
  { text: 'dziesięć', lang: 'pl', pos: 'numeral' },
  { text: 'nie', lang: 'pl', pos: 'particle' },
  { text: 'się', lang: 'pl', pos: 'particle' },
  { text: 'czy', lang: 'pl', pos: 'particle' },

  // English sentences, the target in [brackets]
  { text: 'The [quick] fox jumps over the dog.', lang: 'en', pos: 'adjective' },
  { text: 'The fox [jumps] over the dog.', lang: 'en', pos: 'verb' },
  { text: 'She sings [beautifully] every morning.', lang: 'en', pos: 'adverb' },
  { text: '[They] live by the river.', lang: 'en', pos: 'pronoun' },
  { text: 'I wait [because] it rains.', lang: 'en', pos: 'conjunction' },
  { text: '[Wow], the sea is huge!', lang: 'en', pos: 'interjection' },
  { text: 'He lives [under] the bridge.', lang: 'en', pos: 'preposition' },
  { text: '[The] cat is sleeping.', lang: 'en', pos: 'article' },
  { text: 'The [river] flows to the sea.', lang: 'en', pos: 'noun' },

  // Polish sentences, the target in [brackets]
  { text: '[Kot] śpi na kanapie.', lang: 'pl', pos: 'noun' },
  { text: 'Dziecko [czyta] książkę.', lang: 'pl', pos: 'verb' },
  { text: 'Ten dom jest [duży].', lang: 'pl', pos: 'adjective' },
  { text: 'Idę [szybko] do szkoły.', lang: 'pl', pos: 'adverb' },
  { text: '[Ona] lubi muzykę.', lang: 'pl', pos: 'pronoun' },
  { text: 'Kot siedzi [pod] stołem.', lang: 'pl', pos: 'preposition' },
  { text: 'Lubię herbatę, [ale] nie kawę.', lang: 'pl', pos: 'conjunction' },
  { text: '[Hej], jak się masz?', lang: 'pl', pos: 'interjection' },
  { text: 'Kot [nie] śpi.', lang: 'pl', pos: 'particle' },
];

// The target of a sentence, the word between the brackets. A bare word has no brackets: the word is the target.
export function targetOf(item: Item): string {
  const m = /\[([^\]]+)\]/.exec(item.text);
  return m?.[1] ?? item.text;
}

// Which items may fall for the chosen languages.
export function poolFor(langs: readonly Lang[]): Item[] {
  return ITEMS.filter((i) => langs.includes(i.lang));
}
