// The cloud preset is selected exclusively by the server. A model on a LAN
// may have the same name without supporting the Responses API.
export const ASTRA_MODEL = "gpt-6.3-astra";
export const ASTRA_EFFORT = "high";
// Light, Medium and High in the parent menu map to these reasoning efforts.
export const EFFORTS = ["low", "medium", "high"] as const;
export type Effort = (typeof EFFORTS)[number];
export const EFFORT_LABEL: Record<Effort, string> = {
  low: "Light",
  medium: "Medium",
  high: "High",
};
const RESPONSES = /^gpt-6(?:\.\d+)?-(astra|sol|luna|terra)(?:-\d{4}-\d{2}-\d{2})?$/;

// Astra, Sol, Luna and Terra use the Responses API with reasoning effort and
// strict lesson JSON. Other OpenAI model IDs keep Chat Completions.
export function usesAstra(model: string) {
  return RESPONSES.test(model);
}
// "gpt-6.2-sol" -> "Sol"
export function family(model: string) {
  const f = RESPONSES.exec(model)?.[1] || "";
  return f.charAt(0).toUpperCase() + f.slice(1);
}

const obj = (properties: Record<string, unknown>) => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});
const labels = {
  type: "array",
  description:
    "Exactly two short strings in order, English then Simplified Chinese.",
  minItems: 2,
  maxItems: 2,
  items: { type: "string" },
};
const oneOf = (...values: string[]) => ({ type: "string", enum: values });
const numberId = (n: number) => ({ type: "integer", enum: [n] });
const stroke = obj({
  d: {
    type: "string",
    description: "One continuous SVG path using M, L, Q, C, Z.",
  },
  fill: { type: "string", pattern: "^(none|#[0-9A-Fa-f]{6})$" },
  ink: { type: "string", pattern: "^#[0-9A-Fa-f]{6}$" },
  w: { type: "number", minimum: 2, maximum: 6 },
  z: { type: "integer", minimum: -3, maximum: 3 },
  guide: { type: "boolean" },
});
const hoops = obj({
  scene: oneOf("hoops"),
  animal: oneOf("bunny", "bear", "cat"),
  shirt: oneOf("coral", "mint", "purple", "blue"),
  side: oneOf("left", "right"),
});
const check = obj({ ready: { type: "boolean" } });
export const ASTRA_STEPS = [7, 10, 17] as const;

export function lessonSchema(level: number, style: number) {
  const count = ASTRA_STEPS[level];
  const plan = obj({
    version: numberId(1),
    id: oneOf("lesson"),
    level: numberId(level),
    style: numberId(style),
    category: { type: "integer", minimum: 1, maximum: 5 },
    name: labels,
    steps: {
      type: "array",
      minItems: count,
      maxItems: count,
      items: obj({
        say: labels,
        strokes: { type: "array", items: stroke, maxItems: 4 },
        paint: { type: "boolean" },
      }),
    },
  });
  // Only nested unions are supported by strict Structured Outputs.
  return obj({
    lesson: {
      anyOf: [plan, hoops, obj({ decline: { type: "boolean", enum: [true] } })],
    },
  });
}

export function astraBody(
  model: string,
  instructions: string,
  input: string,
  options?: { level: number; style: number },
  effort: Effort = ASTRA_EFFORT,
) {
  return {
    model,
    instructions,
    input,
    store: false,
    reasoning: { effort },
    max_output_tokens: options ? [12000, 16000, 24000][options.level] : 1024,
    text: {
      format: {
        type: "json_schema",
        strict: true,
        name: options ? "drawing_lesson" : "connection_check",
        schema: options ? lessonSchema(options.level, options.style) : check,
      },
    },
  };
}

export class AstraFailure extends Error {
  constructor(
    code:
      "access" | "quota" | "schema" | "incomplete" | "refusal" | "unavailable",
  ) {
    super("astra_" + code);
  }
}

type Part = { type: string; text?: string };
type Item = { type: string; role?: string; status?: string; content?: Part[] };

// Read only completed assistant messages. Never return provider diagnostics,
// reasoning items, or partial lesson data to the child.
export function assistantText(raw: string) {
  const r = JSON.parse(raw) as { status?: string; output?: Item[] };
  if (r.status === "incomplete") throw new AstraFailure("incomplete");
  if (r.status !== "completed" || !Array.isArray(r.output))
    throw new AstraFailure("unavailable");
  const parts: string[] = [];
  for (const item of r.output) {
    if (item.type !== "message" || item.role !== "assistant") continue;
    if (item.status && item.status !== "completed")
      throw new AstraFailure("incomplete");
    for (const part of item.content || []) {
      if (part.type === "refusal") throw new AstraFailure("refusal");
      if (part.type === "output_text" && typeof part.text === "string")
        parts.push(part.text);
    }
  }
  const text = parts.join("").trim();
  if (!text || text.length > 160000) throw new AstraFailure("unavailable");
  return text;
}
