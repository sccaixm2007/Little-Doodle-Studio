import { useState } from "react";
import {
  Laptop,
  Cloud,
  BookOpen,
  Check,
  ArrowLeftRight,
  Palette,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";
import { Art } from "./art";
import { Modal } from "./common";
import type { T } from "../lib/storage";
import type { Plan } from "../lib/plan";
import { levels, styles } from "../lib/plan";
import { pets, shirts, hoops, starter, type Hoops } from "../lib/hoops";
import type { PublicChoice } from "../lib/router";

export function astraMessage(code: string | undefined, t: T) {
  switch (code) {
    case "astra_access":
      return t(
        "Check the OpenAI API key and access to this model.",
        "请检查 OpenAI API 密钥和模型访问权限。",
      );
    case "astra_quota":
      return t(
        "OpenAI limit reached. Check your API quota or try later.",
        "已达到 OpenAI 调用限制，请检查 API 额度或稍后再试。",
      );
    case "astra_schema":
      return t(
        "OpenAI rejected the request. Check API compatibility.",
        "OpenAI 未接受请求，请检查模型接口是否兼容。",
      );
    case "astra_incomplete":
      return t(
        "The lesson was incomplete. Try a simpler idea.",
        "课程没有生成完整，试着把画面描述得简单一点。",
      );
    case "astra_refusal":
      return t("Try a different drawing idea.", "换一个画画主题试试看。");
    case "astra_timeout":
      return t(
        "The model took too long. Try again, pick a lighter tier or an offline lesson.",
        "模型等待超时，可以再试一次、换成 Light 档，或选择离线课。",
      );
    case "astra_unavailable":
      return t(
        "The model is unavailable. No other model was called.",
        "模型暂时不可用，没有转到其他模型。",
      );
    default:
      return "";
  }
}
export function Sources({
  t,
  services,
  id,
  pick,
  offline,
}: {
  t: T;
  services: PublicChoice[];
  id: string;
  pick: (id: string) => void;
  offline: boolean;
}) {
  const [checking, setChecking] = useState(false),
    [report, setReport] = useState("");
  const choices: PublicChoice[] = [
    { kind: "local", id: "", model: "", vision: false },
    ...services,
  ];
  async function check() {
    setChecking(true);
    setReport("");
    try {
      const r = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ backend: id, probe: true }),
      });
      if (r.status === 429) {
        setReport(t("Home server limit reached.", "家庭服务今日额度已用完。"));
        return;
      }
      const data = (await r.json()) as { ready?: boolean; error?: string };
      const reason = astraMessage(data.error, t);
      if (reason) {
        setReport(reason);
        return;
      }
      if (!r.ok || !data.ready) throw Error();
      setReport(
        t(
          "Test passed. The model returned valid test JSON.",
          "已通过测试，模型返回了约定的 JSON。",
        ),
      );
    } catch {
      setReport(
        t(
          "No valid reply. Check the service, model ID and key.",
          "测试未通过，请检查模型服务、模型名和密钥。",
        ),
      );
    } finally {
      setChecking(false);
    }
  }
  return (
    <section className="sources">
      <h3>{t("Lesson source", "课程来源")}</h3>
      <p>
        {t(
          "Saved on this browser for both profiles. No automatic switching.",
          "当前浏览器的两个账号共用此设置。服务失败时不会自动切换。",
        )}
      </p>
      {choices.map((v) => {
        const Icon = !v.id ? BookOpen : v.kind === "local" ? Laptop : Cloud;
        return (
          <button
            className="sourceRow"
            key={v.id}
            aria-pressed={v.id === id}
            disabled={checking}
            onClick={() => {
              setReport("");
              if (v.id !== id) pick(v.id);
            }}
          >
            <Icon />
            <span>
              <strong>
                {!v.id
                  ? t("Offline lessons", "离线课程")
                  : v.kind === "local"
                    ? t("Self-hosted", "自托管模型")
                    : v.label
                      ? "OpenAI · " + v.label
                      : "OpenAI"}
              </strong>
              <small>
                {v.model ||
                  t(
                    "Built-in lessons and custom templates",
                    "内置课程和可调模板",
                  )}
              </small>
            </span>
            {v.id === id && <Check />}
          </button>
        );
      })}
      {!services.length && (
        <aside>
          {offline
            ? t(
                "This file works offline. Run the home server for model selection.",
                "这是离线文件。要选择本地模型或 OpenAI，请启动家庭服务。",
              )
            : t(
                "No model configured. Set DRAW_LOCAL_MODELS or enable OpenAI in the server configuration, then restart.",
                "尚无已配置模型。在服务器配置 DRAW_LOCAL_MODELS 或启用 OpenAI，重启后刷新。",
              )}
        </aside>
      )}
      {id && (
        <>
          <small>
            {t(
              "Test sends a fixed message. It may use API credits.",
              "测试仅发送固定消息，可能产生 API 费用。",
            )}
          </small>
          <button className="secondary" disabled={checking} onClick={check}>
            {checking ? <LoaderCircle className="spin" /> : null}
            {checking
              ? t("Testing…", "测试中…")
              : t("Test connection", "测试连接")}
          </button>
        </>
      )}
      {report && <p role="status">{report}</p>}
    </section>
  );
}

