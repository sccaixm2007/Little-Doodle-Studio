import { validHomeURL, type Environment } from "./router.ts";
export function voiceURL(env: Environment) {
  const url = validHomeURL(env.DRAW_SPEECH_BASE_URL || "");
  if (!url || !env.DRAW_SPEECH_MODEL?.trim()) return;
  const host = new URL(url).hostname;
  if (
    !/^(localhost|127\.\d+\.\d+\.\d+|\[::1\]|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(
      host,
    )
  )
    return;
  return url + "/audio/transcriptions";
}
export async function transcribe(
  input: Uint8Array,
  mime: string,
  lang: string,
  env: Environment,
  transport: typeof fetch = fetch,
) {
  const url = voiceURL(env);
  if (!url) return Response.json({ error: "unavailable" }, { status: 503 });
  if (
    !["audio/webm", "audio/ogg", "audio/mp4"].includes(mime) ||
    !["zh", "en"].includes(lang) ||
    !input.byteLength ||
    input.byteLength > 2000000
  )
    return Response.json({ error: "audio" }, { status: 400 });
  const form = new FormData();
  form.append("model", env.DRAW_SPEECH_MODEL!);
  form.append("language", lang);
  form.append(
    "file",
    new Blob([new Uint8Array(input)], { type: mime }),
    "clip." + mime.split("/")[1],
  );
  try {
    const r = await transport(url, {
      method: "POST",
      body: form,
      redirect: "error",
      signal: AbortSignal.timeout(25000),
      headers: env.DRAW_SPEECH_KEY
        ? { authorization: "Bearer " + env.DRAW_SPEECH_KEY }
        : {},
    });
    if (!r.ok) throw Error();
    const { text } = (await r.json()) as { text: unknown };
    if (
      typeof text !== "string" ||
      !text.trim() ||
      text.length > 100 ||
      /[<>]/.test(text)
    )
      throw Error();
    return Response.json({ text: text.trim() });
  } catch {
    return Response.json({ error: "speech_unavailable" }, { status: 502 });
  }
}
