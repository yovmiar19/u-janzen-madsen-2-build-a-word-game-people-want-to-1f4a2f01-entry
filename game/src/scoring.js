// scoring.js — how a word turns into points and planks on the bridge.
// Longer words pay quadratically (a 6-letter word beats two 3-letter ones),
// a long chain pays a bonus per link, and every letter lays one plank.
export const BRIDGE_TARGET = 24;
export const ROUND_SECONDS = 120;
export const REDRAW_COST = 5;

/** Points for one accepted word: length squared, plus 3 per chain link. */
export function pointsForWord(word, chainLength) {
  const base = word.length * word.length;
  const chainBonus = chainLength > 1 ? (chainLength - 1) * 3 : 0;
  return base + chainBonus;
}

/** Planks laid by one word: one plank per letter. */
export function planksForWord(word) {
  return word.length;
}

/** True when the bridge is finished and the lighthouse is reached. */
export function bridgeDone(planks) {
  return planks >= BRIDGE_TARGET;
}

/** A short praise line that matches how good the word was. */
export function praiseForWord(word) {
  if (word.length >= 7) return 'MAGNIFICENT!';
  if (word.length >= 6) return 'BRILLIANT!';
  if (word.length >= 5) return 'GREAT WORD!';
  if (word.length >= 4) return 'NICE ONE!';
  return 'GOOD!';
}
