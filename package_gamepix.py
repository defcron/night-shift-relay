"""Build a GamePix-only ZIP from the shared Night Shift Relay game."""

import argparse
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("output", type=Path, help="Directory for the GamePix ZIP")
destination = parser.parse_args().output
destination.mkdir(parents=True, exist_ok=True)

source = Path(__file__).resolve().parent
page = (source / "index.html").read_text()
page = "".join(line for line in page.splitlines(keepends=True) if "data-site-only" not in line)
entry = '<script type="module" src="main.mjs"></script>'
if page.count(entry) != 1 or page.count("<main>") != 1:
    raise ValueError("Expected one main module and one game container")
page = page.replace(entry, """<script>window.GamePixConfig = { lifecycle: 'manual' };</script>
<script src="https://integration.gamepix.com/sdk/v3/gamepix.sdk.js"></script>
<script type="module" src="gamepix.mjs"></script>
<style>
  #loading { position: fixed; inset: 0; z-index: 1; display: grid;
    place-items: center; color: #f8fafc; background: #0d1425; }
  @media (max-height: 520px) {
    main { padding: 10px 0 8px; }
    header { padding-bottom: 5px; }
    h1 { font-size: 2rem; margin: 8px 0 4px; }
    .intro p { margin: 4px 0 8px; }
    .stats div { padding: 4px 8px; }
    .tile { height: 29px; min-height: 29px; }
    #status { margin: 4px 0 6px; }
    .legend { margin-top: 6px; }
  }
</style>""")
page = page.replace("<main>", '<div id="loading" role="status">Loading Night Shift Relay…</div>\n<main>')

with ZipFile(destination / "Night-Shift-Relay-GamePix.zip", "w", compression=ZIP_DEFLATED) as archive:
    archive.writestr("index.html", page)
    for name in ("game.mjs", "main.mjs", "style.css", "gamepix.mjs"):
        archive.write(source / name, name)
