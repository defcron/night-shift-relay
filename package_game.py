"""Build the standalone browser release and the platform ZIP."""

import argparse
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("output", type=Path, help="Directory for the HTML and ZIP")
destination = parser.parse_args().output
destination.mkdir(parents=True, exist_ok=True)

source = Path(__file__).resolve().parent
files = ("index.html", "game.mjs", "main.mjs", "style.css", "opengame.json")
page, rules, ui, css, _ = ((source / name).read_text() for name in files)
# Storefront links belong to the public site rather than portable builds.
page = "".join(line for line in page.splitlines(keepends=True) if "data-site-only" not in line)
portable_page = page
rules = rules.replace("export const ", "const ").replace("export function ", "function ")
module_import, ui = ui.split("\n", 1)
if not module_import.endswith("from './game.mjs';"):
    raise ValueError("Expected the first line of main.mjs to import the game rules")
page = page.replace('<link rel="stylesheet" href="style.css">', f"<style>\n{css}</style>")
page = page.replace('<script type="module" src="main.mjs"></script>\n', "")
page = page.replace("</main>", f"</main>\n<script>\n{rules}\n{ui}</script>")
(destination / "Night-Shift-Relay.html").write_text(page)

with ZipFile(destination / "Night-Shift-Relay-OpenGame.zip", "w", compression=ZIP_DEFLATED) as archive:
    archive.writestr("index.html", portable_page)
    for name in files:
        if name != "index.html":
            archive.write(source / name, name)
