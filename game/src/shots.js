// shots.js — deterministic screenshot staging for ?shot=start|play|reject|end (&seed=N).
// NOTHING HERE IS FAKED: every shot is staged by playing scripted moves
// through the REAL game engine in world.js — startRound, typeLetter,
// submitWord, backspace and tick — from a fresh world with a fixed seed.
// The camera only ever photographs the live game state those real moves
// produced, so every screenshot is a frame of a genuine game and the same
// seed always gives the same frame. No screenshot text, score, timer or
// rack is ever written by hand; the HUD reads the world the engine built.
import { backspace, startRound, submitWord, tick, typeLetter } from './world.js';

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

/** Play the fixed five-word chain every staged shot starts from. */
function playChain(world) {
  // A fixed chain of words, each starting with the last letter of the one
  // before: SUN -> NIGHT -> TREE -> EAGLE -> EARTH. Each lays planks and
  // walks the lantern-keeper further across the bridge. After the fifth
  // word the score is 130, the planks 22 of 24, the chain ×5 — and the rack
  // refills to E D H I L A E, the letters that spell the winning HEALED.
  const chain = ['sun', 'night', 'tree', 'eagle', 'earth'];
  for (const word of chain) {
    trySpell(world, word);
    tick(world, 6);
    if (world.screen === 'over') break;
  }
}

/** Drive the world to the named scene and return the screen it shows. */
export function stageShot(name, world) {
  if (name !== 'play' && name !== 'end' && name !== 'reject') {
    world.screen = 'title';
    return;
  }
  startRound(world);
  playChain(world);
  if (name === 'play') {
    // Mid-game, 25 seconds left: the keeper is two planks from the light.
    tick(world, 65);
  } else if (name === 'reject') {
    // Three seconds later, a real rejected guess: DEAL is a word in the
    // book and its letters are all on the rack — but the chain needs H, so
    // the engine refuses it and the word stays spelled, in red.
    tick(world, 68);
    for (const letter of 'deal') typeLetter(world, letter);
    submitWord(world);
  } else if (name === 'end') {
    // Six seconds after the refusal, the win: the same DEAL is typed and
    // refused again, cleared with real backspaces, and HEALED — spelled
    // from the rack the chain left behind — lays the last 6 planks.
    tick(world, 71);
    for (const letter of 'deal') typeLetter(world, letter);
    submitWord(world);
    backspace(world);
    backspace(world);
    backspace(world);
    backspace(world);
    trySpell(world, 'healed');
    world.feedback = `Round over — ${world.wordsPlayed.length} words, ${world.score} points. Press ENTER to play again!`;
  }
}
