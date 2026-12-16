// SPDX-License-Identifier: MIT
// The submission is deterministic, uses only Node's standard library, and never contacts a server.
import { cpSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repository = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
if (output === resolve(repository)) throw new Error('Choose an output directory outside the repository root.');
mkdirSync(output, { recursive: true });
for (const directory of ['game', 'screenshots']) {
  rmSync(join(output, directory), { recursive: true, force: true });
  cpSync(join(repository, directory), join(output, directory), { recursive: true });
}
const dossier = buildDossier(output, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(output, 'dossier.json'), dossier);
console.log(`GLOWPOST ISLES dossier written (${Buffer.byteLength(dossier)} bytes).`);
