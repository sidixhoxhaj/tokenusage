# Development

Also read [AGENTS.md](../AGENTS.md) (rules and layout) and [ARCHITECTURE.md](ARCHITECTURE.md).

## Run and build

Needs Node 22+ and Rust (stable). On Linux also install the
[Tauri prerequisites](https://tauri.app/start/prerequisites/) and `libdbus-1-dev`.

```sh
npm install
npm run tauri dev        # run the app
npm run tauri build      # build an installer for this system
cargo test -p tokenusage-core
```

Browser preview with sample data (no Tauri needed):

```sh
python3 scripts/make-demo-logs.py /tmp/demo-home
HOME=/tmp/demo-home cargo run -p tokenusage-core --bin tokenusage-cli -- --json --offline --cases > public/demo.json
python3 scripts/make-demo-logs.py --add-history public/demo.json   # past Claude Code weeks
npm run dev              # open http://localhost:1420
                         # add ?platform=windows or ?platform=linux for the other skins,
                         # ?onboarding=1 for the first-run setup
```

There's also a terminal summary: `cargo run -p tokenusage-core --bin tokenusage-cli`.

App icons for every platform (and the tray glyph) come from `python3 scripts/make-icons.py`
(needs `rsvg-convert` and Pillow).

## Videos and screenshots

The files in `docs/media` are recorded from sample data by `scripts/make-media.mjs`. Run it again after the UI changes; the steps
are at the top of the script. Never record real usage.

## Release

The steps and who approves them are in [AGENTS.md](../AGENTS.md#releasing-a-version).

To make a new release, bump `version` in `src-tauri/tauri.conf.json`, then open **Actions → Release
→ Run workflow** (or push a matching tag like `v1.1.0`). It builds all installers, signs the
updates and publishes them. It needs a GitHub environment named `release` (Settings →
Environments), limited to the `main` branch and `v*` tags, with two secrets: `TAURI_SIGNING_PRIVATE_KEY`
and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` (ADR 0017). Only `main` or a version tag can publish.

## Layout

```
crates/core/        Rust: log parsers, pricing, Supabase sync, CLI
src-tauri/          Tauri app shell and commands
src/                React dashboard (no chart library; plain SVG and CSS)
supabase/           Database schema with row-level security
.github/workflows/  CI and release builds for macOS, Windows and Linux
```
