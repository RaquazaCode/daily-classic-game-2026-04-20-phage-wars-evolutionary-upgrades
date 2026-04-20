# daily-classic-game-2026-04-20-phage-wars-evolutionary-upgrades

<div align="center">
  <h3>Deterministic colony-capture strategy inspired by Phage Wars, with score-driven evolutionary upgrades.</h3>
</div>

<div align="center">
  <p>Media: opening expansion, midline capture, and evolved-upgrade push clips are included under <code>artifacts/playwright/</code>.</p>
</div>

## GIF Captures
- `clip-01-opening-expansion.gif` - first route from home colony to neutral north cell.
- `clip-02-midline-capture.gif` - chained transfer into the center lane.
- `clip-03-evolved-upgrades.gif` - late-stage upgrade-enabled pressure.

## Quick Start
```bash
pnpm install
pnpm dev
```

## How To Play
- Click a player-owned colony to select it.
- Click another colony to send biomass.
- Keep routing pressure while your colonies regenerate.

## Rules
- Sending transfers 45% of source colony mass.
- Neutral and enemy colonies resist incoming swarms with stored mass.
- Enemy AI launches on a deterministic cadence.
- `P` toggles pause, `R` resets, and `Enter` restarts after win/loss.

## Scoring
- Gain points for successful damage and captures.
- Capturing a colony grants a large bonus.
- Every 150 score unlocks an evolutionary upgrade.

## Twist
- **Evolutionary upgrades** alternate between movement-speed and growth boosts.
- Upgrade levels are deterministic and tied only to score milestones.

## Verification
```bash
pnpm test
pnpm build
pnpm capture
```

## Project Layout
- `src/` game runtime and deterministic simulation core.
- `tests/` node test coverage for core rules.
- `scripts/` self-check, build, and Playwright capture scripts.
- `docs/plans/` implementation and action payload planning.
- `artifacts/playwright/` generated run captures.
