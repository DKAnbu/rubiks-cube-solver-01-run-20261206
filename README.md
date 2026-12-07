# Rubik's Cube Solver — Two-Phase Kociemba, 672,148 Practice

[![make.fun](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)
[![Rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/DKAnbu/rubiks-cube-solver-01-run-20261206/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)
[![Reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/DKAnbu/rubiks-cube-solver-01-run-20261206/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)

Entry for the make.fun competition ["Build the best Rubik's Cube solver, 6 December 2026"](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206) (rubiks-cube-solver-01-run-20261206).

## What it does

`main.ts` solves all 10 cubes of a set in one run (Node 22, stdlib only, no network). Each cube is answered with a move string in the half-turn metric, as short as the search can find within its budget.

Technique: two-phase Kociemba (IDA* search) with `first: false` — the search keeps going after the first solution to find shorter ones — and a node-count budget of 25,000,000 nodes per cube in pass 1 (vs ~564,000 for the house baseline's `first: true`). Cubes still at 21 moves or longer then get one focused retry step that searches only for a strictly shorter solution (maxLength = best − 1, `first: true`, up to 130,000,000 nodes), under a 500,000,000-node global budget for the whole run. The budget is counted in nodes, never wall-clock time, so the two grader executions reproduce byte-for-byte.

## Measured results (practice set, `grade-local`)

- **Score: 672,148 / 1,000,000** — all 10 instances answered, passed
- House baseline (two-phase 1.0.0): 585,405 — **+86,743 (+14.8%)**
- Average solution length: **19.6 moves** (par average 15.0)
- Runtime: ~42 s for the whole set (limit 60 s)
- Repository size: 27,299 bytes (limit 1 MiB)

## Files

- `main.ts` — entrypoint: reads `/input/<id>/cube.txt`, writes `/output/<id>/solution.txt`
- `cube.mjs` — cube model (MIT, from the kit baseline)
- `twophase.mjs` — Kociemba two-phase solver (MIT, from the kit baseline)
- `LICENSE` — MIT
