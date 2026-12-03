// world.js — the game state: rack, timer, chain, score, and every guess.
// One mode, start to finish: spell chain words from the letter rack to lay
// planks across the valley. Reach the lighthouse (24 planks) before the
// 120-second sun sets, or the round ends with the words you built.
import { checkWord, isKnownWord, requiredStartLetter } from './words.js';
import { BRIDGE_TARGET, ROUND_SECONDS, REDRAW_COST, pointsForWord, planksForWord, bridgeDone } from './scoring.js';

export const RACK_SIZE = 7;
export const LETTER_BAG = 'AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRRSSSSTTTTTTUUUUVVWWXYYZ';

export function createRandom(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Draw one random letter from the bag. */
export function drawLetter(random) {
  return LETTER_BAG[Math.floor(random() * LETTER_BAG.length)];
}

/** A fresh rack of 7 letters, always holding the chain letter when one is needed. */
export function freshRack(random, needLetter) {
  const rack = [];
  for (let i = 0; i < RACK_SIZE; i += 1) rack.push(drawLetter(random));
  if (needLetter) {
    const has = rack.some((letter) => letter.toLowerCase() === needLetter);
    if (!has) rack[Math.floor(random() * RACK_SIZE)] = needLetter.toUpperCase();
  }
  return rack;
}

/** Create the whole game state for a new round. */
export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    seed,
    random,
    screen: 'title',
    score: 0,
    planks: 0,
    timeLeft: ROUND_SECONDS,
    rack: freshRack(random, null),
    used: [], // rack indexes already spent on the current word
    current: '',
    lastWord: '',
    played: new Set(),
    wordsPlayed: [],
    feedback: 'Type a word, or click the floating tiles — then press ENTER.',
    feedbackKind: 'info',
    chain: 0,
    won: false,
    best: 0,
    elapsed: 0,
  };
  return world;
}

/** Start a round: reset everything but keep the best score. */
export function startRound(world) {
  const best = world.best;
  const fresh = createWorld(world.seed + 1);
  Object.assign(world, fresh, { best, screen: 'play' });
  world.feedback = 'First word is free — any word, 3+ letters!';
  world.feedbackKind = 'info';
}

/** The letter the next word must start with (null before the first word). */
export function needLetter(world) {
  return requiredStartLetter(world.lastWord);
}

/** Can the rack still spell a word starting with `letter`? */
export function rackHasLetter(world, letter) {
  return world.rack.some((tile, i) => !world.used.includes(i) && tile.toLowerCase() === letter);
}

/** Add one letter to the word being typed, from the keyboard or a tile click. */
export function typeLetter(world, letter) {
  if (world.screen !== 'play') return;
  const lower = letter.toLowerCase();
  if (!/[a-z]/.test(lower)) return;
  if (world.current.length >= 8) {
    world.feedback = 'That word is long enough — press ENTER!';
    world.feedbackKind = 'warn';
    return;
  }
  // Keyboard letters must exist on an unused rack tile; a tile click passes its index.
  const index = world.rack.findIndex((tile, i) => !world.used.includes(i) && tile.toLowerCase() === lower);
  if (index === -1) {
    world.feedback = `"${lower.toUpperCase()}" is not on your rack — click NEW LETTERS for a fresh rack.`;
    world.feedbackKind = 'warn';
    return;
  }
  world.used.push(index);
  world.current += lower;
  world.feedback = `Spelling: ${world.current.toUpperCase()} …`;
  world.feedbackKind = 'info';
}

/** Click a floating rack tile: it spells its letter (or un-spells it). */
export function clickTile(world, index) {
  if (world.screen !== 'play') return;
  const pos = world.used.indexOf(index);
  if (pos !== -1) {
    // Clicking a used tile takes its letter back off the word.
    world.used.splice(pos, 1);
    world.current = world.current.slice(0, pos) + world.current.slice(pos + 1);
    world.feedback = `Spelling: ${world.current.toUpperCase() || '…'} …`;
    world.feedbackKind = 'info';
    return;
  }
  typeLetter(world, world.rack[index]);
}

/** Take back the last letter typed. */
export function backspace(world) {
  if (world.screen !== 'play' || world.current.length === 0) return;
  const index = world.used.pop();
  world.current = world.current.slice(0, -1);
  world.feedback = world.current ? `Spelling: ${world.current.toUpperCase()} …` : 'Word cleared — start a new one!';
  world.feedbackKind = 'info';
}

