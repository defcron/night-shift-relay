# Night Shift Relay

Night Shift Relay is a browser puzzle about collecting every parcel and reaching the exit before the turn budget runs out. Each route introduces a different layout of walls and two alternating signal phases.

## Play locally

From this directory, run `python3 -m http.server 8768 --bind 127.0.0.1` and open `http://127.0.0.1:8768/`. The game uses static HTML, CSS, and JavaScript. It needs no installation, login, or external API.

Use the arrow keys or the on-screen buttons to move. Press Space or select Wait to advance the signal phase. Collect each marked parcel and exit within the displayed budget. Blocked moves consume no turn.

## Test and measure coverage

With Node.js 24, run:

```sh
node --test --experimental-test-coverage --test-coverage-include=game.mjs game.test.mjs
```

The tests search the legal move space for a winning path through each of the six routes. They also check blocked moves, signal timing, parcel deduplication, the final-turn win, and the loss state. The current report covers the rules module. Browser rendering and input handlers are outside the coverage measurement.

## Product requirements

Players must be able to identify the start, parcels, exit, signal phase, and remaining budget at a glance. A route is won only after every parcel has been collected. The game must support keyboard input, visible controls, a restart, and a clear win or loss state. Each of the six routes must be solvable within its own budget.

## Development plan

Keep route layouts and movement rules in `game.mjs` so the state machine is testable without the DOM. Render the current state in `main.mjs` and connect keyboard and button input to the same movement function. Run the route solver tests after layout and budget changes, then retest the browser controls and full route progression before publishing a release.

## Known limitations

The game has six fixed routes. It does not save progress between reloads or offer online play. The current automated report measures the movement rules and route data.
