// The Twin Windows — hand-in program (Node 22, standard library only).
//
// The game itself is the static site in game/ (index.html plus two ES modules, fully offline).
// This program assembles the submission in /output: it empties whatever the output directory
// already holds (never removing the directory itself, which belongs to the grader), copies
// game/ and screenshots/ in beside it, normalises file permissions, and asks the vendored
// make.fun library to summarise everything into dossier.json for the judge.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Two runs over the same inputs produce byte-identical output.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const TITLE = 'The Twin Windows — Spot the Difference';
const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: at most 4 screenshots of 256 KiB, a bounded game tree, and a dossier text
// budget. Passing them here means a refusal surfaces locally instead of at grading time.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Every plain file under `dir`, as paths relative to it, in sorted order. */
function listFiles(dir: string, prefix = ''): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(join(dir, prefix), { withFileTypes: true })) {
    const rel = prefix === '' ? entry.name : `${prefix}/${entry.name}`;
    if (entry.isDirectory()) found.push(...listFiles(dir, rel));
    else if (entry.isFile()) found.push(rel);
  }
  return found.sort();
}

function main(): void {
  // Prepare the output directory's contents. The directory itself is left exactly as found:
  // in the grader it is a mount owned by another user, so only its contents are ours to clear.
  if (!existsSync(out)) mkdirSync(out, { recursive: true });
  for (const entry of readdirSync(out)) {
    rmSync(join(out, entry), { recursive: true, force: true });
  }

  // Fail loudly before copying if the entry is incomplete: a missing page or screenshot set
  // would only be refused later, with less context.
  if (!existsSync(join(here, 'game', 'index.html'))) {
    console.error('main.ts: game/index.html is missing — nothing playable to hand in.');
    process.exitCode = 1;
    return;
  }
  const sourceShots = existsSync(join(here, 'screenshots')) ? listFiles(join(here, 'screenshots')) : [];
  if (sourceShots.length < 3 || sourceShots.length > 4) {
    console.error(`main.ts: screenshots/ must hold 3 or 4 images, found ${sourceShots.length}.`);
    process.exitCode = 1;
    return;
  }

  // Copy the playable game and its screenshots, in a fixed order.
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }

  // Readable-by-everyone files (the grader may serve them as a different user). Only files we
  // just wrote are touched — never the output directory itself.
  const gameFiles = listFiles(join(out, 'game'));
  const shotFiles = listFiles(join(out, 'screenshots'));
  for (const rel of gameFiles) chmodSync(join(out, 'game', rel), 0o644);
  for (const rel of shotFiles) chmodSync(join(out, 'screenshots', rel), 0o644);

  let dossier: string;
  try {
    dossier = buildDossier(out, caps);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: the entry was refused before hand-in: ${err.message}`);
      console.error(`  game files: ${gameFiles.length}, screenshots: ${shotFiles.join(', ') || '(none)'}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  writeFileSync(join(out, 'dossier.json'), dossier);
  chmodSync(join(out, 'dossier.json'), 0o644);

  const gameBytes = gameFiles.reduce((sum, rel) => sum + statSync(join(out, 'game', rel)).size, 0);
  console.log(`${TITLE}`);
  console.log(`  game/        ${gameFiles.length} files, ${gameBytes} bytes (${gameFiles.join(', ')})`);
  console.log(`  screenshots/ ${shotFiles.length} images (${shotFiles.join(', ')})`);
  console.log(`  dossier.json ${Buffer.byteLength(dossier)} bytes`);
  console.log(`  written to   ${out}`);
}

main();
