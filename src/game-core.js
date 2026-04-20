const STEP_MS = 50;
const FIELD_WIDTH = 960;
const FIELD_HEIGHT = 600;
const MAX_CELL_MASS = 120;
const PLAYER_SEND_RATIO = 0.45;

function lcg(seed) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function baseCells() {
  return [
    { id: "P1", x: 180, y: 300, owner: "player", mass: 56, growth: 0.95 },
    { id: "N1", x: 355, y: 175, owner: "neutral", mass: 42, growth: 0.45 },
    { id: "N2", x: 355, y: 425, owner: "neutral", mass: 38, growth: 0.45 },
    { id: "N3", x: 520, y: 300, owner: "neutral", mass: 50, growth: 0.55 },
    { id: "E1", x: 760, y: 205, owner: "enemy", mass: 62, growth: 0.9 },
    { id: "E2", x: 760, y: 395, owner: "enemy", mass: 58, growth: 0.85 }
  ];
}

export function createGame() {
  return {
    tick: 0,
    phase: "running",
    paused: false,
    score: 0,
    selectedCellId: null,
    units: [],
    shotCounter: 0,
    playerUpgrades: {
      level: 0,
      speedBoost: 0,
      growthBoost: 0
    },
    nextUpgradeScore: 150,
    aiCooldownMs: 0,
    random: lcg(0x50484147),
    cells: baseCells()
  };
}

export function resetGame(state) {
  const reset = createGame();
  Object.assign(state, reset);
}

