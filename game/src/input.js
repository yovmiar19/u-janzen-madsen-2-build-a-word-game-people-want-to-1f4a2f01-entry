// input.js — keyboard and mouse: type letters, click the floating 3D tiles
// or the rack strip, ENTER to lay the word's planks, BACKSPACE to take a
// letter back, NEW LETTERS button for fresh letters, SPACE or ENTER to start and restart.
import { typeLetter, backspace, submitWord, redrawRack, startRound, clickTile } from './world.js';

export function createInput(world, scene, onChange) {
  function startIfTitle() {
    if (world.screen === 'title' || world.screen === 'over') {
      startRound(world);
      onChange();
      return true;
    }
    return false;
  }

  function onKey(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (startIfTitle()) return;
      submitWord(world);
      onChange();
      return;
    }
    if (world.screen !== 'play') return;
    if (event.key === 'Backspace') {
      event.preventDefault();
      backspace(world);
      onChange();
      return;
    }
    // Note: no single-letter hotkeys — every letter key must spell, so R
    // types the letter R and fresh letters come only from the button.
    if (/^[a-zA-Z]$/.test(event.key)) {
      typeLetter(world, event.key);
      onChange();
    }
  }

  function onClick(event) {
    const target = event.target;
    if (target.id === 'btn-start' || target.id === 'btn-again') {
      startIfTitle();
      return;
    }
    if (target.id === 'btn-redraw') {
      redrawRack(world);
      onChange();
      return;
    }
    if (target.id === 'btn-submit') {
      submitWord(world);
      onChange();
      return;
    }
    if (target.classList && target.classList.contains('rack-tile')) {
      const index = Number(target.dataset.index);
      if (Number.isInteger(index)) {
        clickTile(world, index);
        onChange();
      }
      return;
    }
    if (world.screen !== 'play') return;
    const tile = scene.pickTile(event);
    if (tile >= 0) {
      clickTile(world, tile);
      onChange();
    }
  }

  window.addEventListener('keydown', onKey);
  window.addEventListener('click', onClick);
  return { onKey, onClick };
}
