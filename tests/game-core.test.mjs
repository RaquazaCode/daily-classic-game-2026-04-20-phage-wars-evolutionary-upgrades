import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame,
  advanceTime,
  handlePointer,
  pickCellAt,
  renderGameToText,
  resetGame,
  setSelectedCell,
  sendFromSelection,
  togglePause
} from '../src/game-core.js';

test('player can send units from selected colony', () => {
  const state = createGame();
  setSelectedCell(state, 'P1');
  const sent = sendFromSelection(state, 'N1');

  assert.equal(sent, true);
  assert.equal(state.units.length, 1);
  assert.equal(state.shotCounter, 1);
});

test('advanceTime moves simulation deterministically', () => {
  const a = createGame();
  const b = createGame();

  advanceTime(a, 5000);
  advanceTime(b, 2500);
  advanceTime(b, 2500);

  assert.equal(renderGameToText(a), renderGameToText(b));
});

test('pause blocks progression', () => {
  const state = createGame();
  togglePause(state);
  const before = state.tick;
  advanceTime(state, 1000);
  assert.equal(state.tick, before);
});

test('pointer selection and command flow works', () => {
  const state = createGame();
  const p1 = state.cells.find((c) => c.id === 'P1');
  const n1 = state.cells.find((c) => c.id === 'N1');
  handlePointer(state, p1.x, p1.y);
  const result = handlePointer(state, n1.x, n1.y);

  assert.equal(result, 'sent');
  assert.equal(state.units.length, 1);
});

test('reset restores baseline', () => {
  const state = createGame();
  setSelectedCell(state, 'P1');
  sendFromSelection(state, 'N1');
  advanceTime(state, 2000);
  resetGame(state);

  assert.equal(state.score, 0);
  assert.equal(state.units.length, 0);
  assert.equal(state.shotCounter, 0);
  assert.equal(state.phase, 'running');
});

test('pickCellAt returns null off-board', () => {
  const state = createGame();
  assert.equal(pickCellAt(state, 10, 10), null);
});
