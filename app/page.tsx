"use client";
import { useState, useEffect, useMemo, useRef } from "react";
import {
  BookOpen,
  Image as Gallery,
  Globe2,
  ChevronDown,
  ChevronRight,
  Palette,
  ChartNoAxesColumnIncreasing,
  Dices,
  Sparkles,
  Heart,
  Search,
  PawPrint,
  WandSparkles,
  IceCreamCone,
  Leaf,
  LayoutGrid,
  Clock3,
  Sun,
  Moon,
  Settings as Gear,
  Check,
  History,
  X,
  Upload,
  Trash2,
  Download,
  LoaderCircle,
  PencilLine,
  House,
  Layers,
  Gift,
  LogOut,
} from "lucide-react";
import { needsOriginalSubject, mentionsSkateboard } from "../lib/lesson-input";
import { Art, Avatar, HeroOwl, ToolsArt } from "./art";
import { Choice, Modal } from "./common";
import { lessons } from "../lib/lessons";
import { validate, levels, styles, categories, type Plan } from "../lib/plan";
import { makePlan, matchLesson } from "../lib/planner";
import {
  defaults,
  profile,
  today,
  allDrawings,
  removeDrawing,
  exportPlan,
  type Profile,
  type Settings,
  type Saved,
} from "../lib/storage";
import { Login } from "./login";
import { legacy, people } from "../lib/accounts";
import { Microphone } from "./dictation";
import {
  Sources,
  astraMessage,
  StarterButton,
  Preview,
  previewFor,
  type Draft,
} from "./studio-tools";
import { hoops, starter, localHoops, type Hoops } from "../lib/hoops";
import type { PublicChoice } from "../lib/router";
import { Classroom } from "./classroom";
const catalog = [1, 2, 3, 4, 0, ...lessons.map((_, i) => i).slice(5)].map(
  (i) => lessons[i],
);
const icons = [
  LayoutGrid,
  PawPrint,
  WandSparkles,
  IceCreamCone,
  Leaf,
  Gift,
  Heart,
];
const cats = [
  "#7956e8",
  "#ee8749",
  "#9666e7",
  "#ee6a87",
  "#46ad74",
  "#478ee4",
  "#f3618b",
];
const standalone =
  typeof document !== "undefined" &&
  !!document.querySelector("meta[name=doodle-offline]");