function dist(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

function ownerCounts(state) {
  const counts = { player: 0, enemy: 0, neutral: 0 };
  for (const c of state.cells) counts[c.owner] += 1;
  return counts;
}

function updateWinLose(state) {
  const counts = ownerCounts(state);
  if (counts.enemy === 0 && counts.player > 0) {
    state.phase = "won";
    state.paused = true;
  } else if (counts.player === 0) {
    state.phase = "lost";
    state.paused = true;
  }
}

function maybeUpgrade(state) {
  while (state.score >= state.nextUpgradeScore) {
    state.playerUpgrades.level += 1;
    if (state.playerUpgrades.level % 2 === 1) {
      state.playerUpgrades.speedBoost += 22;
    } else {
      state.playerUpgrades.growthBoost += 0.08;
    }
    state.nextUpgradeScore += 150;
  }
}

function growthFor(cell, state) {
  if (cell.owner === "player") {
    return cell.growth + state.playerUpgrades.growthBoost;
  }
  return cell.growth;
}

function sendUnits(state, fromId, toId, owner) {
  if (fromId === toId) return false;
  const from = state.cells.find((c) => c.id === fromId && c.owner === owner);
  const to = state.cells.find((c) => c.id === toId);
  if (!from || !to) return false;

  const transferable = Math.floor(from.mass * PLAYER_SEND_RATIO);
  if (transferable < 6) return false;
  from.mass -= transferable;

  const speedBase = owner === "player" ? 155 + state.playerUpgrades.speedBoost : 160;
  const distance = dist(from, to);
  const travelMs = Math.max(220, Math.round((distance / speedBase) * 1000));

  state.units.push({
    owner,
    fromId,
    toId,
    amount: transferable,
    elapsedMs: 0,
    travelMs
  });
  if (owner === "player") {
    state.shotCounter += 1;
  }
  return true;
}

function aiStep(state, dt) {
  state.aiCooldownMs -= dt;
  if (state.aiCooldownMs > 0) return;
  state.aiCooldownMs = 1800;

  const enemyCells = state.cells.filter((c) => c.owner === "enemy" && c.mass >= 35);
  if (enemyCells.length === 0) return;
  enemyCells.sort((a, b) => b.mass - a.mass);
  const from = enemyCells[0];

  const targets = state.cells
    .filter((c) => c.id !== from.id)
    .sort((a, b) => a.mass - b.mass || a.id.localeCompare(b.id));
  if (targets.length === 0) return;

  const spread = Math.floor(state.random() * Math.min(3, targets.length));
  const target = targets[spread];
  sendUnits(state, from.id, target.id, "enemy");
}

function stepUnits(state, dt) {
  for (const unit of state.units) {
    unit.elapsedMs += dt;
  }

  const arrived = state.units.filter((u) => u.elapsedMs >= u.travelMs);
  state.units = state.units.filter((u) => u.elapsedMs < u.travelMs);

  for (const unit of arrived) {
    const target = state.cells.find((c) => c.id === unit.toId);
    if (!target) continue;

    if (target.owner === unit.owner) {
      target.mass = Math.min(MAX_CELL_MASS, target.mass + unit.amount);
      continue;
    }

    target.mass -= unit.amount;
    if (unit.owner === "player") {
      state.score += Math.min(unit.amount, Math.max(0, unit.amount + target.mass));
    }

    if (target.mass <= 0) {
      target.owner = unit.owner;
      target.mass = Math.min(MAX_CELL_MASS, Math.max(8, 10 + Math.abs(target.mass)));
      if (unit.owner === "player") {
        state.score += 40;
      }
    }
  }
}

function stepGame(state, dt) {
  for (const cell of state.cells) {
    if (cell.owner === "neutral") continue;
    const g = growthFor(cell, state);
    cell.mass = Math.min(MAX_CELL_MASS, cell.mass + g * (dt / 1000));
  }

  stepUnits(state, dt);
  aiStep(state, dt);
  maybeUpgrade(state);
  updateWinLose(state);
}

export function advanceTime(state, ms) {
  const total = Math.max(0, Math.floor(ms));
  if (state.paused || total === 0) return;
  let remaining = total;
  while (remaining > 0 && !state.paused) {
    const dt = Math.min(STEP_MS, remaining);
    stepGame(state, dt);
    state.tick += dt;
    remaining -= dt;
  }
}

export function togglePause(state) {
  if (state.phase === "won" || state.phase === "lost") return state.paused;
  state.paused = !state.paused;
  return state.paused;
}

export function sendFromSelection(state, targetCellId) {
  if (state.selectedCellId == null) return false;
  return sendUnits(state, state.selectedCellId, targetCellId, "player");
}

export function setSelectedCell(state, cellId) {
  const found = state.cells.find((c) => c.id === cellId && c.owner === "player");
  state.selectedCellId = found ? cellId : null;
  return state.selectedCellId;
}

export function pickCellAt(state, x, y) {
  for (const c of state.cells) {
    if (dist(c, { x, y }) <= 34) return c.id;
  }
  return null;
}

export function handlePointer(state, x, y) {
  if (state.phase === "won" || state.phase === "lost") return "game_over";
  const id = pickCellAt(state, x, y);
  if (!id) return "empty";
  const cell = state.cells.find((c) => c.id === id);
  if (cell.owner === "player") {
    setSelectedCell(state, id);
    return "selected";
  }
  const sent = sendFromSelection(state, id);
  return sent ? "sent" : "blocked";
}

export function renderGameToText(state) {
  const counts = ownerCounts(state);
  return [
    `phase=${state.phase}`,
    `paused=${state.paused}`,
    `tick=${state.tick}`,
    `score=${Math.floor(state.score)}`,
    `upgradeLevel=${state.playerUpgrades.level}`,
    `nextUpgradeScore=${state.nextUpgradeScore}`,
    `shotsTaken=${state.shotCounter}`,
    `unitsInFlight=${state.units.length}`,
    `cells_player=${counts.player}`,
    `cells_enemy=${counts.enemy}`,
    `cells_neutral=${counts.neutral}`
  ].join("\n");
}

export function getViewModel(state) {
  return {
    width: FIELD_WIDTH,
    height: FIELD_HEIGHT,
    phase: state.phase,
    paused: state.paused,
    score: Math.floor(state.score),
    selectedCellId: state.selectedCellId,
    upgradeLevel: state.playerUpgrades.level,
    nextUpgradeScore: state.nextUpgradeScore,
    cells: state.cells.map((c) => ({ ...c, mass: Number(c.mass.toFixed(1)) })),
    units: state.units.map((u) => ({ ...u }))
  };
}
