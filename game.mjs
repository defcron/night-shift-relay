export const levels = [
  { name: 'First pickup', budget: 10, map: ['S..#.', '.#.+E', '.A...', '.....'] },
  { name: 'Blue window', budget: 13, map: ['S.+.E.', '.###-.', '.A..B.', '......'] },
  { name: 'Second shift', budget: 16, map: ['S..#.E', '.#+#-.', '.A...B', '..#..C', '......'] },
  { name: 'Cross-town', budget: 20, map: ['S.-#..E', '.+.#...', '.A..#B.', '##-#.+.', 'C....#.', '.......'] },
  { name: 'Signal yard', budget: 18, map: ['S..#..E', '.A-#++.', '.#.B.#.', '.+.#.#C', '..-..#.', '......D'] },
  { name: 'Last light', budget: 21, map: ['S#.+...E', '.A.#.#-.', '#-B..#..', 'C..#+..D', '.##..##.', '.....F..'] },
];

const directions = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0], wait: [0, 0] };

export function begin(level) {
  const y = level.map.findIndex(row => row.includes('S'));
  return { x: level.map[y].indexOf('S'), y, turns: 0, picked: '', result: 'playing' };
}

export function cargoCount(level) {
  return level.map.join('').match(/[ABCDF]/g)?.length ?? 0;
}

export function describeRow(level, state, rowIndex) {
  const labels = {
    '#': 'wall',
    '+': state.turns % 2 === 0 ? 'open blue gate' : 'closed blue gate',
    '-': state.turns % 2 === 0 ? 'closed amber gate' : 'open amber gate',
    E: 'depot',
    S: 'start',
  };
  return [...level.map[rowIndex]].map((cell, column) => {
    const cargo = /[ABCDF]/.test(cell) && !state.picked.includes(cell);
    const tile = cargo ? `parcel ${cell}` : (labels[cell] ?? 'clear');
    return column === state.x && rowIndex === state.y ? `cart on ${tile}` : tile;
  }).join(', ');
}

export function step(level, state, action) {
  if (state.result !== 'playing' || !Object.hasOwn(directions, action)) return state;
  const [dx, dy] = directions[action];
  const x = state.x + dx;
  const y = state.y + dy;
  const cell = level.map[y]?.[x];
  const bluePhase = state.turns % 2 === 0;

  if (action !== 'wait' && (!cell || cell === '#' ||
      (cell === '+' && !bluePhase) || (cell === '-' && bluePhase))) return state;

  const picked = /[ABCDF]/.test(cell) && !state.picked.includes(cell)
    ? [...state.picked, cell].sort().join('') : state.picked;
  const turns = state.turns + 1;
  let result = 'playing';
  if (cell === 'E' && picked.length === cargoCount(level)) result = 'won';
  else if (turns >= level.budget) result = 'lost';

  return { x, y, turns, picked, result };
}
