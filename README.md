# Fun With Robots — Course Website

Plain HTML/CSS/JS site for the course 98-012 Fun with Robots.

## Structure
- Home: `index.html`
- About: `about.html`
- Schedule: `schedule.html`
- Assets: `assets/`

## Run Locally
Use any static server. Example (Python):

```bash
python3 -m http.server 8000
# then visit http://localhost:8000/
```

Or use VS Code Live Server / GoLive extensions.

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
macOS and Wean 5202 machines. Check that lab backups survive logout. Confirm
kit wiring, display, servo travel and each diagnostic on a secured Romi.
