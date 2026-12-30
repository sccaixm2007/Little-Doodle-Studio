import { useState } from "react";
import { ArrowLeft, UserPlus } from "lucide-react";
import { Avatar } from "./art";
import { levels } from "../lib/plan";
import { PIN, check, people, secure, taken, type Slot, type Account } from "../lib/accounts";
type Props = {
  accounts: Slot[];
  lang: number;
  setLang: (n: number) => void;
  enter: (i: number) => void;
  /** i = -1 registers a new child. */
  save: (i: number, a: Account, level?: number) => void;
};
export function Login({ accounts, lang, setLang, enter, save }: Props) {
  const list = people(accounts);
  const t = (a: string, b: string) => (lang ? b : a);
  const [mode, go] = useState(list.length ? "pick" : "new"),
    [who, choose] = useState(-1),
    [name, setName] = useState(""),
    [pin, setPin] = useState(""),
    [again, setAgain] = useState(""),
    [level, setLevel] = useState(0),
    [sum, setSum] = useState(""),
    [ask, setAsk] = useState([12, 7]),
    [error, warn] = useState(""),
    [busy, wait] = useState(false);
  function move(m: string, i = -1) {
    setPin("");
    setAgain("");
    setSum("");
    warn("");
    choose(i);
    setName(m === "claim" ? accounts[i]!.name : "");
    setAsk([11 + Math.floor(Math.random() * 12), 6 + Math.floor(Math.random() * 7)]);
    go(m);
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const fail = (a: string, b: string) => warn(t(a, b));
    if (mode !== "enter") {
      if (mode === "forgot" && +sum !== ask[0] * ask[1])
        return fail("Ask a grown-up to answer the question.", "请家长回答上面的算式。");
      if (mode !== "forgot" && !name.trim())
        return fail("Type a name first.", "先写一个名字。");
      if (mode !== "forgot" && taken(accounts, name, who))
        return fail("That name is taken on this device.", "这台设备上已经有这个名字了。");
      if (!PIN.test(pin)) return fail("Use 4 to 8 digits.", "密码要 4 到 8 位数字。");
      if (pin !== again) return fail("The passwords don't match.", "两次输入的密码不一样。");
    }
    wait(true);
    try {
      if (mode === "enter") {
        if (await check(accounts[who]!, pin)) return enter(who);
        setPin("");
        fail("Wrong password. Try again.", "密码不对，再试一次。");
      } else
        save(
          who,
          await secure(mode === "forgot" ? accounts[who]!.name : name, pin),
          mode === "new" ? level : undefined,
        );
    } catch {
      fail(
        "This browser can't save a password here. Open the https address.",
        "这个浏览器在这里不能保存密码，请用 https 网址打开。",
      );
    } finally {
      wait(false);
    }
  }
  const digits = (label: string, value: string, set: (v: string) => void, id: string, fresh = true) => (
    <label htmlFor={id}>
      {label}
      <input
        id={id}
        className="field"
        type="password"
        inputMode="numeric"
        autoComplete={fresh ? "new-password" : "current-password"}
        maxLength={8}
        value={value}
        onChange={(e) => set(e.target.value.replace(/\D/g, ""))}
      />
    </label>
  );
  return (
    <main className="login">
      <button className="secondary loginLang" onClick={() => setLang(lang ? 0 : 1)}>
        {lang ? "EN" : "中文"}
      </button>
      <img src="/favicon.svg" width="72" height="72" alt="" />
      <h1>Little Doodle Studio</h1>
      <section className="loginBox">
        {mode === "pick" ? (
          <div className="stack">
            <h2>{t("Who's drawing?", "谁在画画？")}</h2>
            {list.map((a) => (
              <button className="pick" key={a.i} onClick={() => move(a.hash ? "enter" : "claim", a.i)}>
                <Avatar second={!!(a.i % 2)} />
                {a.name}
                {!a.hash && <small>{t("Set a password", "设个密码")}</small>}
              </button>
            ))}
            <button className="primary" onClick={() => move("new")}>
              <UserPlus />
              {t("Create an account", "注册新账号")}
            </button>
          </div>
        ) : (
          <form className="stack" onSubmit={submit}>
            {!!list.length && (
              <button type="button" className="secondary" onClick={() => move("pick")}>
                <ArrowLeft />
                {t("Back", "返回")}
              </button>
            )}
            <h2>
              {mode === "new"
                ? t("Create an account", "注册新账号")
                : mode === "claim"
                  ? t("Keep your drawings", "认领以前的画")
                  : mode === "forgot"
                    ? t("New password for ", "重设密码：") + accounts[who]!.name
                    : t("Hi, ", "你好，") + accounts[who]!.name}
            </h2>
            {mode === "claim" && (
              <p>{t("Pick a name and password. Your saved work stays.", "起个名字、设个密码，以前的作品都会保留。")}</p>
            )}
            {mode === "forgot" && (
              <label htmlFor="login-sum">
                {t("For a grown-up: ", "请家长回答：")}
                {ask[0]} × {ask[1]} =
                <input id="login-sum" className="field" inputMode="numeric" value={sum} onChange={(e) => setSum(e.target.value)} />
              </label>
            )}
            {(mode === "new" || mode === "claim") && (
              <label htmlFor="login-name">
                {t("Nickname (no real name needed)", "昵称（不用写真名）")}
                <input id="login-name" className="field" maxLength={12} autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} />
              </label>
            )}
            {digits(
              mode === "enter" ? t("Password", "数字密码") : t("Password, 4–8 digits", "数字密码，4–8 位"),
              pin,
              setPin,
              "login-pin",
              mode !== "enter",
            )}
            {mode !== "enter" && digits(t("Password again", "再输一遍"), again, setAgain, "login-again")}
            {mode === "new" && (
              <label htmlFor="login-level">
                {t("Level", "难度")}
                <select id="login-level" className="field" value={level} onChange={(e) => setLevel(+e.target.value)}>
                  {levels.map((l, i) => (
                    <option key={i} value={i}>
                      {l[lang]}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {error && <p role="alert" className="loginError">{error}</p>}
            <button className="primary" disabled={busy}>
              {mode === "enter" ? t("Sign in", "登录") : mode === "new" ? t("Register", "注册") : t("Save", "保存")}
            </button>
            {mode === "enter" && (
              <button type="button" className="secondary" onClick={() => move("forgot", who)}>
                {t("Forgot password", "忘记密码")}
              </button>
            )}
          </form>
        )}
      </section>
      <small>{t("Accounts and drawings stay in this browser on this device.", "账号和作品只保存在这台设备的浏览器里。")}</small>
    </main>
  );
}
