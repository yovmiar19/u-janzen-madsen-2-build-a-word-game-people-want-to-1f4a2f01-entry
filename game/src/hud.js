// hud.js — everything the player reads: the score bar, the word being spelled,
// the feedback after every guess, the words already played, and the
// how-to-play panel with the rules, controls and the chain-word twist.
import { BRIDGE_TARGET, ROUND_SECONDS } from './scoring.js';
import { needLetter } from './world.js';

function $(id) {
  return document.getElementById(id);
}

/** Build the rack strip, the words list and the timer bar from the state. */
export function updateHud(world) {
  $('hud-score').textContent = String(world.score);
  $('hud-best').textContent = String(world.best);
  const minutes = Math.floor(world.timeLeft / 60);
  const seconds = Math.floor(world.timeLeft % 60);
  $('hud-time').textContent = `${minutes}:${String(seconds).padStart(2, '0')}`;
  $('hud-time').classList.toggle('low', world.timeLeft <= 20 && world.screen === 'play');
  $('hud-planks').textContent = `${world.planks} / ${BRIDGE_TARGET}`;
  $('hud-chain').textContent = world.chain > 0 ? `CHAIN ×${world.chain}` : 'CHAIN ×0';
  $('hud-progress').style.width = `${Math.min(100, (world.planks / BRIDGE_TARGET) * 100)}%`;
  $('hud-sun').style.width = `${(world.timeLeft / ROUND_SECONDS) * 100}%`;

  const need = needLetter(world);
  $('hud-need').textContent = world.screen === 'play'
    ? (need ? `Next word must start with “${need.toUpperCase()}”` : 'First word: any word, 3+ letters!')
    : '—';
  $('hud-word').textContent = world.current ? world.current.toUpperCase() : '…';
  $('hud-word').classList.toggle('empty', !world.current);

  const feedback = $('hud-feedback');
  feedback.textContent = world.feedback;
  feedback.className = `feedback ${world.feedbackKind}`;

  const rack = $('hud-rack');
  rack.innerHTML = '';
  world.rack.forEach((letter, i) => {
    const tile = document.createElement('button');
    tile.className = `rack-tile${world.used.includes(i) ? ' used' : ''}`;
    tile.textContent = letter;
    tile.dataset.index = String(i);
    tile.setAttribute('aria-label', `letter ${letter}`);
    rack.appendChild(tile);
  });

  const list = $('hud-words');
  list.innerHTML = '';
  if (world.wordsPlayed.length === 0) {
    const empty = document.createElement('li');
    empty.textContent = 'No words yet — your bridge starts with one word.';
    empty.className = 'empty';
    list.appendChild(empty);
  } else {
    for (const entry of world.wordsPlayed.slice(-6)) {
      const item = document.createElement('li');
      item.textContent = `${entry.word.toUpperCase()}  +${entry.points}  ·  ${entry.planks} planks`;
      list.appendChild(item);
    }
  }
}

/** Show one of the three screens: title (how to play), play, or game over. */
export function showScreen(world) {
  $('screen-title').classList.toggle('hidden', world.screen !== 'title');
  $('screen-over').classList.toggle('hidden', world.screen !== 'over');
  $('hud').classList.toggle('hidden', world.screen !== 'play');
  if (world.screen === 'over') {
    $('over-title').textContent = world.won ? 'YOU REACHED THE LIGHTHOUSE!' : 'THE SUN HAS SET';
    $('over-tagline').textContent = world.won
      ? 'The lighthouse is lit — the bridge is yours.'
      : 'The bridge waits for tomorrow — but look what you built.';
    $('over-score').textContent = String(world.score);
    $('over-words').textContent = String(world.wordsPlayed.length);
    $('over-planks').textContent = `${world.planks} / ${BRIDGE_TARGET}`;
    const overMinutes = Math.floor(world.timeLeft / 60);
    const overSeconds = Math.floor(world.timeLeft % 60);
    $('over-time').textContent = `${overMinutes}:${String(overSeconds).padStart(2, '0')}`;
    const best = $('over-best');
    best.textContent = world.score >= world.best && world.score > 0
      ? `NEW BEST SCORE!`
      : `Best score: ${world.best}`;
    const list = $('over-list');
    list.innerHTML = '';
    if (world.wordsPlayed.length === 0) {
      const empty = document.createElement('li');
      empty.textContent = 'No words played this round.';
      list.appendChild(empty);
    } else {
      for (const entry of world.wordsPlayed) {
        const item = document.createElement('li');
        item.textContent = `${entry.word.toUpperCase()} — +${entry.points} pts, ${entry.planks} planks`;
        list.appendChild(item);
      }
    }
  }
  $('status').textContent = world.feedback;
}
