# Night Shift Relay

Night Shift Relay is a browser puzzle about collecting every parcel and reaching the exit before the turn budget runs out. Each route introduces a different layout of walls and two alternating signal phases.

[Play Night Shift Relay in your browser](https://defcron.github.io/night-shift-relay/) or [watch a 21-second gameplay demo](https://github.com/defcron/night-shift-relay/releases/download/v0.1.1/Night-Shift-Relay-Gameplay.mp4).

Build the GamePix submission with `python3 package_gamepix.py ./output`. This ZIP loads GamePix SDK v3 before the game, reports readiness and first play, pauses input for ads, and requests an interstitial when advancing after routes two and four. The game continues when an ad is unavailable. Choose the `vibe-coded` tag when submitting. [GamePix SDK guide](https://partners.gamepix.com/sdk/doc/javascript)

## Play locally

From this directory, run `python3 -m http.server 8768 --bind 127.0.0.1` and open `http://127.0.0.1:8768/`. The game uses static HTML, CSS, and JavaScript. It needs no installation, login, or external API.

Use the arrow keys or the on-screen buttons to move. Select Wait or press Space with no control focused to advance the signal phase. Collect each marked parcel and exit within the displayed budget. Blocked moves consume no turn. Expand **Read the map by row** for a text description of each tile and the current gate state.

Run `python3 package_game.py dist` to build a standalone HTML file and a static game ZIP. Open the standalone file directly in a desktop browser.

## Test and measure coverage

Run the following command with Node.js 24.

```sh
node --test --experimental-test-coverage --test-coverage-include=game.mjs game.test.mjs
```

The tests search the legal move space for a winning path through each of the six routes. They also check blocked moves, signal timing, parcel deduplication, the final-turn win, and the loss state. See the [rules coverage report](COVERAGE.md).

Read the [independent QA findings](INDEPENDENT-QA.md) for browser checks and fixes.

## Product requirements

Players must be able to identify the start, parcels, exit, signal phase, and remaining budget at a glance. A route is won only after every parcel has been collected. The game must support keyboard input, visible controls, a restart, and a clear win or loss state. Each of the six routes must be solvable within its own budget.

## Development plan

Keep route layouts and movement rules in `game.mjs` so the state machine is testable without the DOM. Render the current state in `main.mjs` and connect keyboard and button input to the same movement function. Run the route solver tests after layout and budget changes, then retest the browser controls and full route progression before publishing a release.

## Known limitations

The game has six fixed routes. It does not save progress between reloads or offer online play. The current automated report measures the movement rules and route data.

## Community play page

The [community page](https://defcron.github.io/night-shift-relay/community/) shares the same six routes, with optional sound cues. The page opens directly into the first route and contains no ads, sponsor links, checkout links, or account form.

## Offline edition

[Buy the offline edition](https://shieldz.cash/unlock/2APBKGCwMDKI0mnggv2E) for US$4.99 in crypto. The ZIP includes a standalone HTML copy of all six routes and an offline guide with maps, hints, and verified shortest solutions. Extract it and open the HTML file in your browser. You can also play the same six routes for free in the browser.

## Host the game on your site

Order the four-file game package, deployment notes, and a browser smoke check for one website through [WURK](https://wurk.fun/store/e37906da-fd82-41ae-a8f1-c9239c3ee4d6). The buyer price is US$1,000 including WURK’s fee, payable in USDC at checkout. For direct licensing inquiries, email [Jeremy Carter](mailto:jeremy@jeremycarter.ca?subject=Night%20Shift%20Relay%20site%20license).

## Support development

Support new releases and maintenance through GitHub Sponsors via [Jeremy Carter](https://github.com/sponsors/defcron) or [gptenv](https://github.com/sponsors/gptenv).
