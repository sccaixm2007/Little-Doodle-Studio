import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { menu, route } from "../lib/router.ts";
import { lessonSchema, assistantText } from "../lib/astra.ts";
import { validate } from "../lib/plan.ts";
import { starter } from "../lib/hoops.ts";

const model = "gpt-6.3-astra",
  backend = "openai:" + model;
const example = parseEnv(
  readFileSync(new URL("../.dev.vars.example", import.meta.url), "utf8"),
);
const env = { DRAW_ENABLE_OPENAI: "yes", DRAW_API_KEY: "fixture-cloud-only" };
const plan = {
  backend,
  idea: "a bunny playing basketball",
  level: 0,
  style: 0,
};
const post = (data) =>
  new Request("http://localhost:4317/api/plan", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      origin: "http://localhost:4317",
    },
    body: JSON.stringify(data),
  });
const message = (data) => ({
  status: "completed",
  output: [
    { type: "reasoning", summary: [] },
    {
      type: "message",
      role: "assistant",
      status: "completed",
      content: [{ type: "output_text", text: JSON.stringify(data) }],
    },
  ],
});
const reply = (data) => Response.json(message(data));
test("Astra High is opt-in, with a server preset and no secret in the menu", () => {
  assert.equal(example.DRAW_MODEL.split(",")[0], model);
  assert.deepEqual(menu(example), []);
  assert.deepEqual(menu({ ...env, DRAW_ENABLE_OPENAI: "no" }), []);
  assert.deepEqual(menu({ ...env, DRAW_API_KEY: " " }), []);
  const entry = (effort, label, suffix = "") => ({
    id: backend + suffix,
    kind: "openai",
    model,
    vision: false,
    effort,
    label,
  });
  assert.deepEqual(menu(env), [
    entry("high", "Astra High"),
    entry("medium", "Astra Medium", "@medium"),
    entry("low", "Astra Light", "@low"),
  ]);
  assert.deepEqual(menu({ ...env, DRAW_EFFORTS: "high" }), [
    entry("high", "Astra High"),
  ]);
  assert.deepEqual(
    menu({ ...example, ...env }).map((v) => v.label),
    [
      "Astra High", "Astra Medium", "Astra Light",
      "Sol High", "Sol Medium", "Sol Light",
      "Luna High", "Luna Medium", "Luna Light",
    ],
  );
  assert.equal(JSON.stringify(menu({ ...example, ...env })).includes("fixture"), false);
  assert.equal(
    menu({ ...env, DRAW_MODEL: "gpt-5.4-mini" })[0].effort,
    undefined,
  );
});
test("Astra receives only the topic, constraints, strict JSON schema and high effort", async () => {
  const calls = [];
  const res = await route(post(plan), env, async (url, init) => {
    calls.push({ url, init });
    return reply({ lesson: starter });
  });
  assert.equal(calls.length, 1);
  const { url, init } = calls[0];
  assert.equal(url, "https://api.openai.com/v1/responses");
  assert.equal(init.headers.Authorization, "Bearer fixture-cloud-only");
  assert.equal(init.redirect, "error");
  const data = JSON.parse(init.body);
  assert.deepEqual(data.reasoning, { effort: "high" });
  assert.equal(data.model, model);
  assert.equal(data.store, false);
  assert.equal(data.max_output_tokens, 12000);
  assert.equal(data.text.format.strict, true);
  assert.equal(data.text.format.type, "json_schema");
  assert.deepEqual(data.text.format.schema, lessonSchema(0, 0));
  assert.deepEqual(JSON.parse(data.input), { subject: plan.idea });
  for (const key of [
    "messages",
    "response_format",
    "tools",
    "previous_response_id",
    "temperature",
  ])
    assert(!(key in data));
  assert.equal(res.status, 200);
  const lesson = validate(await res.json());
  assert.equal(lesson.steps.length, 8);
  assert.equal(lesson.name[1], "小兔打篮球");
});
test("The probe uses the configured Astra, a fixed input and its own small response shape", async () => {
  let request;
  const res = await route(
    post({ backend, probe: true }),
    env,
    async (url, init) => {
      request = JSON.parse(init.body);
      return reply({ ready: true });
    },
  );
  assert.deepEqual(await res.json(), { ready: true });
  assert.equal(request.input, "Return the readiness test JSON.");
  assert.equal(request.reasoning.effort, "high");
  assert.equal(request.text.format.name, "connection_check");
  assert.deepEqual(request.text.format.schema.required, ["ready"]);
  assert.equal(request.max_output_tokens, 1024);
});
test("Full lesson follows validation, a malformed path gets only one repair on Astra", async () => {
  const owl = JSON.parse(
    readFileSync(new URL("../docs/owl.json", import.meta.url), "utf8"),
  );
  owl.id = "lesson";
  owl.steps[0].strokes.push(...owl.steps.splice(1, 1)[0].strokes);
  for (const step of owl.steps) {
    step.paint = !!step.paint;
    for (const s of step.strokes) {
      s.ink ??= "#402e39";
      s.guide = false;
      s.z ??= 0;
      s.w = Math.max(2, s.w ?? 4);
    }
  }
  const bad = structuredClone(owl);
  bad.steps[0].strokes[0].d = "M100 100 L500 150";
  const requests = [];
  const res = await route(
    post({ ...plan, idea: "a wide-eyed little owl" }),
    env,
    async (url, init) => {
      requests.push({ url, body: JSON.parse(init.body) });
      return reply({ lesson: requests.length === 1 ? bad : owl });
    },
  );
  assert.equal(requests.length, 2);
  assert(
    requests.every(
      (x) =>
        x.url === "https://api.openai.com/v1/responses" &&
        x.body.model === model,
    ),
  );
  assert.match(requests[1].body.instructions, /Outside page/);
  assert.deepEqual(validate(await res.json()), owl);
});
test("Truncation, refusal, timeouts, access errors and quotas fail closed without paid retries", async () => {
  const refusal = message({});
  refusal.output[1].content = [{ type: "refusal", refusal: "private text" }];
  for (const [failure, status, code] of [
    [
      () =>
        Response.json({
          ...message({ lesson: starter }),
          status: "incomplete",
        }),
      502,
      "astra_incomplete",
    ],
    [() => Response.json(refusal), 422, "astra_refusal"],
    [() => new Response("private text", { status: 403 }), 502, "astra_access"],
    [() => new Response("private text", { status: 429 }), 502, "astra_quota"],
    [
      () => {
        throw new DOMException("expired", "TimeoutError");
      },
      504,
      "astra_timeout",
    ],
    [() => new Response("private text", { status: 400 }), 502, "astra_schema"],
  ]) {
    let n = 0;
    const res = await route(post(plan), env, async () => {
      n++;
      return failure();
    });
    assert.equal(n, 1);
    assert.equal(res.status, status);
    assert.deepEqual(await res.json(), { error: code });
  }
  assert.throws(() =>
    assistantText(JSON.stringify({ status: "completed", output: [] })),
  );
});
test("A local endpoint called gpt-6.3-astra keeps its own Chat Completions protocol", async () => {
  const local = {
    ...env,
    DRAW_LOCAL_MODELS: model,
    DRAW_LOCAL_KEY: "fixture-lan",
  };
  let upstream;
  const res = await route(
    post({ ...plan, backend: "local:" + model }),
    local,
    async (url, init) => {
      upstream = { url, init };
      return Response.json({
        choices: [{ message: { content: JSON.stringify(starter) } }],
      });
    },
  );
  assert(res.ok);
  assert.equal(upstream.url, "http://127.0.0.1:8000/v1/chat/completions");
  assert.equal(upstream.init.headers.Authorization, "Bearer fixture-lan");
  const req = JSON.parse(upstream.init.body);
  assert(req.messages);
  assert(!req.reasoning);
  assert(!req.text);
  assert.equal(menu(local)[0].effort, undefined);
});
test("Client cannot override Astra settings, attach a picture or opt into clouds", async () => {
  let n = 0;
  const send = async () => {
    n++;
    return reply({ lesson: starter });
  };
  for (const body of [
    { ...plan, reasoning: { effort: "max" } },
    { ...plan, model: "fake" },
    { ...plan, picture: "image" },
    { ...plan, base_url: "http://example.org" },
  ]) {
    assert(!(await route(post(body), env, send)).ok);
  }
  assert.equal((await route(post(plan), example, send)).status, 503);
  assert.equal(n, 0);
});
test("Strict lesson shapes are bounded at all 27 level and style settings", () => {
  function check(schema) {
    if (schema.type === "object") {
      assert.equal(schema.additionalProperties, false);
      assert.deepEqual(schema.required, Object.keys(schema.properties));
      Object.values(schema.properties).forEach(check);
    }
    if (schema.items) check(schema.items);
    if (schema.anyOf) schema.anyOf.forEach(check);
  }
  for (let level = 0; level < 3; level++)
    for (let style = 0; style < 9; style++) {
      const schema = lessonSchema(level, style);
      check(schema);
      const p = schema.properties.lesson.anyOf[0].properties;
      assert.equal(p.steps.minItems, [7, 10, 17][level]);
      assert.equal(p.steps.maxItems, p.steps.minItems);
      assert.equal(p.style.enum[0], style);
      assert.equal(p.level.enum[0], level);
    }
});

test("Each tier sends its own model and reasoning effort", async () => {
  const sent = [];
  const send = async (url, init) => {
    sent.push(JSON.parse(init.body));
    return reply({ ready: true });
  };
  const e = { ...env, DRAW_MODEL: "gpt-6.3-astra,gpt-6.2-sol,gpt-6-luna" };
  for (const id of [
    "openai:gpt-6.2-sol@low",
    "openai:gpt-6-luna@medium",
    "openai:gpt-6.3-astra",
  ])
    assert((await route(post({ backend: id, probe: true }), e, send)).ok);
  assert.deepEqual(
    sent.map((b) => [b.model, b.reasoning.effort]),
    [
      ["gpt-6.2-sol", "low"],
      ["gpt-6-luna", "medium"],
      ["gpt-6.3-astra", "high"],
    ],
  );
  assert.equal(
    (await route(post({ backend: "openai:gpt-6.2-sol@max", probe: true }), e, send)).status,
    503,
  );
});
