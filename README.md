# AirDB

A single-binary Rust + SQLite implementation of NocoDB — runs natively as a standalone executable (like PocketBase) or directly in the browser via WebAssembly.

## Live Demo

**Open AirDB in your browser:** https://nascarsayan.github.io/airdb/

[![AirDB Live Demo](docs/airdb-demo.gif)](https://nascarsayan.github.io/airdb/)

- **Instant Guest Access:** Signs in automatically — no login form or password required (if you manually sign out, demo credentials are `admin@example.com` / `admin123`).
- **Pre-loaded Dataset:** *Enterprise Operations Hub* — 11 interconnected tables (`Departments`, `Employees`, `Clients`, `Contracts`, `Projects`, `Project_Assignments`, `Tasks`, `Products`, `Invoices`, `Invoice_Line_Items`, `Support_Tickets`), 21 entity relationships (1:M, M:1, M:M, self-referential manager & task dependency graphs), 16 live Lookups & Rollups, and 207 records.
- **Sandbox Disclaimer:** This hosted demo is strictly for trying out AirDB. It runs an isolated in-memory SQLite instance via a browser Service Worker (your browser may show a standard site-data notice for the Service Worker). Nothing is uploaded to any server, and you can wipe all local browser state and unregister the Service Worker anytime using the **Clear Demo Data** button in the bottom-right corner.

## Features

- **Single Native Binary:** Embedded web UI (`rust-embed`) + bundled SQLite (`rusqlite`) + Axum HTTP API — no Node, Docker, or external database required.
- **Full Relational Support:** `LinkToAnotherRecord` (`hm`, `bt`, `mm`, self-links), `Lookup`, `Rollup` (`count`, `countDistinct`, `sum`, `avg`, `min`, `max`), `SingleSelect`, `MultiSelect`, `Currency`, `Percent`, `Rating`, `Checkbox`, `Date`, `DateTime`, `Email`, `URL`.
- **Interactive Grid & Cross-Table Navigation:** Inline cell editing, fullscreen/expand-record modal, cross-table linked record inspection, link pickers, record creation/deletion, and live "All fields" search with match highlighting.
- **Browser WASM Target:** Compiles the same Rust backend to `wasm32-unknown-unknown` using `sqlite-wasm-rs` + `wasm-bindgen` for static hosting on GitHub Pages.

## Run Natively

```bash
cargo build --release
AIRDB_HOST=127.0.0.1 AIRDB_PORT=9091 AIRDB_DB=airdb.db ./target/release/airdb
```

Then open http://127.0.0.1:9091.

### Seed the Enterprise Operations Hub Dataset

```bash
NOCO_URL=http://127.0.0.1:9091 NOCO_EMAIL=admin@example.com NOCO_PASS=admin123 python3 seed_nocodb.py
```

## Build the Static WASM Site

```bash
rustup target add wasm32-unknown-unknown
rustup component add llvm-tools
LLVM_AR=$(find "$(rustc --print sysroot)" -name llvm-ar | head -n 1)
AR_wasm32_unknown_unknown="$LLVM_AR" wasm-pack build --target no-modules --release --out-dir dist-wasm/pkg
# Place your SQLite dump at dist-wasm/demo.sql, then:
bun tools/build-wasm-site.ts --base /airdb
```

## License

See [LICENSE.md](LICENSE.md) and [NOTICE](NOTICE).
