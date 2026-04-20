import { createGame, setSelectedCell, sendFromSelection, advanceTime, renderGameToText } from '../src/game-core.js';

const state = createGame();
setSelectedCell(state, 'P1');
sendFromSelection(state, 'N1');
advanceTime(state, 3000);

const text = renderGameToText(state);
if (!text.includes('score=')) {
  throw new Error('self-check failed: score line missing');
}
if (!text.includes('shotsTaken=1')) {
  throw new Error('self-check failed: expected one shot');
}
if (!text.includes('upgradeLevel=')) {
  throw new Error('self-check failed: upgrade line missing');
}

console.log('self-check complete');
