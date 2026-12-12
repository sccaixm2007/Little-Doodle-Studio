import { cpSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
// Package only authored files and pinned dependencies' manifests.
const root = mkdtempSync(join(tmpdir(), "doodle-"));
const zip = resolve("public/Little-Doodle-Studio.zip");
try {
  for (const file of [
    "app",
    "lib",
    "scripts",
    "portable",
    "worker",
    "tests",
    "docs",
    "README.md",
    ".gitignore",
    "package.json",
    "package-lock.json",
    "tsconfig.json",
    "vite.config.ts",
    "postcss.config.mjs",
    "vendor",
    "public/favicon.svg",
    "public/nunito.woff2",
    "public/fredoka.woff2",
    "public/fredoka-LICENSE.txt",
    "public/nunito-LICENSE.txt",
  ]) {
    cpSync(file, join(root, file), { recursive: true });
  }
  // The exported repository has its own static Pages entry and no hosting identity.
  cpSync("public/Little-Doodle-Offline.html",join(root,"docs/index.html"));
  writeFileSync(join(root,"docs/.nojekyll"),"");
  writeFileSync(join(root, ".dev.vars.example"), [
    "# Local server only. Copy to .dev.vars and keep it out of Git.",
    'DRAW_API_KEY=""',
    'DRAW_MODEL=""',
    'DRAW_BASE_URL="https://api.openai.com/v1"',
    'DRAW_VISION_MODEL=""',
    ""
  ].join("\n"));
  rmSync(zip, { force: true });
  execFileSync("zip", ["-q", "-r", zip, "."], { cwd: root });
} finally {
  rmSync(root, { recursive: true, force: true });
}
