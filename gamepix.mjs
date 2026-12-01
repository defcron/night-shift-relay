const game = document.querySelector('main');
const loading = document.getElementById('loading');
const advance = document.getElementById('advance');
const power = document.getElementById('power');
const platform = window.GamePix;
let ready = false;
let paused = false;
let adInProgress = false;
let replayingAdvance = false;

function updateInput() {
  game.inert = !ready || paused || adInProgress || document.hidden;
}

updateInput();
document.addEventListener('visibilitychange', updateInput);
document.addEventListener('keydown', event => {
  if (game.inert && ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', ' '].includes(event.key)) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, { capture: true });

if (platform) {
  platform.events.on('pause', () => {
    paused = true;
    updateInput();
  });
  platform.events.on('resume', () => {
    paused = false;
    updateInput();
  });
  platform.lifecycle.loading(0);
}

try {
  await import('./main.mjs');
  if (platform) {
    platform.lifecycle.loading(100);
    await platform.lifecycle.loaded();

    const startingPower = Number.parseInt(power.textContent, 10);
    const firstTurn = new MutationObserver(() => {
      if (Number.parseInt(power.textContent, 10) >= startingPower) return;
      platform.lifecycle.gameStart();
      firstTurn.disconnect();
    });
    firstTurn.observe(power, { childList: true });

    advance.addEventListener('click', async event => {
      const mission = document.getElementById('mission').textContent;
      const completedRoute = mission.startsWith('Route 2 / ') || mission.startsWith('Route 4 / ');
      if (replayingAdvance || !completedRoute || advance.hidden) return;
      event.stopImmediatePropagation();
      if (adInProgress) return;
      adInProgress = true;
      updateInput();
      try {
        await platform.ads.interstitial();
      } catch {
        // A failed or unfilled ad leaves the next route available.
      } finally {
        adInProgress = false;
        updateInput();
        replayingAdvance = true;
        advance.click();
        replayingAdvance = false;
      }
    }, { capture: true });
  }
  ready = true;
  updateInput();
  loading.remove();
} catch (error) {
  loading.textContent = 'Night Shift Relay could not load. Reload to try again.';
  console.error(error);
}
