# Learning languages

One small web page for [Advent of AI Slop](https://advent-of-slop.quesma.com), day 8 (1 to 24 December 2026).

Words and sentences fall from the top. Tap one, then tap its part of speech before it lands on the grass: noun,
verb, adjective and so on, in English and Polish. A right answer scores points and a combo; a wrong answer or a miss
costs a life. The speed goes up with each level. Choose Polish, English, or both at the start.

When nothing is selected, the lowest word is selected for you. Tap another falling word to pick it instead.
Keys 1 to 9 pick the first nine answers (the tenth and eleventh are tapped).

## Sources

Everything in the game is written for this page: the words, the sentences and their tags. Nothing is taken from
elsewhere. The spoken words use the speech voices built into the browser.

## How it was made

Built with Claude Code, using Claude Haiku 5.5 (`claude-haiku-5-5`), in one session. The word list was written by
hand and checked by a test that compares every tag with the answers allowed for its language. Token use was not
counted during the session, so no figure is given.

## Running it

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm test     # checks the word list and the rules
pnpm build
```
