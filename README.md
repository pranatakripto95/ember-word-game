[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/pranatakripto95/ember-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/pranatakripto95/ember-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Ember Chain 🔥

A word game people want to play — one chain, 90 seconds, and a letter that catches fire.

## The twist

Every word you play must share a letter with the last word. Shared letters catch fire — the first one becomes the **glowing ember letter**. Play a word that reuses the ember letter and you earn a **BURN bonus (+15)**. Every 5th word in your chain lights **Ember Rush: double points for 15 seconds**. A word that does not fit costs you 3 seconds.

It is not a crossword, not Wordle, not an anagram hunt: the whole game is one living chain, and every word you pick changes what the next word has to be. Long words score more, but a short word that reuses the ember letter can be worth more than a long one that does not.

## How to play

1. The board shows a starting word, e.g. **EMBER**.
2. Type a word that shares at least one letter with it — **BRAVE** shares the E — and press **Enter**.
3. Keep chaining: **BRAVE → RAVEN → NEVER → ENERGY…** Each word must share a letter with the one before it, must be in the word list, and must not repeat.
4. Watch the ember letter. Reuse it for +15. Chain 5 words to light Ember Rush.
5. 90 seconds on the clock. Highest score wins the rank: Kindling, Spark Keeper, Word Smith, Flame Weaver, Ember Master.

**Controls:** type letters · **Enter** play · **Backspace** fix · **Esc** clear · **H** hint (−5s) · mouse: Start, Play, Hint and Play Again buttons.

## Run it

No install, no network. Static files under `game/`:

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` through any static server. Screenshots are reproducible: `?shot=start|play|end&seed=1` renders each state deterministically (see `shots.json`).

## Files

- `game/index.html` + `game/style.css` — page and look
- `game/src/words.js` — the word list (1,915 everyday English words, 3–8 letters) and start words
- `game/src/game.js` — rules, scoring, chain state
- `game/src/render.js` — DOM rendering for title / play / game-over
- `game/src/input.js` — keyboard + mouse input
- `game/src/shots.js` — deterministic screenshot scenes
- `game/src/rng.js` — seeded random
- `main.ts` — builds `/output` (game + screenshots + dossier.json) with the vendored make.fun library
- `screenshots/` — real renders of this game's code in a headless browser

Built as an entry for the make.fun bounty **Build a Word Game People Want to Play** (`u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`).

## License

MIT — see [LICENSE](LICENSE).
