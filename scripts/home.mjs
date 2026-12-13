// A private same-origin gateway for a family workstation. Node 24, no package install required.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { transcribe, voiceURL } from "../lib/voice.ts";
import { menu, route } from "../lib/router.ts";
import { say, sayConfig, sayText } from "../lib/say.ts";

const offline = readFileSync(
  new URL("../docs/index.html", import.meta.url),
  "utf8",
);
const studio = offline
  .replace(
    '<meta name="doodle-offline" content="true">',
    '<meta name="doodle-home" content="true">',
  )
  .replace("Little Doodle Studio · Offline", "Little Doodle Studio · Home");
if (!studio.includes('name="doodle-home"'))
  throw Error("Run npm run offline first");
export function home(env = process.env, transport = fetch) {
  const voices = sayConfig(env, new URL("..", import.meta.url).pathname);
  const alt = env.STUDIO_ORIGIN;
  if (alt && (!alt.startsWith("https://") || new URL(alt).origin !== alt))
    throw Error(
      "STUDIO_ORIGIN must be one https origin without a trailing slash",
    );
  let day = "",
    count = 0;
  const limit = Number(env.STUDIO_DAILY_LIMIT || 20);
  if (!Number.isInteger(limit) || limit < 0 || limit > 1000)
    throw Error("Invalid STUDIO_DAILY_LIMIT");
  return createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'none'; img-src data: blob:; font-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; media-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
    );
    const end = (status, data = "") => {
      res.statusCode = status;
      res.end(data);
    };
    try {
      const host = req.headers.host,
        port = req.socket.localPort;
      const origin =
        alt && new URL(alt).host === host
          ? alt
          : ["127.0.0.1:" + port, "localhost:" + port].includes(host)
            ? "http://" + host
            : null;
      if (!origin || (req.headers.origin && req.headers.origin !== origin))
        return end(403);
      if (
        req.method === "GET" &&
        ["/", "/index.html", "/Little-Doodle-Offline.html"].includes(req.url)
      ) {
        res.setHeader("Content-Type", "text/html; charset=UTF-8");
        return end(
          200,
          req.url === "/Little-Doodle-Offline.html" ? offline : studio,
        );
      }
      if (req.method === "GET" && req.url.startsWith("/api/say?")) {
        // Same-origin reads only; not counted against the daily AI limit.
        const site = req.headers["sec-fetch-site"];
        if (site && site !== "same-origin") return end(403);
        const q = new URL(req.url, origin).searchParams;
        const lang = q.get("lang");
        const text = sayText(lang, q.get("text"));
        if (!voices) return end(503);
        if (!text) return end(400);
        try {
          const clip = await say(voices, lang, text);
          res.setHeader("Content-Type", "audio/mpeg");
          res.setHeader("Cache-Control", "private, max-age=86400");
          return end(200, clip);
        } catch {
          return end(502);
        }
      }
      const audio = req.url === "/api/transcribe" && req.method === "POST";
      if (
        (!audio && req.url !== "/api/plan") ||
        !["GET", "POST"].includes(req.method)
      )
        return end(404);
      res.setHeader("Content-Type", "application/json");
      let body;
      if (req.method === "POST") {
        if (
          req.headers.origin !== origin ||
          (!audio &&
            !req.headers["content-type"]?.startsWith("application/json"))
        )
          return end(403);
        const chunks = [];
        let size = 0;
        for await (const bytes of req) {
          size += bytes.length;
          if (size > (audio ? 2000000 : 1250000)) return end(413);
          chunks.push(bytes);
        }
        body = Buffer.concat(chunks);
        const today = new Date().toISOString().slice(0, 10);
        if (today !== day) {
          day = today;
          count = 0;
        }
        if (count >= limit) return end(429, '{"error":"daily_limit"}');
        count++;
      }
      if (req.method === "GET")
        return end(
          200,
          JSON.stringify({ backends: menu(env), speech: !!voiceURL(env) }),
        );
      if (audio) {
        const result = await transcribe(
          body,
          req.headers["content-type"] || "",
          req.headers["x-doodle-lang"] || "",
          env,
        );
        return end(result.status, await result.text());
      }
      const controller = new AbortController();
      res.once("close", () => {
        if (!res.writableEnded) controller.abort();
      });
      const request = new Request(origin + "/api/plan", {
        signal: controller.signal,
        method: req.method,
        headers: body ? { "content-type": "application/json", origin } : {},
        body,
      });
      const result = await route(request, env, transport);
      end(result.status, await result.text());
    } catch {
      end(500, '{"error":"unavailable"}');
    }
  });
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const port = Number(process.env.PORT || 4317);
  home().listen(port, "127.0.0.1", () =>
    console.log("Little Doodle Studio   http://127.0.0.1:" + port),
  );
}
