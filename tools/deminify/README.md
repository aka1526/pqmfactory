# De-minification pipeline (one-off)

These scripts rebuilt `src/` from the original Vite production bundle
(`demohtml/assets/index-*.js`, prettified first with `prettier --parser babel`).
They are kept for reference only; `src/` is now the source of truth.

- `convert.mjs` — resolves chunk imports to real packages, renames top-level bindings
  (`names1-3.mjs`), converts `jsx()` calls back to JSX, applies readability cleanups and
  light `any` annotations, then splits the program into modules (`files.mjs`).
- `fixkeys.mjs` — moves `key` before spread props in JSX.

Run (from a folder containing `bundle.pretty.js` and `@babel/*` dev deps):
`node convert.mjs out/src && prettier --write "out/src/**/*.{ts,tsx}"`.
