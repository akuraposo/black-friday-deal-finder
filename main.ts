// Bargain Friday — a Black Friday deal finder (Node 22, standard library only).
//
// The site is the plain static files in app/ (HTML, CSS and ES modules, no build
// step): every deal lives in app/deals.js, so the site shows its deals with no
// network request, and each deal links out to its store. This program hands the
// entry in: it copies app/ and screenshots/ from beside this file into the output
// directory and writes dossier.json there, the summary the judge reads (the
// screenshots, the first load's files and bytes, and the source), built with the
// vendored make.fun library. vendor/makefun-frontend.ts must stay unchanged: the
// scorer rebuilds the dossier with its own copy and compares the two byte for byte.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(root, "app"), join(outDir, "app"), { recursive: true });

const shotsDir = join(outDir, "screenshots");
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(root, "screenshots"))) {
  cpSync(join(root, "screenshots"), shotsDir, { recursive: true });
}

// The gate's caps: at most 4 screenshots, each at most 256 KiB; app/ at most 993
// files and directories and 16 MiB in all; the dossier text at most 160 KiB.
writeFileSync(
  join(outDir, "dossier.json"),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
