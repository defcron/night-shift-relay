import { begin, cargoCount, describeRow, levels, step } from './game.mjs';

const read = (id) => document.getElementById(id);
const board = read('board');
const mapText = read('map-text');
const advance = read('advance');
const status = read('status');
const mute = read('mute');
let audio;
const moveKeys = { ArrowUp: 'up', ArrowRight: 'right', ArrowDown: 'down', ArrowLeft: 'left', ' ': 'wait' };
let route = 0;
let state = begin(levels[route]);

function render(message = '') {
  const level = levels[route];
  const phase = state.turns % 2 === 0 ? 'Blue' : 'Amber';
  read('mission').textContent = `Route ${route + 1} / ${levels.length}`;
  read('level-name').textContent = level.name;
  read('power').textContent = `${level.budget - state.turns} / ${level.budget}`;
  read('parcels').textContent = `${state.picked.length} / ${cargoCount(level)}`;
  read('phase').textContent = phase;
  read('phase').dataset.phase = phase.toLowerCase();
  board.style.setProperty('--columns', level.map[0].length);
  board.setAttribute('aria-label', `Delivery map. Cart at column ${state.x + 1}, row ${state.y + 1}. ${phase} gates are open.`);
  board.replaceChildren(...level.map.flatMap((row, y) => [...row].map((cell, x) => {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.setAttribute('aria-hidden', 'true');
    if (cell === '#') tile.classList.add('wall');
    if (cell === 'S') {
      tile.classList.add('start');
      tile.textContent = 'S';
    }
    if (cell === '+' || cell === '-') {
      const blue = cell === '+';
      tile.classList.add('gate', blue ? 'blue' : 'amber');
      if (blue === (phase === 'Blue')) tile.classList.add('open');
      tile.textContent = '◈';
    }
    if (/[ABCDF]/.test(cell) && !state.picked.includes(cell)) tile.textContent = '◆';
    if (cell === 'E') {
      tile.classList.add('depot');
      tile.textContent = '⌂';
    }
    if (x === state.x && y === state.y) {
      tile.classList.add('cart');
      tile.textContent = '●';
    }
    return tile;
  })));
  mapText.replaceChildren(...level.map.map((_, rowIndex) => {
    const row = document.createElement('li');
    row.textContent = describeRow(level, state, rowIndex);
    return row;
  }));
  const complete = route === levels.length - 1;
  const won = complete ? 'All six routes delivered.' : 'Delivery complete.';
  status.textContent = state.result === 'won' ? won
    : state.result === 'lost' ? 'Power depleted. Restart the route to try again.'
    : message || 'Plan your next move.';
  advance.hidden = state.result !== 'won';
  advance.textContent = complete ? 'Play again' : 'Next route';
  document.querySelectorAll('[data-action]').forEach(button => {
    button.disabled = state.result !== 'playing';
  });
}

function playMoveSound(previous, next) {
  if (!mute || mute.getAttribute('aria-pressed') === 'true' ||
      !window.AudioContext || previous === next) return;
  audio ??= new AudioContext();
  audio.resume().then(() => {
    const start = audio.currentTime;
    const oscillator = audio.createOscillator();
    const volume = audio.createGain();
    oscillator.frequency.value = next.result === 'won' ? 740
      : next.picked.length > previous.picked.length ? 550 : 330;
    volume.gain.setValueAtTime(0.055, start);
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.13);
    oscillator.connect(volume).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.13);
  }).catch(() => {});
}

mute?.addEventListener('click', () => {
  mute.setAttribute('aria-pressed', String(mute.getAttribute('aria-pressed') === 'false'));
});

function act(action) {
  if (state.result !== 'playing') return;
  const next = step(levels[route], state, action);
  const message = next === state ? 'That route is blocked. Check the gate phase.'
    : next.picked !== state.picked ? 'Parcel collected.'
    : 'Cart ready.';
  playMoveSound(state, next);
  state = next;
  render(message);
}

document.querySelectorAll('[data-action]').forEach(button => {
  button.addEventListener('click', () => act(button.dataset.action));
});
document.addEventListener('keydown', (event) => {
  if (!Object.hasOwn(moveKeys, event.key) ||
      (event.key === ' ' && event.target instanceof Element && event.target.closest('button, summary'))) return;
  event.preventDefault();
  act(moveKeys[event.key]);
});
read('reset').addEventListener('click', () => {
  state = begin(levels[route]);
  render();
});
advance.addEventListener('click', () => {
  route = (route + 1) % levels.length;
  state = begin(levels[route]);
  render();
});
render();