export type Draft = {
  plan: Plan;
  source: string;
  fresh?: boolean;
  options?: Hoops;
};
export function previewFor(plan: Plan, source: string, fresh = false): Draft {
  const [, animal, shirt, side] =
    /^hoops-(bunny|bear|cat)-(coral|mint|purple|blue)-(left|right)$/.exec(
      plan.id,
    ) || [];
  return {
    plan,
    source,
    fresh,
    options: animal
      ? ({ scene: "hoops", animal, shirt, side } as Hoops)
      : undefined,
  };
}
export function StarterButton({ t, click }: { t: T; click: () => void }) {
  return (
    <button type="button" className="starterButton" onClick={click}>
      <span>
        <Art p={hoops(starter, 0, 0)} />
      </span>
      <span>
        <small>{t("NEW  ·  REMIX A LESSON", "新玩法 · 改一改模板")}</small>
        <b>{t("Basketball buddies", "小动物打篮球")}</b>
      </span>
      <ChevronRight size={20} />
    </button>
  );
}
export function Preview({
  draft,
  t,
  lang,
  onStart,
  close,
}: {
  draft: Draft;
  t: T;
  lang: number;
  onStart: (p: Plan) => void;
  close: () => void;
}) {
  const [opts, change] = useState(draft.options);
  const p = opts ? hoops(opts, draft.plan.level, draft.plan.style) : draft.plan;
  const colors = {
    coral: t("Red", "珊瑚红"),
    mint: t("Green", "薄荷绿"),
    purple: t("Purple", "紫色"),
    blue: t("Blue", "蓝色"),
  };
  return (
    <Modal title={t("Your lesson", "课程预览")} close={close}>
      <div className="planPreview">
        <div className="previewArt">
          <Art p={p} />
        </div>
        <h3>{p.name[lang]}</h3>
        <small>
          {draft.source} · {levels[p.level][lang]} · {styles[p.style][lang]} ·{" "}
          {p.steps.length} {t("steps", "步")}
        </small>
        {opts && (
          <div className="remix">
            <div className="switchPet">
              {Object.keys(pets).map((k) => (
                <button
                  key={k}
                  aria-pressed={opts.animal === k}
                  onClick={() =>
                    change({ ...opts, animal: k as Hoops["animal"] })
                  }
                >
                  {pets[k as Hoops["animal"]][lang]}
                </button>
              ))}
            </div>
            <div className="shirtRow">
              {p.style !== 5 && (
                <>
                  <Palette size={20} />
                  {(Object.keys(shirts) as Hoops["shirt"][]).map((k) => (
                    <button
                      key={k}
                      style={{ background: shirts[k] }}
                      aria-label={colors[k]}
                      aria-pressed={opts.shirt === k}
                      onClick={() => change({ ...opts, shirt: k })}
                    >
                      {k === opts.shirt && <Check size={15} strokeWidth={3} />}
                    </button>
                  ))}
                </>
              )}
              <button
                className="flip"
                onClick={() =>
                  change({
                    ...opts,
                    side: opts.side === "right" ? "left" : "right",
                  })
                }
              >
                <ArrowLeftRight size={17} />
                {t("Flip", "换边")}
              </button>
            </div>
          </div>
        )}
        <div className="previewChoices">
          <button className="secondary" onClick={close}>
            {t("Back", "返回")}
          </button>
          <button className="primary" onClick={() => onStart(p)}>
            {t("Let's draw", "开始跟画")}
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </Modal>
  );
}
