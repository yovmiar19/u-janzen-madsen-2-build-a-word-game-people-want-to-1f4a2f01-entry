# Wordlight Bridge

[![Bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yovmiar19/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-entry/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yovmiar19/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-entry/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Bounty page: https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

**Wordlight Bridge** — a chain-word bridge builder in 3D. A little
lantern-keeper must cross a foggy valley to the lighthouse, and the only
way across is words: every letter you spell lays one glowing plank on the
bridge. The twist is the **chain rule** — each new word must start with
the last letter of the word before it (SUN → NIGHT → TREE → EAGLE), so
every word you play chooses the next word's first letter. Longer words
score length² points, long chains pay a bonus, and 24 planks reach the
lighthouse before the sun sets in 2 minutes.

## How to play

- Spell a word from the 7 floating letter tiles: type on your keyboard or click the tiles. Words need 3+ letters and must be real words.
- **ENTER** lays the word's planks. **BACKSPACE** takes a letter back. **NEW LETTERS** button swaps the rack for fresh letters (−5 points).
- The rack refills only the tiles you spent, and always keeps the chain letter on it — so you are never stuck, only challenged.
- Reach 24 planks before the 2-minute sunset to win; the end screen shows your final score, every word you played, and a restart button.

## Run it

Serve `game/` with any static server and open `index.html` in desktop
Chrome — no install, no network:

```sh
node serve.ts   # then open http://localhost:8080
```

Screenshots are staged deterministically with `?shot=start|play|end&seed=1`.

## Source layout

- `game/src/words.js` — the wordbook and the chain-word rules
- `game/src/scoring.js` — points, planks, and the win condition
- `game/src/world.js` — game state: rack, timer, chain, and every guess
- `game/src/scene3d.js` — the low-poly 3D valley, bridge, walker, lighthouse
- `game/src/input.js` — keyboard and mouse input
- `game/src/hud.js` — score bar, feedback, words played, how-to-play panel
- `game/src/shots.js` — deterministic screenshot staging
- `game/src/main.js` — boot and the game loop
- `game/vendor/three.min.js` — vendored Three.js (minified build)

MIT licensed.
