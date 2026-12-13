import { needsOriginalSubject } from "./lesson-input.ts";
import {
  ASTRA_MODEL,
  EFFORTS,
  EFFORT_LABEL,
  family,
  usesAstra,
  type Effort,
} from "./astra.ts";
import { respond, type Config } from "./provider.ts";
export type Environment = Record<string, string | undefined>;
export type PublicChoice = {
  id: string;
  kind: "local" | "openai";
  model: string;
  vision: boolean;
  effort?: Effort;
  // Display name such as "Sol Light". Absent for chat-completions models.
  label?: string;
};
type Choice = { info: PublicChoice; config: Config };

export function validHomeURL(raw: string) {
  try {
    const u = new URL(raw);
    if (
      u.username ||
      u.password ||
      u.search ||
      u.hash ||
      !u.pathname.replace(/\/$/, "").endsWith("/v1")
    )
      return;
    // A family operator can explicitly approve an internal HTTPS proxy. Plain HTTP is limited to local addresses.
    const home =
      /^(localhost|127\.\d+\.\d+\.\d+|\[::1\]|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(
        u.hostname,
      );
    if (
      (u.protocol === "http:" && !home) ||
      !["https:", "http:"].includes(u.protocol)
    )
      return;
    if (u.hostname === "api.openai.com") return;
    return u.href.replace(/\/$/, "");
  } catch {
    return;
  }
}
function choices(env: Environment): Choice[] {
  const out: Choice[] = [];
  const local = validHomeURL(
    env.DRAW_LOCAL_BASE_URL || "http://127.0.0.1:8000/v1",
  );
  const models = (s?: string) =>
    [
      ...new Set(
        (s || "")
          .split(",")
          .map((x) => x.trim())
          .filter((x) => /^[a-zA-Z0-9_.:/+-]{1,120}$/.test(x)),
      ),
    ].slice(0, 12);
  if (local)
    for (const model of models(env.DRAW_LOCAL_MODELS)) {
      out.push({
        info: {
          id: "local:" + model,
          model,
          kind: "local",
          vision: !!env.DRAW_LOCAL_VISION_MODEL,
        },
        config: {
          DRAW_MODEL: model,
          DRAW_BASE_URL: local,
          DRAW_API_KEY: env.DRAW_LOCAL_KEY,
          DRAW_VISION_MODEL: env.DRAW_LOCAL_VISION_MODEL,
          local: true,
          promptOnly: env.DRAW_LOCAL_JSON !== "object",
        },
      });
    }
  if (env.DRAW_ENABLE_OPENAI === "yes" && env.DRAW_API_KEY?.trim()) {
    // DRAW_EFFORTS lists the tiers to offer, e.g. "high,medium,low".
    const asked = (env.DRAW_EFFORTS || "")
      .split(",")
      .map((x) => x.trim().toLowerCase())
      .filter((x): x is Effort => (EFFORTS as readonly string[]).includes(x));
    const efforts: Effort[] = asked.length
      ? [...new Set(asked)]
      : ["high", "medium", "low"];
    for (const model of models(env.DRAW_MODEL?.trim() || ASTRA_MODEL)) {
      const config = {
        DRAW_MODEL: model,
        DRAW_BASE_URL: "https://api.openai.com/v1",
        DRAW_API_KEY: env.DRAW_API_KEY.trim(),
      };
      if (!usesAstra(model)) {
        out.push({
          info: { id: "openai:" + model, model, kind: "openai", vision: false },
          config,
        });
        continue;
      }
      for (const effort of efforts)
        out.push({
          info: {
            // High keeps the original id so a saved Astra High choice still works.
            id: "openai:" + model + (effort === "high" ? "" : "@" + effort),
            model,
            kind: "openai",
            vision: false,
            effort,
            label: family(model) + " " + EFFORT_LABEL[effort],
          },
          config: { ...config, effort },
        });
    }
  }
  return out;
}
const result = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
export function menu(env: Environment) {
  return choices(env).map((x) => x.info);
}
// The server owns all destinations. A failed or stale selection never resolves to a different service.
export async function route(
  req: Request,
  env: Environment,
  transport: typeof fetch = fetch,
) {
  if (req.method === "GET") return result({ backends: menu(env) });
  if (
    req.method !== "POST" ||
    !req.headers.get("content-type")?.startsWith("application/json") ||
    ["cross-site", "same-site"].includes(
      req.headers.get("sec-fetch-site") || "",
    ) ||
    (req.headers.get("origin") &&
      req.headers.get("origin") !== new URL(req.url).origin)
  )
    return result({ error: "denied" }, 403);
  if (Number(req.headers.get("content-length")) > 1250000)
    return result({ error: "size" }, 413);
  try {
    const body = await req.text();
    if (body.length > 1250000) return result({ error: "size" }, 413);
    const data = JSON.parse(body);
    if (!data || typeof data !== "object")
      return result({ error: "request" }, 400);
    const choice = choices(env).find((c) => c.info.id === data.backend);
    if (!choice) return result({ error: "not_configured" }, 503);
    if ("picture" in data && !choice.info.vision)
      return result({ error: "unsupported" }, 403);
    const allowed =
      "picture" in data
        ? ["picture", "subject", "lang"]
        : data.probe === true
          ? ["probe"]
          : ["idea", "level", "style"];
    if (Object.keys(data).some((k) => k !== "backend" && !allowed.includes(k)))
      return result({ error: "request" }, 400);
    if (
      "idea" in data &&
      (typeof data.idea !== "string" ||
        /@|https?:|\d[\s()\d-]{6,}|my (name|address|school) is|我的(地址|名字|学校)|我叫/i.test(
          data.idea,
        ))
    )
      return result({ error: "private" }, 400);
    if (typeof data.idea === "string" && needsOriginalSubject(data.idea))
      return result({ error: "topic_unavailable" }, 422);
    return await respond(
      new Request(req.url, {
        method: "POST",
        signal: req.signal,
        headers: { "Content-Type": "application/json" },
        body,
      }),
      choice.config,
      transport,
    );
  } catch {
    return result({ error: "request" }, 400);
  }
}
