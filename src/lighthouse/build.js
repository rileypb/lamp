#!/usr/bin/env node
// Thin CLI entry: build a web bundle from a Lamp game.
//
// Usage: lighthouse <input.lamp> [outDir] [--encode-strings] [--no-minify] [--debug] [--fixed-seed]

const path = require("path");
const { buildWeb } = require("./index");

const args = process.argv.slice(2);
const encodeStrings = args.includes("--encode-strings");
const minify = !args.includes("--no-minify");
// Web bundles are distribution builds, so they are release builds by default (debug verbs
// excluded). `--debug` keeps them, for testing the web shell against the debug tooling.
const release = !args.includes("--debug");
// `--fixed-seed` keeps the default RNG seed even if the game calls randomize(), so every play of
// the bundle is the same. Separate from --debug: a debug bundle may randomize, a release one be fixed.
const fixedSeed = args.includes("--fixed-seed");
// Seed <game>.shell/ with the stock shell files (never overwriting) before
// building, to start customizing from. See devdocs/custom-shells.md.
const ejectShell = args.includes("--eject-shell");
const [inputArg, outArg] = args.filter((arg) => !arg.startsWith("--"));

if (!inputArg) {
    console.error("Usage: lighthouse <input.lamp> [outDir] [--encode-strings] [--no-minify] [--debug] [--fixed-seed] [--eject-shell]");
    process.exit(1);
}

const outDir = outArg || path.join("dist", path.basename(inputArg, ".lamp"));

try {
    const result = buildWeb(inputArg, outDir, { encodeStrings, minify, release, fixedSeed, ejectShell });
    console.log(`Lighthouse built web bundle: ${result.outDir}`);
    console.log(`  ${result.files.join(", ")}`);
} catch (err) {
    console.error(`Build error: ${err.message}`);
    process.exit(1);
}
