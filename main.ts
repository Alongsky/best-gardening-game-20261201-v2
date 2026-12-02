// Sunny Patch — the entry program.
// One job: hand the game in. It copies game/ and screenshots/ from this
// repository to the output directory and writes /output/dossier.json with
// buildDossier from vendor/makefun-game.ts, exactly as the kit requires.
// It runs twice and writes the same bytes both times: the copy is a plain
// recursive copy and the dossier is deterministic.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const root = new URL('.', import.meta.url).pathname;

// The output directory itself is a mount the grader owns: never remove it,
// only empty what is inside it (removing it fails with EACCES, exit 1).
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

for (const dir of ['game', 'screenshots']) {
  const src = join(root, dir);
  if (!existsSync(src)) throw new Error(`missing ${dir}/ in the repository`);
  cpSync(src, join(outDir, dir), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
