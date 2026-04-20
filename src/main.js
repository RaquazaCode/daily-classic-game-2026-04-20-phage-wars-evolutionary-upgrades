import {
  createGame,
  advanceTime,
  getViewModel,
  handlePointer,
  renderGameToText,
  resetGame,
  togglePause
} from './game-core.js';

const state = createGame();
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

let last = performance.now();
let accumulator = 0;
const FIXED_STEP = 50;

function ownerColor(owner) {
  if (owner === 'player') return '#72e4a9';
  if (owner === 'enemy') return '#ff7f7f';
  return '#9fb3d6';
}

function draw() {
  const vm = getViewModel(state);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (const unit of vm.units) {
    const from = vm.cells.find((c) => c.id === unit.fromId);
    const to = vm.cells.find((c) => c.id === unit.toId);
    if (!from || !to) continue;
    const t = Math.min(1, unit.elapsedMs / unit.travelMs);
    const x = from.x + (to.x - from.x) * t;
    const y = from.y + (to.y - from.y) * t;
    ctx.fillStyle = unit.owner === 'player' ? '#7fffd4' : '#ff9c9c';
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const c of vm.cells) {
    const selected = c.id === vm.selectedCellId;
    ctx.strokeStyle = selected ? '#ffe082' : '#132846';
    ctx.lineWidth = selected ? 5 : 3;
    ctx.fillStyle = ownerColor(c.owner);
    ctx.beginPath();
    ctx.arc(c.x, c.y, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#031225';
    ctx.font = 'bold 14px Trebuchet MS';
    ctx.textAlign = 'center';
    ctx.fillText(String(Math.floor(c.mass)), c.x, c.y + 5);
    ctx.font = '11px Trebuchet MS';
    ctx.fillText(c.id, c.x, c.y - 38);
  }

  const phaseLabel = vm.phase === 'running' ? 'RUNNING' : vm.phase.toUpperCase();
  status.textContent = `Score ${vm.score} | Upgrade L${vm.upgradeLevel} | Next ${vm.nextUpgradeScore} | ${phaseLabel}${vm.paused ? ' (paused)' : ''}`;
}

function frame(now) {
  const dt = Math.min(120, now - last);
  last = now;
  accumulator += dt;

  while (accumulator >= FIXED_STEP) {
    advanceTime(state, FIXED_STEP);
    accumulator -= FIXED_STEP;
  }

  draw();
  requestAnimationFrame(frame);
}

canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
  handlePointer(state, x, y);
});

window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyP') {
    togglePause(state);
    return;
  }
  if (event.code === 'KeyR') {
    resetGame(state);
    return;
  }
  if (event.code === 'Enter' && (state.phase === 'won' || state.phase === 'lost')) {
    resetGame(state);
  }
});

window.advanceTime = (ms) => {
  advanceTime(state, ms);
  draw();
};
window.render_game_to_text = () => renderGameToText(state);

requestAnimationFrame(frame);
