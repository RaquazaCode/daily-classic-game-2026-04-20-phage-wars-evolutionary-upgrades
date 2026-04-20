# Design Notes

## Core Loop
- Maintain deterministic fixed-step colony simulation.
- Player sends biomass from owned colonies to neutral/enemy targets.
- Enemy AI periodically dispatches from strongest colony.

## Twist: Evolutionary Upgrades
- Every 150 score, player gains one upgrade level.
- Odd levels boost launch speed.
- Even levels boost colony growth.

## Win/Lose
- Win by converting all enemy colonies.
- Lose when player owns zero colonies.
