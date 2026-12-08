<img src="assets/icon/icon-128.png" alt="" width="84" align="right">

# Simulation of Electronic Components

**Version <!--ZAHLEN:version-->1.0.0<!--/ZAHLEN-->** of <!--ZAHLEN:datum_en-->8 December 2026<!--/ZAHLEN--> · [Changelog](CHANGELOG.md)

An interactive learning app that explains electronic components – their construction, how they work and how they interact – with **animations that show what happens inside**. It runs completely offline in any modern browser: plain HTML, CSS and JavaScript, no build step, no dependencies.

![Start page of the “young” edition](docs/site-en/bilder/jung-start.png)

## Features

- **<!--ZAHLEN:bauteile-->93<!--/ZAHLEN--> components** with explanations, formulas, typical ratings, applications and interactions, grouped as: <!--ZAHLEN:gruppen-->Basics (4), More passive components (12), Diodes (10), Transistors (8), Thyristors (3), Integrated circuits (13), Electromechanics and transducers (12), Sensors (9), Sources and lamps (9), Circuits (13)<!--/ZAHLEN-->.
- **<!--ZAHLEN:animationen-->105<!--/ZAHLEN--> interactive animations** with sliders and meters, for example: electrons flowing through a resistor, an RC circuit charging, an LC circuit oscillating, the depletion layer of a PN junction, photons from an LED, a transistor switching an LED, the channel forming in a MOSFET, a relay with and without a flyback diode.
- **Mouse help:** point at any part of a circuit (or tap it, or use the Tab key) and a pop-up explains it, often with live values.
- **Two interfaces with the same content:** a clear *classic* edition and a colourful *“young”* edition with a neon look, emojis and a progress tracker.
- **English and German.** All texts come from one shared source, and an automatic check makes sure every text has a translation.
- **Documentation** as a website and a PDF, generated from the same source and including a glossary of technical terms.

| Classic edition | Mouse help |
|---|---|
| ![LED animation](docs/site-en/bilder/led.png) | ![Mouse help on the relay](docs/site-en/bilder/jung-relais-hilfe.png) |

## Browsers

Tested in **Chrome, Firefox, Brave and Opera**; **Edge** uses the same engine as Chrome. Recommended minimum versions: Chrome/Edge 111, Firefox 113, Safari 16.2. Open `test.html` in any browser to run the full self-test there.

## Quick start

Requirement: **Python 3** (preinstalled on most Linux and macOS systems).

```bash
cd /path/to/project
./start.sh --en
```

Options: `./start.sh 8080` (different port), `--no-browser`, `--browser firefox`. On Ubuntu you can add a menu entry with `./tools/desktop_starter_installieren.sh` (installs for the current user only, no `sudo`).

This starts a local web server on port 8000 and opens the start page, where you choose the edition. Stop the server with **Ctrl + C**. Other options: `./start.sh 8080` (different port), `./start.sh --no-browser`.

Without the script:

```bash
cd /path/to/project
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open <http://localhost:8000/index-en.html>. You can also open `index-en.html` directly from the file system – the app needs no server.

| Page | Address |
|---|---|
| Start page (edition chooser) | `http://localhost:8000/index-en.html` |
| Classic edition | `http://localhost:8000/app-en/` |
| “Young” edition | `http://localhost:8000/app-jung-en/` |
| Documentation (website) | `http://localhost:8000/docs/site-en/` |
| Documentation (PDF) | [`docs/Documentation_Simulation_of_Electronic_Components.pdf`](docs/Documentation_Simulation_of_Electronic_Components.pdf) |

German editions: `http://localhost:8000/` (start page), `/app/`, `/app-jung/`.

## Documentation, tests and build

The documentation website and PDF (English and German) are generated from `docs/` and include the content of the app itself, screenshots, the test results and a glossary. Rebuilding and testing needs **Google Chrome or Chromium** (used headless):

```bash
cd /path/to/project
./build_docs.sh     # self-test, then rebuild websites and PDFs (both languages)
./test.sh           # automatic tests only
```

The self-test loads every page in a real browser, sets every control to its minimum and maximum, checks all mouse-help texts and fails if an English text is missing.

## Project structure

| Path | Content |
|---|---|
| `app/core.js` | core: drawing helpers, animation loop, controls, mouse help, language handling |
| `app/bauteile/*.js` | one file per component: texts, circuit symbol, animations |
| `app/sprache/` | English texts |
| `app-en/`, `app-jung-en/` | English page frames of the classic and “young” editions |
| `app/`, `app-jung/` | German page frames, styles of both editions |
| `docs/quelle-en/`, `docs/quelle/` | documentation chapters (English / German) |
| `docs/daten/` | glossary, time log, test result (bilingual JSON) |
| `tools/` | Python scripts: documentation build, self-test, token report, publication check |

The source code (file names, variables, comments) is in German because the project was developed in German; everything users see is available in English.

## How it was made

The project was planned, written, tested and documented by **Claude** (an AI assistant by Anthropic) using Claude Code. The documentation contains the original requirements, the research, the tests and a log of the time and tokens spent on each task.

## Licence

[MIT](LICENSE) – © 2026 FrankG65. You may use, change and share the code as long as the licence notice is kept.