const KEY = "doodle-v1";
const blank = profile();
export default function Studio() {
  const [cfg, set] = useState(defaults),
    [ready, setReady] = useState(false),
    [page, view] = useState(0),
    [cat, filter] = useState(0),
    [search, find] = useState(""),
    [idea, type] = useState(""),
    [panel, show] = useState(""),
    [message, tell] = useState(""),
    [current, open] = useState<Plan>(),
    [initial, restore] = useState<Saved>(),
    [art, showArt] = useState<Saved[]>([]),
    [which, who] = useState(0),
    [busy, wait] = useState(false),
    [speech, setSpeech] = useState(false),
    [services, connect] = useState<PublicChoice[]>([]),
    [preview, setPreview] = useState<Draft>(),
    request = useRef<AbortController | null>(null),
    [answer, enter] = useState(""),
    [prompt, setPrompt] = useState([6, 7]),
    [focus, focusOn] = useState(false),
    [error, warn] = useState(""),
    [challenge, choose] = useState(0),
    [loginLang, setLoginLang] = useState(() =>
      typeof navigator !== "undefined" && /^zh/i.test(navigator.language) ? 1 : 0,
    );
  const user = cfg.child,
    me = cfg.profiles[user] || blank,
    lang = cfg.signed ? me.lang : loginLang,
    name = cfg.accounts[user]?.name || "";
  const t = (a: string, b: string) => (lang ? b : a);
  const service = services.find((v) => v.id === cfg.backend);
  const online = !!service;
  function openParents() {
    enter("");
    who(user);
    setPrompt([
      Math.floor(Math.random() * 12) + 11,
      Math.floor(Math.random() * 8) + 5,
    ]);
    show("gate");
  }
  function update(v: Partial<Settings>) {
    set((prev) => ({ ...prev, ...v }));
  }
  function pref(v: Partial<Profile>) {
    set((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p, i) =>
        i === prev.child ? { ...p, ...v } : p,
      ),
    }));
  }
  const kids = people(cfg.accounts),
    whichName = cfg.accounts[which]?.name || "";
  function signOut() {
    setLoginLang(me.lang);
    close();
    nav(0);
    update({ signed: false });
  }
  function refresh() {
    allDrawings()
      .then((a) => showArt(a.sort((a, b) => b.at - a.at)))
      .catch(() =>
        tell(
          t(
            "Local storage is unavailable. Download a PNG to keep your drawing.",
            "本机无法保存，请下载 PNG 保留画作。",
          ),
        ),
      );
  }
  async function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved?.profiles) {
        saved.custom = (saved.custom || []).map(validate);
        if (!saved.accounts) {
          // Saved before accounts existed: two fixed children, no passwords.
          const drawn = await allDrawings().catch(() => [] as Saved[]);
          saved.accounts = legacy(
            [0, 1].map((i) => {
              const p = saved.profiles[i];
              return (
                !!(p?.done?.length || p?.stars?.length || p?.recent?.length) ||
                drawn.some((a) => a.child === i)
              );
            }),
          );
          saved.signed = false;
        }
        set({ ...defaults, ...saved });
        setLoginLang(saved.profiles[saved.child]?.lang ?? loginLang);
      }
    } catch {
      tell("Could not load local settings.");
    }
    setReady(true);
  }
  useEffect(() => {
    choose(Math.floor(Date.parse(today()) / 86400000) % catalog.length);
    load();
    refresh();
    if (
      location.protocol !== "file:" &&
      !document.querySelector("meta[name=doodle-offline]")
    )
      fetch("/api/plan")
        .then((r) => r.json())
        .then((v) => {
          const data = v as { backends?: PublicChoice[]; speech?: boolean };
          connect(data.backends || []);
          setSpeech(data.speech === true);
        })
        .catch(() => {});
  }, []);
  useEffect(() => {
    if (!ready) return;
    document.documentElement.dataset.theme = cfg.dark ? "dark" : "light";
    document.documentElement.lang = lang ? "zh-CN" : "en";
    try {
      localStorage.setItem(KEY, JSON.stringify(cfg));
    } catch {
      tell(
        t(
          "Storage full. Export your lesson JSON.",
          "存储已满，请导出课程 JSON。",
        ),
      );
    }
  }, [cfg, ready]);
  useEffect(() => {
    if (message) {
      const id = setTimeout(() => tell(""), 3600);
      return () => clearTimeout(id);
    }
  }, [message]);
  const plans = useMemo(
    () => [
      ...cfg.custom,
      ...catalog.map((l) => makePlan(l, me.level, me.style)),
    ],
    [cfg.custom, me.level, me.style],
  );
  const byId = (s: string) => plans.find((p) => p.id === s);
  const selected = (
    cat === 7 ? (me.recent.map(byId).filter(Boolean) as Plan[]) : plans
  ).filter(
    (p) =>
      (cat === 0 ||
        cat === 7 ||
        (cat === 6 ? me.stars.includes(p.id) : p.category === cat)) &&
      (!search.trim() ||
        [
          ...p.name,
          p.id,
          ...(lessons.find((l) => l.id === p.id)?.aliases || []),
        ]
          .join(" ")
          .toLowerCase()
          .includes(search.toLowerCase().trim())),
  );
  const nav = (i: number) => {
    view(i);
    filter(0);
    find("");
    type("");
    warn("");
    open(undefined);
    restore(undefined);
    show("");
    refresh();
    window.scrollTo(0, 0);
  };
  function begin(p: Plan, saved?: Saved) {
    setPreview(undefined);
    pref({
      recent: [p.id, ...me.recent.filter((s) => s !== p.id)].slice(0, 30),
    });
    restore(saved);
    open(p);
    show("");
    warn("");
    window.scrollTo(0, 0);
  }
  function star(id: string) {
    pref({
      stars: me.stars.includes(id)
        ? me.stars.filter((s) => s !== id)
        : [...me.stars, id],
    });
  }
  function add(p: Plan) {
    const custom = { ...validate(p), id: "custom-" + crypto.randomUUID() };
    update({ custom: [custom, ...cfg.custom] });
    return custom;
  }
  const usage = cfg.usage.date === today() ? cfg.usage.count : 0;
  function propose(plan: Plan, origin: string, fresh = false) {
    setPreview(previewFor(validate(plan), origin, fresh));
    show("preview");
  }
  const builtIn = t("Built-in", "内置课程");
  function startTemplate(opts: Hoops) {
    propose(
      hoops(opts, me.level, me.style),
      t("Local template", "本地模板"),
      true,
    );
  }
  function startPreview(p: Plan) {
    if (!preview?.fresh) {
      begin(p);
      return;
    }
    const cached = cfg.custom.find(
      (c) =>
        c.level === p.level &&
        c.style === p.style &&
        JSON.stringify(c.steps) === JSON.stringify(p.steps) &&
        c.name[0] === p.name[0],
    );
    begin(cached || add(p));
  }
  async function generate(approved = false) {
    if (!idea.trim()) {
      propose(byId("owl")!, builtIn);
      return;
    }
    if (needsOriginalSubject(idea)) {
      warn("");
      show("originalIdea");
      return;
    }
    const match = !service && localHoops(idea);
    if (match) {
      startTemplate(match);
      return;
    }
    const found = matchLesson(idea, lessons);
    const local = found
      ? byId(found.id)
      : cfg.custom.find((p) =>
          p.name.some((n) => idea.trim().toLowerCase() === n.toLowerCase()),
        );
    if (
      local &&
      (found ||
        !online ||
        (local.style === me.style && local.level === me.level))
    ) {
      propose(local, found ? builtIn : t("Saved lesson", "已保存课程"));
      return;
    }
    if (!online) {
      warn("");
      show("offlineMiss");
      return;
    }
    if (usage >= cfg.limit) {
      warn(
        t(
          "Today’s AI limit is reached. Choose any of the lessons below.",
          "今天的 AI 次数用完了，仍可以选下面的课程。",
        ),
      );
      return;
    }
    if (!service) return;
    if (!approved) {
      show("confirmRequest");
      return;
    }
    const ac = new AbortController();
    request.current = ac;
    show("waiting");
    wait(true);
    warn("");
    update({ usage: { date: today(), count: usage + 1 } });
    try {
      const r = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ac.signal,
        body: JSON.stringify({
          backend: service.id,
          idea: idea.trim(),
          style: me.style,
          level: me.level,
        }),
      });
      const data = (await r.json()) as Plan & { error?: string };
      if (ac.signal.aborted) return;
      if (!r.ok) {
        show("");
        if (data.error === "topic_unavailable") {
          warn("");
          show("declinedIdea");
          return;
        }
        const reason = astraMessage(data.error, t);
        if (reason) {
          warn(reason);
          return;
        }
        if (data.error === "private") {
          warn(
            t(
              "Use a drawing idea only. Leave out personal details.",
              "只需要描述画面，请去掉个人信息。",
            ),
          );
          return;
        }
        if (r.status === 429) {
          warn(
            t(
              "The family server has reached its limit.",
              "家庭服务器今日额度已用完。",
            ),
          );
          return;
        }
        if (r.status === 422) {
          warn(
            t(
              "No matching lesson passed the checks. Try a simpler idea.",
              "这次没能生成符合要求的课程，请简化描述。",
            ),
          );
          return;
        }
        throw Error();
      }
      propose(
        data,
        service.kind === "local"
          ? t("Self-hosted", "自托管模型")
          : service.label || "OpenAI",
        true,
      );
    } catch {
      if (ac.signal.aborted) return;
      show("");
      warn(
        t(
          "The selected service could not make this lesson. Nothing was sent to another service.",
          "所选服务当前未能生成课程，没有转到其他服务。可重试或选择内置课程。",
        ),
      );
    } finally {
      if (request.current === ac) {
        request.current = null;
        wait(false);
      }
    }
  }
  const favorites = me.stars;
  const artworks = (child: number) =>
    art.filter((a) => a.child === child && !a.id.startsWith("draft:"));
  const gallery = (child: number) => (
    <div className="gallery">
      {artworks(child).map((a) => (
        <article className="card" key={a.id}>
          <button className="imageBtn" onClick={() => begin(a.plan, a)}>
            <img alt={a.plan.name[lang]} src={a.preview} />
          </button>
          <div className="cardInfo row">
            <div>
              <h3>{a.plan.name[lang]}</h3>
              <small>{new Date(a.at).toLocaleDateString()}</small>
            </div>
            <button
              className="icon"
              aria-label={t("Delete", "删除")}
              onClick={async () => {
                if (
                  confirm(t("Delete this saved drawing?", "删除这幅作品吗？"))
                ) {
                  await removeDrawing(a.id);
                  refresh();
                }
              }}
            >
              <Trash2 size={19} />
            </button>
          </div>
        </article>
      ))}
    </div>
  );
  const close = () => show("");
  const noLesson = ["offlineMiss", "originalIdea", "declinedIdea"].includes(
    panel,
  );
  const suggested =
    noLesson && mentionsSkateboard(idea) ? byId("skater-duck") : undefined;
  const hintText = standalone
    ? t(
        "This offline file searches saved lessons and templates. It can't call an AI model.",
        "这是离线文件，只能查找课程和模板，不会调用 AI。",
      )
    : t(
        "Offline lessons are selected. A grown-up can choose a model in settings.",
        "当前选的是离线课程，家长可在设置里选择模型。",
      );
  const editIdea = () => {
    close();
    requestAnimationFrame(() =>
      document.querySelector<HTMLInputElement>(".idea input")?.focus(),
    );
  };
  const styleChoice = (
    <Choice
      label={t("Style", "风格")}
      icon={<Palette color="#ea7959" size={21} />}
      value={me.style}
      options={styles.map((v) => v[lang])}
      onChange={(style) => pref({ style })}
    />
  );
  const levelChoice = (
    <Choice
      label={t("Difficulty", "难度")}
      icon={
        <ChartNoAxesColumnIncreasing
          size={21}
          strokeWidth={3.8}
          color="#42b88d"
        />
      }
      value={me.level}
      options={levels.map((v) => v[lang])}
      onChange={(level) => pref({ level })}
    />
  );
  const langButton = (
    <button
      className="language"
      aria-label={t("Switch to Chinese", "切换到英文")}
      onClick={() => {
        pref({ lang: 1 - lang });
        warn("");
      }}
    >
      <Globe2 size={20} />
      {lang ? "中文" : "EN"}
    </button>
  );
  const status = !service
    ? t("Offline lessons", "离线课程")
    : service.kind === "local"
      ? t("Self-hosted model", "自托管模型")
      : service.label || "OpenAI";
  const note = message && (
    <div className="toast" role="status">
      {message}
    </div>
  );
  if (!ready) return null;
  if (!cfg.signed || !cfg.accounts[user])
    return (
      <>
        <Login
          accounts={cfg.accounts}
          lang={loginLang}
          setLang={setLoginLang}
          enter={(i) => {
            update({ child: i, signed: true });
            nav(0);
          }}
          save={(i, a, level = 0) => {
            const child = i < 0 ? cfg.accounts.length : i;
            const accounts = [...cfg.accounts],
              profiles = [...cfg.profiles];
            accounts[child] = a;
            profiles[child] ||= profile(level);
            if (i < 0) profiles[child] = { ...profile(level), lang: loginLang };
            update({ accounts, profiles, child, signed: true });
            nav(0);
          }}
        />
        {note}
      </>
    );
  if (current)
    return (
      <>
        <Classroom
          key={current.id}
          {...{
            p: current,
            user,
            name,
            me,
            pref,
            t,
            lang,
            initial,
            tell,
            langButton,
          }}
          backend={service?.id || ""}
          review={!!service?.vision && cfg.allow && usage < cfg.limit}
          onReview={() =>
            update({ usage: { date: today(), count: usage + 1 } })
          }
          home={() => nav(page)}
          saveStar={() => star(current.id)}
          finish={() => {
            pref({ done: Array.from(new Set([...me.done, current.id])) });
          }}
        />
        {note}
      </>
    );
  return (
    <>
      <header>
        <div className="shell headerIn">
          <button className="brand" onClick={() => nav(0)}>
            <img alt="" src="/favicon.svg" />
            <span>
              Little <b>Doodle</b> Studio
            </span>
          </button>
          <nav>
            {[House, BookOpen, Gallery].map((Icon, i) => (
              <button
                key={i}
                className={page === i ? "active" : ""}
                onClick={() => nav(i)}
              >
                <Icon size={20} strokeWidth={2.4} />
                {
                  [
                    t("Home", "首页"),
                    t("Lessons", "课程"),
                    t("My Art", "我的画作"),
                  ][i]
                }
              </button>
            ))}
          </nav>
          <div className="account">
            {langButton}
            <span className="divider" />
            <button
              className="person"
              aria-label={t("Profile and settings", "切换用户与设置")}
              onClick={() => show("profile")}
            >
              <Avatar second={!!(user % 2)} />
              <span>{name}</span>
              <ChevronDown size={17} />
            </button>
          </div>
        </div>
      </header>
      <main className="shell home">
        {page === 0 && (
          <section className="hero">
            <button
              className="owl"
              aria-label={t("Draw Little Owl", "画小猫头鹰")}
              onClick={() => begin(byId("owl")!)}
            >
              <HeroOwl />
            </button>
            <div className="supplies">
              <ToolsArt />
            </div>
            <div className="composer">
              <h1>
                {lang ? "今天你想" : "What would you like to "}
                <em>
                  {lang ? "画" : "draw"}
                  <svg
                    viewBox="0 0 125 16"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 12Q51 0 121 8M41 13Q79 8 103 12"
                      fill="none"
                      stroke="#ffc23b"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </svg>
                </em>
                {lang ? "什么？" : " today?"}
              </h1>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!busy) generate();
                }}
              >
                <div className="idea">
                  <PencilLine size={25} strokeWidth={2.3} color="#8d6ce3" />
                  <input
                    aria-label={t("What to draw", "想画什么")}
                    maxLength={100}
                    value={idea}
                    placeholder={t(
                      "Try “a bunny playing basketball”",
                      "试试“小兔打篮球”",
                    )}
                    onChange={(e) => {
                      type(e.target.value);
                      warn("");
                    }}
                    onFocus={() => focusOn(true)}
                    onBlur={() => focusOn(false)}
                  />
                  <Microphone
                    key={user}
                    t={t}
                    lang={lang}
                    onText={(v) => {
                      type(v);
                      warn("");
                    }}
                    remote={speech && service?.kind === "local"}
                  />
                  <button className="primary" disabled={busy}>
                    {busy ? (
                      <LoaderCircle className="spin" />
                    ) : (
                      <Sparkles size={22} fill="#fff" />
                    )}
                    {busy ? t("Creating…", "生成中…") : t("Preview", "看一看")}
                  </button>
                </div>
                {(error || focus || idea.trim()) && (
                  <div role="status" className="hint">
                    {error ||
                      status +
                        " · " +
                        (online
                          ? t(
                              "Use a short description. Leave out names.",
                              "简单描述主题，请勿填写姓名。",
                            )
                          : t(
                              "Search lessons and templates. AI is off.",
                              "仅查找已有课程和模板，AI 未启用。",
                            ))}
                  </div>
                )}
              </form>
              <div className="options">
                {styleChoice}
                {levelChoice}
                <button
                  className="random"
                  onClick={() => {
                    const p = plans[Math.floor(Math.random() * plans.length)];
                    begin(p);
                  }}
                >
                  <Dices size={21} />
                  {t("Surprise me", "随机画一个")}
                </button>
              </div>
              <div className="v2actions">
                <StarterButton t={t} click={() => startTemplate(starter)} />
                <button
                  className="modeLabel"
                  type="button"
                  onClick={openParents}
                >
                  <Gear size={16} />
                  {status}
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </section>
        )}
        {page !== 2 ? (
          <section className={"library " + (page === 1 ? "separate" : "")}>
            <div className="row sectionHead">
              <h2>
                <svg
                  width="34"
                  height="36"
                  viewBox="0 0 36 36"
                  aria-hidden="true"
                >
                  <path
                    fill="#ffcf45"
                    stroke="#563b42"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                    d="M15 6Q16 3 18 6L22 14L31 16Q34 17 31 20L24 25L25 33L16 28L7 32L9 23L3 16L12 15Z"
                    transform="rotate(-14 17 19)"
                  />
                  <path
                    d="M27 8l4-5m0 9l4-2"
                    fill="none"
                    stroke="#ff9f32"
                    strokeWidth="2.7"
                    strokeLinecap="round"
                  />
                </svg>
                {page
                  ? t("Drawing lessons", "绘画课程")
                  : t("Explore lessons", "探索课程")}
              </h2>
              <button className="daily" onClick={() => show("daily")}>
                <Sun color="#e89516" fill="#ffca38" size={21} />
                {t("Daily challenge", "每日挑战")}
                <ChevronRight size={17} />
              </button>
            </div>
            {page === 1 && (
              <div className="lessonOptions">
                {styleChoice}
                {levelChoice}
                <button
                  className={"choice " + (cat === 7 ? "on" : "")}
                  onClick={() => filter(cat === 7 ? 0 : 7)}
                >
                  <History size={18} />
                  {t("Recent", "最近学习")}
                </button>
                <span>{status}</span>
              </div>
            )}
            <div className="row filters">
              <div className="categories">
                {categories.map((c, i) => {
                  let Icon = icons[i];
                  return (
                    <button
                      key={i}
                      aria-pressed={cat === i}
                      onClick={() => filter(i)}
                      className={cat === i ? "on" : ""}
                    >
                      <Icon
                        size={18}
                        color={cat === i ? "white" : cats[i]}
                        strokeWidth={2.4}
                      />
                      {c[lang]}
                    </button>
                  );
                })}
              </div>
              <label className="search">
                <Search size={19} />
                <input
                  aria-label={t("Search lessons", "搜索课程")}
                  placeholder={t("Search lessons", "搜索课程")}
                  value={search}
                  onChange={(e) => find(e.target.value)}
                />
                {search && (
                  <button aria-label="Clear" onClick={() => find("")}>
                    <X size={17} />
                  </button>
                )}
              </label>
            </div>
            <div className="grid">
              {selected.map((p, i) => {
                const lesson = lessons.find((l) => l.id === p.id),
                  fav = favorites.includes(p.id);
                return (
                  <article className="card" key={p.id}>
                    <button onClick={() => begin(p)} className="lesson">
                      <div
                        className="preview"
                        style={{ backgroundColor: lesson?.bg || "#efe7ff" }}
                      >
                        <Art p={p} card={i} />
                      </div>
                      <div className="cardInfo">
                        <h3>
                          {p.name[lang]}
                          {me.done.includes(p.id) && (
                            <Check size={20} color="#28a977" />
                          )}
                        </h3>
                        <div className="meta">
                          <Layers size={16} />
                          {p.steps.length}
                          {t(" steps", " 步")}
                          <i />
                          <Clock3 size={16} />
                          {Math.ceil(p.steps.length * (1 + p.level * 0.25))}
                          {t(" min", " 分钟")}
                        </div>
                      </div>
                    </button>
                    <button
                      className={"heart " + (fav ? "fav" : "")}
                      aria-label={t("Favorite ", "收藏") + p.name[lang]}
                      aria-pressed={fav}
                      onClick={() => star(p.id)}
                    >
                      <Heart size={20} fill={fav ? "currentColor" : "none"} />
                    </button>
                  </article>
                );
              })}
            </div>
            {!selected.length && (
              <div className="empty">
                <Heart size={34} />
                <h3>
                  {cat === 6
                    ? t(
                        "Tap a heart to keep a lesson here.",
                        "点击爱心就能收藏课程。",
                      )
                    : cat === 7
                      ? t(
                          "Your recent lessons will appear here.",
                          "学过的课程会出现在这里。",
                        )
                      : t("No matching lessons", "未找到匹配课程")}
                </h3>
                <button
                  className="secondary"
                  onClick={() => {
                    filter(0);
                    find("");
                  }}
                >
                  {t("All lessons", "全部课程")}
                </button>
              </div>
            )}
          </section>
        ) : (
          <section className="separate">
            <div className="row sectionHead">
              <h2>
                <Gallery />
                {t("My Art", "我的画作")}
              </h2>
              <button className="secondary" onClick={() => nav(1)}>
                <BookOpen />
                {t("Lessons", "课程")}
              </button>
            </div>
            <p>
              {name} · {me.done.length}
              {t(" lessons completed", " 堂已完成")} ·{" "}
              {t("Saved on this device", "保存在本机")}
            </p>
            {gallery(user)}
            {!artworks(user).length && (
              <div className="empty">
                <div className="mini">
                  <Art p={byId("cat")!} />
                </div>
                <h2>{t("Your gallery is ready!", "你的画廊准备好啦！")}</h2>
                <p>
                  {t(
                    "Tap Save in a lesson to add your first drawing.",
                    "在课堂中点击保存，收藏你的第一幅作品。",
                  )}
                </p>
                <button className="primary" onClick={() => nav(0)}>
                  {t("Pick a lesson", "选择课程")}
                </button>
              </div>
            )}
            {art.some(
              (a) =>
                a.child === user &&
                a.id.startsWith("draft:") &&
                a.marks.length > 0,
            ) && (
              <>
                <h2>{t("Keep drawing", "继续画画")}</h2>
                <div className="options">
                  {art
                    .filter(
                      (a) =>
                        a.child === user &&
                        a.id.startsWith("draft:") &&
                        a.marks.length > 0,
                    )
                    .map((a) => (
                      <button
                        className="choice"
                        key={a.id}
                        onClick={() => begin(a.plan, a)}
                      >
                        {a.plan.name[lang]} · {levels[a.plan.level][lang]} ·{" "}
                        {styles[a.plan.style][lang]}
                      </button>
                    ))}
                </div>
              </>
            )}
          </section>
        )}
        <footer>
          <span>
            {status} · {plans.length} {t("lessons", "门课")}
          </span>
          <button
            onClick={() => {
              enter("");
              who(user);
              setPrompt([
                Math.floor(Math.random() * 12) + 11,
                Math.floor(Math.random() * 8) + 5,
              ]);
              show("gate");
            }}
          >
            <Gear size={18} />
            {t("Parent settings", "家长设置")}
          </button>
        </footer>
      </main>
      {noLesson && (
        <Modal
          title={
            panel === "originalIdea"
              ? t("Try an original character", "换个原创主角吧")
              : panel === "offlineMiss"
                ? t("No offline lesson yet", "离线课里没找到")
                : t("Try another idea", "换个画题试试")
          }
          close={close}
        >
          <div className="stack missingLesson">
            {panel === "originalIdea" && (
              <p>
                {t(
                  "We can't make a step-by-step animation of Pikachu. You can choose an original character instead.",
                  "课堂暂时不能制作皮卡丘的逐笔动画。你可以换一个原创主角。",
                )}
              </p>
            )}
            {panel === "declinedIdea" && (
              <p>
                {t(
                  "The selected model couldn't make a lesson for this topic. Try describing a different character or scene.",
                  "所选模型没有为这个主题生成课程。可以试试其他角色或场景。",
                )}
              </p>
            )}
            {!online && <aside>{hintText}</aside>}
            {online && panel === "originalIdea" && (
              <aside>
                {t(
                  "Your description stayed on this device. No AI request was made.",
                  "描述留在本机，没有发送给模型，也没有消耗额度。",
                )}
              </aside>
            )}
            {suggested && (
              <div className="duckOption">
                <div className="previewArt">
                  <Art p={suggested} />
                </div>
                <b>
                  {t("Another idea · Skateboard Duck", "另一节课 · 滑板小黄鸭")}
                </b>
                <small>
                  {t(
                    "Yellow duck, blue skateboard and sunglasses",
                    "黄色的小鸭、蓝色滑板和墨镜",
                  )}{" "}
                  · {suggested.steps.length} {t("steps", "步")}
                </small>
              </div>
            )}
            {suggested ? (
              <button
                className="primary"
                onClick={() => propose(suggested, builtIn)}
              >
                {t("Preview Skateboard Duck", "预览滑板小黄鸭")}
                <ChevronRight size={18} />
              </button>
            ) : (
              <button className="primary" onClick={() => nav(1)}>
                {t("Browse lessons", "浏览课程")}
                <ChevronRight size={18} />
              </button>
            )}
            <button className="secondary" onClick={editIdea}>
              {t("Edit idea", "修改描述")}
            </button>
            {!online && !standalone && panel === "offlineMiss" && (
              <button type="button" className="secondary" onClick={openParents}>
                <Gear size={18} />
                {t("Parent settings", "家长设置")}
              </button>
            )}
            {standalone && panel === "offlineMiss" && (
              <small>
                {t(
                  "A grown-up can use npm run home in the source folder and choose a model in Parent settings.",
                  "家长可在源码目录运行 npm run home，打开家庭版后在家长设置中选模型。",
                )}
              </small>
            )}
          </div>
        </Modal>
      )}
      {panel === "preview" && preview && (
        <Preview
          draft={preview}
          lang={lang}
          t={t}
          close={close}
          onStart={startPreview}
        />
      )}
      {panel === "confirmRequest" && service && (
        <Modal title={t("Check your idea", "确认绘画主题")} close={close}>
          <div className="stack">
            <h3 className="subject">{idea}</h3>
            <p>
              {status} · {service.model}
            </p>
            <p>
              {t(
                "Send this description, style and difficulty only. Remove personal details before sending.",
                "只发送画面描述、风格和难度。请先移除个人信息。",
              )}
            </p>
            {service.kind === "openai" && (
              <aside>
                {t(
                  "Ask a grown-up to check this. OpenAI API charges may apply.",
                  "请家长确认。这次会调用 OpenAI 云端 API，可能产生费用。",
                )}
              </aside>
            )}
            <button className="primary" onClick={() => generate(true)}>
              {t("Create lesson", "生成课程")}
            </button>
            <button className="secondary" onClick={close}>
              {t("Edit idea", "修改描述")}
            </button>
          </div>
        </Modal>
      )}
      {panel === "waiting" && (
        <Modal
          title={t("Creating your lesson", "正在设计课程")}
          close={() => {
            request.current?.abort();
            wait(false);
            close();
          }}
        >
          <div className="stack">
            <h3>
              <LoaderCircle className="spin" />
              {status}
            </h3>
            <p>
              {t(
                "You can stop waiting. The server may still finish the request.",
                "可以停止等待，服务器可能仍会完成本次请求。",
              )}
            </p>
          </div>
        </Modal>
      )}
      {panel === "daily" && (
        <Modal title={t("Daily challenge", "每日挑战")} close={close}>
          <div className="center">
            <div className="mini">
              <Art p={byId(catalog[challenge].id)!} />
            </div>
            <h2>{catalog[challenge].name[lang]}</h2>
            <p>
              {
                [
                  t(
                    "Give your drawing a tiny best friend.",
                    "给它加一个小伙伴。",
                  ),
                  t(
                    "Try three colors you rarely use.",
                    "试试三种你不常用的颜色。",
                  ),
                  t(
                    "Add a little background from your imagination.",
                    "想象一个有趣的背景，画在旁边。",
                  ),
                ][challenge % 3]
              }
            </p>
            <button
              className="primary"
              onClick={() => begin(byId(catalog[challenge].id)!)}
            >
              {t("Start Drawing", "开始画画")}
            </button>
          </div>
        </Modal>
      )}
      {panel === "profile" && (
        <Modal title={t("Who’s drawing?", "谁在画画？")} close={close}>
          <div className="stack">
            <div className="pick active">
              <Avatar second={!!(user % 2)} />
              {name}
              <small>{levels[me.level][lang]}</small>
              <Check />
            </div>
            <button className="pick" onClick={signOut}>
              <LogOut />
              {t("Sign out or switch", "退出登录（换人）")}
            </button>
            <button
              className="pick"
              onClick={() => update({ dark: !cfg.dark })}
            >
              {cfg.dark ? <Sun /> : <Moon />}
              {cfg.dark
                ? t("Light mode", "浅色模式")
                : t("Dark mode", "深色模式")}
            </button>
            <button
              className="pick"
              onClick={() => {
                enter("");
                who(user);
                setPrompt([
                  Math.floor(Math.random() * 12) + 11,
                  Math.floor(Math.random() * 8) + 5,
                ]);
                show("gate");
              }}
            >
              <Gear />
              {t("Parent settings", "家长设置")}
            </button>
            <small>{status}</small>
          </div>
        </Modal>
      )}
      {panel === "gate" && (
        <Modal title={t("For grown-ups", "家长入口")} close={close}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (+answer === prompt[0] + prompt[1]) show("parents");
              else enter("");
            }}
          >
            <label>
              {prompt[0]} + {prompt[1]} ={" "}
              <input
                autoFocus
                aria-label="Answer"
                className="field"
                value={answer}
                onChange={(e) => enter(e.target.value)}
                inputMode="numeric"
                required
              />
            </label>
            <button className="primary">{t("Continue", "继续")}</button>
          </form>
        </Modal>
      )}
      {panel === "parents" && (
        <Modal title={t("Parent settings", "家长设置")} close={close}>
          <div className="stack parents">
            <Sources
              t={t}
              services={services}
              id={service?.id || ""}
              offline={standalone}
              pick={(backend) => {
                update({ backend, allow: false });
                warn("");
              }}
            />
            <small>
              {speech && service?.kind === "local"
                ? t(
                    "Voice input uses your home transcription service after confirmation.",
                    "语音输入经确认后使用家庭转写服务。",
                  )
                : t(
                    "Voice input uses keyboard dictation.",
                    "语音输入使用系统键盘听写。",
                  )}
            </small>
            <label>
              {t("Daily AI actions on this device", "本设备每日 AI 次数")}{" "}
              <input
                className="field"
                type="number"
                min={0}
                max={50}
                value={cfg.limit}
                onChange={(e) =>
                  update({
                    limit: Math.max(
                      0,
                      Math.min(50, Math.floor(+e.target.value)),
                    ),
                  })
                }
              />{" "}
              ({usage} {t("used", "已使用")})
            </label>
            <label>
              <input
                type="checkbox"
                disabled={!service?.vision}
                checked={!!service?.vision && cfg.allow}
                onChange={(e) => update({ allow: e.target.checked })}
              />
              {t(
                "Allow sending a picture for feedback",
                "允许发送作品获取点评",
              )}
            </label>
            <small>
              {service?.vision
                ? t("Vision is configured.", "已配置视觉模型。")
                : t(
                    "Only available on a self-hosted backend with DRAW_LOCAL_VISION_MODEL.",
                    "仅适用于配置了 DRAW_LOCAL_VISION_MODEL 的自托管后端。",
                  )}
            </small>
            <h3>{t("Lesson library", "管理课程")}</h3>
            <label className="secondary">
              <Upload size={18} />
              {t("Import lesson JSON", "导入课程 JSON")}
              <input
                hidden
                type="file"
                accept=".json"
                onChange={async (e) => {
                  let f = e.target.files?.[0];
                  if (!f) return;
                  try {
                    if (f.size > 240000) throw Error();
                    add(JSON.parse(await f.text()));
                    close();
                    nav(1);
                    tell(t("Lesson added", "课程已添加"));
                  } catch {
                    alert(t("Invalid lesson file", "文件不符合绘画协议"));
                  }
                  e.target.value = "";
                }}
              />
            </label>
            {cfg.custom.map((p) => (
              <div key={p.id} className="row">
                <span>{p.name[lang]}</span>
                <button onClick={() => exportPlan(p)}>
                  <Download size={19} />
                </button>
                <button
                  aria-label="Delete lesson"
                  onClick={() => {
                    if (confirm(t("Remove this lesson?", "删除课程？")))
                      update({
                        custom: cfg.custom.filter((v) => v.id !== p.id),
                      });
                  }}
                >
                  <Trash2 size={19} />
                </button>
              </div>
            ))}
            {!standalone && (
              <a
                className="secondary"
                href="/Little-Doodle-Offline.html"
                download
              >
                <Download size={18} />
                {t("Download offline classroom", "下载离线课堂")}
              </a>
            )}
            <h3>{t("Local artwork", "本地作品")}</h3>
            <Choice
              value={Math.max(0, kids.findIndex((k) => k.i === which))}
              label="Child"
              options={kids.map((k) => k.name)}
              onChange={(n) => who(kids[n].i)}
            />
            {gallery(which)}
            <small>
              {artworks(which).length}
              {t(" saved drawings", " 幅已保存的画")}
            </small>
            <button
              className="danger"
              onClick={async () => {
                if (
                  !confirm(
                    t(
                      "Erase all saved work, drafts and progress on this device for ",
                      "清除此设备上该孩子的画作、草稿和进度？ ",
                    ) +
                      whichName +
                      "?",
                  )
                )
                  return;
                await Promise.all(
                  art
                    .filter((a) => a.child === which)
                    .map((a) => removeDrawing(a.id)),
                );
                update({
                  profiles: cfg.profiles.map((p, i) =>
                    i === which ? { ...profile(p.level), lang: p.lang } : p,
                  ),
                });
                refresh();
                close();
              }}
            >
              <Trash2 size={18} />
              {t("Clear local data for ", "清除本地记录 ")}
              {whichName}
            </button>
            <button
              className="danger"
              onClick={async () => {
                if (
                  !confirm(
                    t(
                      "Delete this account and all its drawings on this device: ",
                      "删除这个账号，以及此设备上它的全部画作： ",
                    ) +
                      whichName +
                      "?",
                  )
                )
                  return;
                await Promise.all(
                  art
                    .filter((a) => a.child === which)
                    .map((a) => removeDrawing(a.id)),
                );
                update({
                  accounts: cfg.accounts.map((a, i) => (i === which ? null : a)),
                  profiles: cfg.profiles.map((p, i) =>
                    i === which ? profile() : p,
                  ),
                  signed: which !== user,
                });
                refresh();
                close();
                nav(0);
              }}
            >
              <Trash2 size={18} />
              {t("Delete account ", "删除账号 ")}
              {whichName}
            </button>
          </div>
        </Modal>
      )}
      {note}
    </>
  );
}
