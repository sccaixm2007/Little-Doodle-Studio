import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { hoops, pets, shirts, starter, localHoops } from "../lib/hoops.ts";
import { validate } from "../lib/plan.ts";
import { menu, route } from "../lib/router.ts";
import { voiceURL, transcribe } from "../lib/voice.ts";
import { home } from "../scripts/home.mjs";

const env = {
  DRAW_ENABLE_OPENAI: "yes",
  DRAW_API_KEY: "test-cloud-only",
  DRAW_MODEL: "gpt-test",
  DRAW_LOCAL_MODELS: "small,large",
  DRAW_LOCAL_BASE_URL: "http://127.0.0.1:8000/v1",
};
const idea = {
  backend: "local:small",
  idea: "a bunny playing basketball",
  style: 0,
  level: 0,
};
const post = (body, origin = "http://localhost:4317") =>
  new Request("http://localhost:4317/api/plan", {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: JSON.stringify(body),
  });
const reply = (data) =>
  Response.json({ choices: [{ message: { content: JSON.stringify(data) } }] });
test("648 supported basketball combinations validate across levels and styles", () => {
  const variants = new Set();
  for (const animal of Object.keys(pets))
    for (const side of ["right", "left"])
      for (const shirt of Object.keys(shirts))
        for (let style = 0; style < 9; style++)
          for (let level = 0; level < 3; level++) {
            const p = validate(
              hoops({ scene: "hoops", animal, shirt, side }, level, style),
            );
            assert(p.steps.at(-1).paint);
            variants.add([p.id, level, style].join("/"));
          }
  assert.equal(variants.size, 648);
  assert.throws(() => hoops({ ...starter, animal: "other" }));
  assert.throws(() => hoops({ ...starter, side: "diagonal" }));
});
test("The public model list is opt-in, with no endpoints or keys", () => {
  assert.deepEqual(menu({}), []);
  assert.deepEqual(
    menu({ ...env, DRAW_ENABLE_OPENAI: "no" }).map((v) => v.id),
    ["local:small", "local:large"],
  );
  assert.doesNotMatch(
    JSON.stringify(menu({ ...env, DRAW_LOCAL_KEY: "local-secret" })),
    /local-secret|test-cloud-only|127.0.0.1/,
  );
  for (const u of [
    "http://example.com/v1",
    "file:///tmp/v1",
    "https://api.openai.com/v1",
    "http://guest@localhost/v1",
    "http://localhost/v1?secret=x",
  ])
    assert(
      !menu({ ...env, DRAW_LOCAL_BASE_URL: u }).some((v) => v.kind === "local"),
    );
});
test("A self-hosted model gets only the requested topic and no cloud credentials", async () => {
  let captured;
  const r = await route(post(idea), env, async (url, init) => {
    captured = { url, init };
    return reply(starter);
  });
  assert.equal(r.status, 200);
  assert.equal(captured.url, "http://127.0.0.1:8000/v1/chat/completions");
  assert.equal(captured.init.redirect, "error");
  assert.equal(captured.init.headers.Authorization, undefined);
  const body = JSON.parse(captured.init.body);
  assert.equal(body.model, "small");
  assert.deepEqual(JSON.parse(body.messages[1].content), {
    subject: idea.idea,
  });
  assert.equal(body.response_format, undefined);
  assert.deepEqual(
    validate(await r.json()),
    JSON.parse(JSON.stringify(hoops(starter, 0, 0))),
  );
});
test("A local failure must not fall back to cloud, even with both configured", async () => {
  let urls = [];
  const result = await route(post(idea), env, async (url) => {
    urls.push(url);
    throw Error("offline");
  });
  assert.deepEqual(urls, ["http://127.0.0.1:8000/v1/chat/completions"]);
  assert.equal(result.status, 502);
  let n = 0;
  const failed = await route(post(idea), env, async (url) => {
    urls.push(url);
    n++;
    return reply({ ...starter, animal: "unknown" });
  });
  assert.equal(failed.status, 422);
  assert.equal(n, 2);
  assert.equal(new Set(urls).size, 1);
});
test("Do not forward arbitrary hosts, unknown IDs, personal details, cross-origin or cloud pictures", async () => {
  let n = 0;
  const stub = async () => {
    n++;
    return reply(starter);
  };
  for (const input of [
    { ...idea, baseURL: "https://example.org" },
    { ...idea, backend: "offline" },
    { ...idea, backend: "bad" },
    { ...idea, idea: "my name is Alex" },
    { ...idea, idea: "我叫小明" },
    { backend: "openai:gpt-test", picture: "pretend" },
  ]) {
    assert(!(await route(post(input), env, stub)).ok);
  }
  assert.equal(
    (await route(post(idea, "http://example.org"), env, stub)).status,
    403,
  );
  assert.equal(n, 0);
});
test("The cloud endpoint is fixed and never uses local credentials", async () => {
  let captured;
  const res = await route(
    post({ ...idea, backend: "openai:gpt-test" }),
    { ...env, DRAW_LOCAL_KEY: "test-local-only" },
    async (url, init) => {
      captured = { url, init };
      return reply(starter);
    },
  );
  assert.equal(res.status, 200);
  assert.equal(captured.url, "https://api.openai.com/v1/chat/completions");
  assert.equal(captured.init.headers.Authorization, "Bearer test-cloud-only");
  assert.equal(JSON.parse(captured.init.body).store, false);
});
test("Local speech service has its own allowlist, size limit and credential", async () => {
  const local = {
    ...env,
    DRAW_SPEECH_BASE_URL: "http://127.0.0.1:8178/v1",
    DRAW_SPEECH_MODEL: "test-transcribe",
  };
  assert(!voiceURL(env));
  assert(
    !voiceURL({ ...local, DRAW_SPEECH_BASE_URL: "https://api.openai.com/v1" }),
  );
  let captured;
  const transport = async (url, init) => {
    captured = { url, init };
    return Response.json({ text: "  小兔打篮球 " });
  };
  for (const b of [new Uint8Array(), new Uint8Array(2000001)])
    assert.equal(
      (await transcribe(b, "audio/webm", "zh", local, transport)).status,
      400,
    );
  assert(!captured);
  const r = await transcribe(
    new Uint8Array([1, 2, 3]),
    "audio/webm",
    "zh",
    local,
    transport,
  );
  assert.equal(captured.url, "http://127.0.0.1:8178/v1/audio/transcriptions");
  assert(!captured.init.headers.authorization);
  assert.equal(captured.init.body.get("language"), "zh");
  assert.equal((await r.json()).text, "小兔打篮球");
});
test("Private server uses real local HTTP with a deterministic protocol fixture", async (t) => {
  const serve = async (server) => {
    await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
    t.after(() => {
      server.closeAllConnections();
      server.close();
    });
    return "http://127.0.0.1:" + server.address().port;
  };
  const stub = await serve(
    createServer(async (req, res) => {
      let a = "";
      for await (const buf of req) a += buf;
      const data = JSON.parse(a);
      const content = data.messages[1].content.includes("readiness")
        ? { ready: true }
        : starter;
      res.end(
        JSON.stringify({
          choices: [{ message: { content: JSON.stringify(content) } }],
        }),
      );
    }),
  );
  const url = await serve(
    home({
      ...env,
      DRAW_LOCAL_BASE_URL: stub + "/v1",
      STUDIO_DAILY_LIMIT: "2",
    }),
  );
  assert.match(await (await fetch(url)).text(), /name="doodle-home"/);
  const submit = async (input) =>
    fetch(url + "/api/plan", {
      method: "POST",
      headers: { origin: url, "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  assert.equal(
    (await (await submit({ probe: true, backend: idea.backend })).json()).ready,
    true,
  );
  assert.equal((await (await submit(idea)).json()).steps.length, 8);
  assert.equal((await submit(idea)).status, 429);
  assert.equal((await fetch(url + "/.dev.vars")).status, 404);
});

test("Offline phrases preserve the jersey, animal and ball side; an unrelated request is never the basketball shortcut", async () => {
  const expected = {
    scene: "hoops",
    animal: "cat",
    shirt: "blue",
    side: "left",
  };
  assert.deepEqual(
    localHoops("我想画一只穿蓝色球衣的小猫打篮球，球在左边。"),
    expected,
  );
  assert.deepEqual(
    localHoops(
      "Draw a kitten in a blue jersey dribbling a basketball on the left",
    ),
    expected,
  );
  assert.equal(localHoops("一只穿鞋的猫打篮球"), undefined);
  for (const input of [
    "a dolphin in the sea",
    "a bear playing basketball",
    "熊猫打篮球",
    "a bunny in a blue jersey playing basketball",
  ]) {
    const r = await route(post({ ...idea, idea: input }), env, async () =>
      reply(starter),
    );
    assert.equal(r.status, 422);
  }
});

test("A skateboard proposal stays optional and never silently replaces the original character", async () => {
  const { matchLesson, makePlan } = await import("../lib/planner.ts");
  const { lessons } = await import("../lib/lessons.ts");
  const { needsOriginalSubject, mentionsSkateboard } =
    await import("../lib/lesson-input.ts");
  const topic = "黄色皮卡丘踩着蓝色的滑板，带着墨镜";
  assert.equal(matchLesson(topic, lessons), undefined);
  assert.equal(needsOriginalSubject(topic), true);
  assert.equal(needsOriginalSubject("PIKACHU on a board"), true);
  assert.equal(needsOriginalSubject("a yellow duck on a skateboard"), false);
  assert.equal(mentionsSkateboard(topic), true);
  assert.equal(mentionsSkateboard("小猫骑滑板车"), false);
  const duck = matchLesson("滑板小黄鸭", lessons);
  const lesson = validate(makePlan(duck, 0, 0));
  assert.equal(lesson.steps.length, 8);
  assert(lesson.steps[7].paint);
  for (const color of ["#ffda46", "#252842", "#339bff"])
    assert(
      lesson.steps.flatMap((g) => g.strokes).some((s) => s.fill === color),
    );
  let calls = 0;
  const res = await route(post({ ...idea, idea: topic }), env, async () => {
    calls++;
    return reply(starter);
  });
  assert.equal(calls, 0);
  assert.equal(res.status, 422);
  assert.equal((await res.json()).error, "topic_unavailable");
});
test("An explicit model decline is distinct from a broken lesson and is never retried", async () => {
  let n = 0;
  const res = await route(post(idea), env, async () => {
    n++;
    return reply({ decline: true });
  });
  assert.equal(n, 1);
  assert.equal(res.status, 422);
  assert.deepEqual(await res.json(), { error: "topic_unavailable" });
});
