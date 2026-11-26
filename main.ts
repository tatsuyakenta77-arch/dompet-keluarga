// DompetKeluarga — program entri (Node 22, hanya pustaka standar).
//
// Tugas program ini: menyerahkan situs ke penilai. Ia menyalin folder app/
// (situs statis: index.html, gaya, dan skrip) dan folder screenshots/ (empat
// render Chromium asli) dari repositori ini ke direktori keluaran, lalu
// menulis dossier.json di sana dengan pustaka make.fun yang divendor.
//
// Di luar penilai, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// vendor/makefun-frontend.ts harus tetap sama seperti di kit: penilai
// membangun ulang dossier dengan salinannya sendiri dan membandingkan
// byte demi byte, jadi dossier yang ditulis di sini harus sama persis.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function listShots() {
  const dir = join(repoRoot, "screenshots");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => /\.(png|jpe?g)$/i.test(name))
    .sort();
}

function handIn() {
  mkdirSync(outputDir, { recursive: true });

  const appSource = join(repoRoot, "app");
  const appTarget = join(outputDir, "app");
  cpSync(appSource, appTarget, { recursive: true });

  const shots = listShots();
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`screenshots/ harus berisi 3 atau 4 gambar, ditemukan ${shots.length}`);
  }
  mkdirSync(join(outputDir, "screenshots"), { recursive: true });
  cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"), { recursive: true });

  // Batas yang sama dengan yang dipakai penilai (lihat reference/gate.json di
  // kit): teks dossier dibatasi 160 KiB, maksimal 4 screenshot @ 256 KiB,
  // app/ maksimal 993 entri dan 16 MiB.
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  return { shots, dossierBytes: Buffer.byteLength(dossier) };
}

const result = handIn();
console.log(
  `DompetKeluarga diserahkan ke ${outputDir}: ${result.shots.length} screenshot, dossier.json ${result.dossierBytes} byte.`,
);
