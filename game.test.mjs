import assert from 'node:assert/strict';
import test from 'node:test';
import { begin, cargoCount, describeRow, levels, step } from './game.mjs';

const actions = ['up', 'right', 'down', 'left', 'wait'];

for (const level of levels) {
  test(`${level.name} has a path that delivers all cargo within budget`, () => {
    const pending = [begin(level)];
    const visited = new Set();
    let winningState;

    for (let index = 0; index < pending.length; index += 1) {
      const state = pending[index];
      if (state.result === 'won') {
        winningState = state;
        break;
      }
      if (state.result !== 'playing') continue;

      for (const action of actions) {
        const next = step(level, state, action);
        const key = JSON.stringify(next);
        if (next === state || visited.has(key)) continue;
        visited.add(key);
        pending.push(next);
      }
    }

    assert.ok(winningState);
    assert.equal(winningState.picked.length, cargoCount(level));
    assert.ok(winningState.turns <= level.budget);
    assert.equal(level.map[winningState.y][winningState.x], 'E');
  });
}

test('invalid actions, walls and map edges do not consume a turn', () => {
  const level = { map: ['S#E'], budget: 3 };
  const state = begin(level);
  assert.equal(step(level, state, 'right'), state);
  assert.equal(step(level, state, 'up'), state);
  assert.equal(step(level, state, 'invalid'), state);
});

test('waiting changes the signal phase and permits the next move', () => {
  const level = { map: ['S-AE'], budget: 6 };
  const state = begin(level);
  assert.equal(step(level, state, 'right'), state);
  const waited = step(level, state, 'wait');
  assert.equal(waited.turns, 1);
  const crossed = step(level, waited, 'right');
  assert.equal(crossed.x, 1);
  assert.equal(crossed.turns, 2);
});

test('a blue gate permits the initial move and blocks it after waiting', () => {
  const level = { map: ['S+E'], budget: 6 };
  const state = begin(level);
  assert.equal(step(level, state, 'right').x, 1);
  const waited = step(level, state, 'wait');
  assert.equal(step(level, waited, 'right'), waited);
});

test('cargo is counted once and the exit requires all cargo', () => {
  const level = { map: ['SEA'], budget: 8 };
  assert.equal(cargoCount({ map: ['SE'] }), 0);
  let state = step(level, begin(level), 'right');
  assert.equal(state.result, 'playing');
  state = step(level, state, 'right');
  assert.equal(state.picked, 'A');
  state = step(level, state, 'wait');
  assert.equal(state.picked, 'A');
  assert.equal(step(level, state, 'left').result, 'won');
});

test('the final turn can win, and an exhausted route cannot move', () => {
  const level = { map: ['SE'], budget: 1 };
  const start = begin(level);
  const won = step(level, start, 'right');
  assert.equal(won.result, 'won');
  assert.equal(step(level, won, 'left'), won);
  const lost = step(level, start, 'wait');
  assert.equal(lost.result, 'lost');
  assert.equal(step(level, lost, 'right'), lost);
});

test('map descriptions expose cart, walls, gate phase, depot and uncollected cargo', () => {
  const level = { map: ['SA#+-E'], budget: 8 };
  const start = begin(level);
  assert.equal(describeRow(level, start, 0), 'cart on start, parcel A, wall, open blue gate, closed amber gate, depot');
  const next = step(level, start, 'right');
  assert.equal(describeRow(level, next, 0), 'start, cart on clear, wall, closed blue gate, open amber gate, depot');
});
