# AirDB

A single-binary Rust + SQLite implementation of NocoDB — runs natively as a standalone executable (like PocketBase) **or 100% inside the browser via WebAssembly + Service Worker** with zero backend server.

## Live In-Browser WASM Demo

**Try AirDB right in your browser (GitHub Pages):** https://nascarsayan.github.io/airdb/

[![AirDB Live WASM Demo](docs/demo.gif)](https://nascarsayan.github.io/airdb/)

> [Download / Watch 1280×720 HD MP4](docs/demo.mp4) — recorded directly from https://nascarsayan.github.io/airdb/ (zero backend server, running SQLite + Rust in WASM).

- **Instant Guest Access:** Automatically signs in inside the browser WASM engine — no login form or password required (if you manually sign out, demo credentials are `admin@example.com` / `admin123`).
- **Pre-loaded Dataset:** *Enterprise Operations Hub* — 11 interconnected tables (`Departments`, `Employees`, `Clients`, `Contracts`, `Projects`, `Project_Assignments`, `Tasks`, `Products`, `Invoices`, `Invoice_Line_Items`, `Support_Tickets`), 21 entity relationships (1:M, M:1, M:M, self-referential manager & task dependency graphs), 16 live Lookups & Rollups, and 207 records.
- Everything runs locally inside your browser tab via `airdb_bg.wasm` (Rust + Axum + SQLite WASM) intercepted by a Service Worker.

## Features

- **Single Native Binary:** Embedded web UI (`rust-embed`) + bundled SQLite (`rusqlite`) + Axum HTTP API — zero Node, Docker, or external database required.
- **Full Relational Support:** `LinkToAnotherRecord` (`hm`, `bt`, `mm`, self-links), `Lookup`, `Rollup` (`count`, `countDistinct`, `sum`, `avg`, `min`, `max`), `SingleSelect`, `MultiSelect`, `Currency`, `Percent`, `Rating`, `Checkbox`, `Date`, `DateTime`, `Email`, `URL`.
- **Interactive Grid & Cross-Table Navigation:** Inline cell editing, fullscreen/expand-record modal, cross-table linked record inspection, link pickers, record creation/deletion, and live "All fields" search with match highlighting.
- **Browser WASM Target:** Compiles the exact same Rust backend to `wasm32-unknown-unknown` using `sqlite-wasm-rs` + `wasm-bindgen` for zero-server static hosting.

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