/** Swap the whole rack for fresh letters (costs 5 points, keeps the chain letter). */
export function redrawRack(world) {
  if (world.screen !== 'play') return;
  if (world.score < REDRAW_COST) {
    world.feedback = `NEW LETTERS costs ${REDRAW_COST} points — keep spelling!`;
    world.feedbackKind = 'warn';
    return;
  }
  world.score -= REDRAW_COST;
  world.rack = freshRack(world.random, needLetter(world));
  world.used = [];
  world.current = '';
  world.feedback = `Fresh letters! (−${REDRAW_COST} pts) Chain letter kept on the rack.`;
  world.feedbackKind = 'info';
}

/**
 * Submit the word being spelled. On success the bridge grows, the walker
 * steps forward and the rack refills; on failure the feedback says exactly
 * why, so every guess teaches the player.
 */
export function submitWord(world) {
  if (world.screen !== 'play') return;
  const word = world.current.toLowerCase();
  const check = checkWord(word, world.lastWord, world.played);
  if (!check.ok) {
    world.feedback = check.reason;
    world.feedbackKind = 'bad';
    return;
  }
  const chain = world.chain + 1;
  const points = pointsForWord(word, chain);
  const planks = planksForWord(word);
  const base = word.length * word.length;
  const bonus = chain > 1 ? (chain - 1) * 3 : 0;
  const breakdown = bonus > 0
    ? `+${points} = ${base} (${word.length}²) + ${bonus} chain bonus`
    : `+${points} = ${base} (${word.length}²)`;
  world.score += points;
  world.planks += planks;
  world.chain = chain;
  world.lastWord = word;
  world.played.add(word);
  world.wordsPlayed.push({ word, points, planks });
  world.feedback = `${breakdown} — "${word.toUpperCase()}" laid ${planks} planks! Next word must start with "${word[word.length - 1].toUpperCase()}".`;
  world.feedbackKind = 'good';
  // Refill only the tiles that were spent, keeping the chain letter on the rack.
  const need = word[word.length - 1];
  for (const index of world.used) world.rack[index] = drawLetter(world.random);
  world.used = [];
  world.current = '';
  if (!rackHasLetter(world, need)) {
    const free = world.rack.map((_, i) => i);
    world.rack[free[Math.floor(world.random() * free.length)]] = need.toUpperCase();
  }
  if (bridgeDone(world.planks)) {
    world.won = true;
    world.screen = 'over';
    world.best = Math.max(world.best, world.score);
  }
}

/** Advance the clock; when the sun sets the round ends. */
export function tick(world, seconds) {
  if (world.screen !== 'play') return;
  world.elapsed += seconds;
  world.timeLeft = Math.max(0, ROUND_SECONDS - world.elapsed);
  if (world.timeLeft <= 0) {
    world.screen = 'over';
    world.best = Math.max(world.best, world.score);
    world.feedback = world.won ? 'You reached the lighthouse!' : 'The sun has set — the bridge waits for tomorrow.';
    world.feedbackKind = world.won ? 'good' : 'info';
  }
}

/** How far along the bridge the walker stands, 0 to 1. */
export function bridgeProgress(world) {
  return Math.min(1, world.planks / BRIDGE_TARGET);
}

/** Words the player could still play from this rack (hint for the stuck). */
export function hintWord(world) {
  const need = needLetter(world);
  const letters = world.rack.filter((_, i) => !world.used.includes(i)).join('');
  const counts = {};
  for (const letter of letters) counts[letter.toLowerCase()] = (counts[letter.toLowerCase()] || 0) + 1;
  const fits = (word) => {
    const needCounts = {};
    for (const letter of word) {
      needCounts[letter] = (needCounts[letter] || 0) + 1;
      if (needCounts[letter] > (counts[letter] || 0)) return false;
    }
    return true;
  };
  const candidates = [];
  // A small scan of the wordbook for one playable word, chain letter first.
  for (const word of ['sun', 'star', 'sea', 'sky', 'stone', 'song', 'snow', 'seed', 'sand', 'sail']) {
    if (fits(word) && isKnownWord(word) && (!need || word[0] === need) && !world.played.has(word)) candidates.push(word);
  }
  return candidates[0] || null;
}
