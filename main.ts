// Two-phase Kociemba solver — node-budgeted search for short solutions.
// Budget by NODE COUNT ONLY (deterministic, no wall clock reads), with a GLOBAL
// node budget so total runtime stays bounded on any instance set.
//
// LESSON (7 Dec 2026): grade-local does NOT propagate env vars to the entry
// process — env configs tested via grade-local silently ran as flat 50M.
// So the tuned values below are BAKED IN as defaults; env only overrides
// direct local runs of main.ts.
//
// Design (measured on the run-20261206 practice set, baseline 585,405):
// - Pass 1: 25M nodes/cube, first:false — matches flat-50M lengths on ALL 10
//   practice cubes (20,20,20,20,19,20,21,18,19,20), so flat 50M = 667,388.
// - Retry: ONLY cubes with length >= 21 get ONE retry step (maxLength =
//   best-1, first:true, up to 130M nodes) — on practice that is i007 only,
//   21 -> 20 (discovery point probed: 117.6M nodes). Retrying 20-move cubes
//   at cap 19 was measured to WASTE the budget: i001/i002/i004/i006 have no
//   19-move solution within 200M nodes, and their futile steps starved the
//   cubes that could improve (the 658,343 global-budget run failed this way).
// - GLOBAL budget 500M nodes caps the whole run (~25s/run local, same risk
//   profile as the proven flat-50M entry at 52.5s grade-local total).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Baked-in tuned config.
const B1 = Number(process.env.RUBIKS_B1 ?? 25000000); // pass-1 nodes per cube
const B2 = Number(process.env.RUBIKS_B2 ?? 130000000); // max nodes per retry step
const GLOBAL = Number(process.env.RUBIKS_GLOBAL ?? 500000000); // total nodes per run
const THRESH = Number(process.env.RUBIKS_THRESH ?? 21); // retry only if len >= this
const MAXLEN = Number(process.env.RUBIKS_MAXLEN ?? 22);

initTables();
const ids = readdirSync(I).sort();
let spent = 0;

// Pass 1: solve every cube.
const best = new Map();
for (const id of ids) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (!cube) throw new Error(`${id}/cube.txt: invalid`);
  const r = solve(cube, { maxLength: MAXLEN, nodes: B1, first: false });
  spent += r.nodes;
  best.set(id, r.moves);
}

// One retry step per long cube, longest first; strictly shorter only.
const order = [...ids].sort((a, b) => {
  const la = best.get(a)?.length ?? 99;
  const lb = best.get(b)?.length ?? 99;
  return lb - la || (a < b ? -1 : 1);
});
for (const id of order) {
  const cur = best.get(id);
  if (!cur || cur.length < THRESH || spent >= GLOBAL) continue;
  const step = Math.min(B2, GLOBAL - spent);
  if (step < 10000000) break;
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  const r = solve(cube, { maxLength: cur.length - 1, nodes: step, first: true });
  spent += r.nodes;
  if (r.moves && r.moves.length < cur.length) best.set(id, r.moves);
}

for (const id of ids) {
  mkdirSync(join(O, id), { recursive: true });
  const sol = ((best.get(id) ?? []).map(moveName).join(' ') + '\n');
  writeFileSync(join(O, id, 'solution.txt'), sol);
}
