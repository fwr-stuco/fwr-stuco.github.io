# Fun With Robots — Course Website

Plain HTML/CSS/JS site for the course 98-012 Fun with Robots.

## Course pages

- Change the term, Pittsburgh meeting times, holidays and sessions in `semester.js`.
  Keep dates in ascending order. The last meeting sets the lab deadline.
- Edit reusable lecture readings and lab checkpoints in `curriculum.js`.
  Stable IDs resolve through `lecture.html?id=feedback` and `lab.html?id=Control`.
- Demo controls and drawing logic live in `simulators.js`. Use
  `demo.html?id=pid#present` for classroom view. Escape restores the page.
- `script.js` renders the navigation, schedule and reading pages.
  No build step is required.
- Course Info remains at `about.html`. Semester archives are preserved on disk.
  Lecture slides, assignment PDFs and starter downloads are intentionally unlinked.

## Run Locally
Use any static server. Example (Python):

```bash
python3 -m http.server 8000
# then visit http://localhost:8000/
```

Or use VS Code Live Server / GoLive extensions.

## Browser checks

From the repository root, install Python Playwright and its Chromium browser
(`python3 -m pip install playwright`, then `python3 -m playwright install chromium`).
Run `python3 tools/test_site.py` to crawl routes, check internal links, verify
semester boundaries and check the footer layout and exercise the demos on a temporary local server.

## Arduino guide

Open `arduino.html` on the local server. Edit public sketches in
`arduino/starter-code/` and `arduino/diagnostics/`, then rebuild the ZIPs with
`python3 tools/package_sketches.py`. Keep the original semester archives for old links.

To reproduce the compile check in a clean Arduino CLI 1.6.0 environment, run
the following from the repository root. Use a separate environment if you
already depend on another version of QTRSensors.

```bash
set -e
export ARDUINO_BOARD_MANAGER_ADDITIONAL_URLS=https://files.pololu.com/arduino/package_pololu_index.json
arduino-cli core update-index
arduino-cli core install arduino:avr@1.8.8 pololu-a-star:avr@5.1.0
arduino-cli lib update-index
arduino-cli lib install Romi32U4@1.0.3 QTRSensors@3.1.0
work=$(mktemp -d)
for archive in arduino/*/*.zip; do
  unzip -q "$archive" -d "$work"
  arduino-cli compile -b pololu-a-star:avr:a-star32U4 "$work/$(basename "$archive" .zip)"
done
```

Before publishing, verify IDE setup, save/reopen and USB upload on Windows,
macOS and Baker 140A machines. Check that lab backups survive logout. Confirm
kit wiring, display, servo travel and each diagnostic on a secured Romi.

## Homepage photos

The rows in `gallery.js` use the original photo proportions. Keep matching WebP
filenames in `assets/photos/thumbs/` (480 px long edge) and `assets/photos/`
(1440 px long edge). The viewer loads the larger size on demand. Full-resolution
sources in `assets/photos/originals/` are local only and excluded from Git.
