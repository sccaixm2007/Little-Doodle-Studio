import { build } from "vite";
import fs from "node:fs";
import { resolve } from "node:path";
const result = await build({
  configFile: false,
  publicDir: false,
  define: { "process.env.NODE_ENV": '"production"' },
  build: {
    write: false,
    minify: true,
    lib: {
      entry: resolve("portable/entry.tsx"),
      formats: ["iife"],
      name: "Doodles",
    },
  },
});
const js = (Array.isArray(result) ? result[0] : result).output.find(
  (f) => f.type === "chunk",
).code;
const b64 = (name) => fs.readFileSync("public/" + name).toString("base64");
const logo = "data:image/svg+xml;base64," + b64("favicon.svg");
const css = fs
  .readFileSync("app/globals.css", "utf8")
  .replace(
    /\/(nunito|fredoka).woff2/g,
    (_, name) => "data:font/woff2;base64," + b64(name + ".woff2"),
  );
const notice = ["nunito", "fredoka"]
  .map((f) => fs.readFileSync("public/" + f + "-LICENSE.txt", "utf8"))
  .join("\n");
const licenses = ["react", "react-dom", "scheduler", "lucide-react"].map(
  (name) => name + "\n" + fs.readFileSync("node_modules/" + name + "/LICENSE", "utf8")
).join("\n");
const html =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Little Doodle Studio · Offline</title><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="doodle-offline" content="true"><link rel="icon" href="' +
  logo +
  '"><style>' +
  css +
  '</style></head><body><div id="studio"></div><script>' +
  js.replaceAll("/favicon.svg", logo).replace(/<\/script/gi, "<\\/script") +
  "</script><!-- " +
  (notice + "\n" + licenses).replaceAll("--", "—") +
  " --></body></html>";
fs.writeFileSync("public/Little-Doodle-Offline.html", html);
if (fs.existsSync("docs/index.html")) fs.writeFileSync("docs/index.html", html);
console.log("Offline classroom", html.length);
