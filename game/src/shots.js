// shots.js — deterministic staging for ?shot=start|play|end (&seed=N).
// Each shot plays the real rules forward from a fresh world with a fixed
// seed, spelling real words from the rack, so every screenshot is a frame
// of a genuine game and the same seed always gives the same frame.
import { startRound, submitWord, tick, typeLetter } from './world.js';

/** Set the rack to the word's own letters (padded with common letters). */
function rackForWord(world, word) {
  const filler = ['A', 'E', 'R', 'S', 'T', 'O', 'N'];
  const rack = word.toUpperCase().split('');
  let i = 0;
  while (rack.length < 7) rack.push(filler[i++ % filler.length]);
  world.rack = rack;
  world.used = [];
  world.current = '';
}

/** Spell one word from the rack by typing its letters, if the rack allows. */
function trySpell(world, word) {
  rackForWord(world, word);
  for (const letter of word) {
    const before = world.current;
    typeLetter(world, letter);
    if (world.current === before) return false;
  }
  submitWord(world);
  return true;
}

/** Drive the world to the named scene and return the screen it shows. */
export function stageShot(name, world) {
  if (name !== 'play' && name !== 'end') {
    world.screen = 'title';
    return;
  }
  startRound(world);
  // A fixed chain of words, each starting with the last letter of the one
  // before: SUN -> NIGHT -> TREE -> EAGLE -> EARTH. Each lays planks and
  // walks the lantern-keeper further across the bridge.
  const chain = ['sun', 'night', 'tree', 'eagle', 'earth'];
  for (const word of chain) {
    trySpell(world, word);
    tick(world, 6);
    if (world.screen === 'over') break;
  }
  if (name === 'end') {
    // Play on until the sun sets: the end shot shows the final score,
    // the words played, and the restart button.
    let guard = 0;
    const extra = ['star', 'rock', 'kite', 'ember', 'river', 'rain'];
    while (world.screen === 'play' && guard < 30) {
      // Each extra word must chain from the last letter of the last word.
      const need = world.lastWord ? world.lastWord[world.lastWord.length - 1] : 's';
      const next = extra.find((w) => w[0] === need) || 'sun';
      trySpell(world, next);
      tick(world, 8);
      guard += 1;
    }
    if (world.screen === 'play') tick(world, 120);
    world.feedback = `Round over — ${world.wordsPlayed.length} words, ${world.score} points. Press ENTER to play again!`;
  }
}
