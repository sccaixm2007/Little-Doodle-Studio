import type { Plan } from "./plan";
import type { Slot } from "./accounts";
export type Mark = {
  color: string;
  width: number;
  tool: number;
  points: [number, number, number][];
};
export type Saved = {
  id: string;
  child: number;
  plan: Plan;
  step: number;
  marks: Mark[];
  at: number;
  preview?: string;
};
let db: Promise<IDBDatabase> | undefined;
function open() {
  if (!db)
    db = new Promise((res, rej) => {
      const r = indexedDB.open("little-doodle-v1", 1);
      r.onupgradeneeded = () =>
        r.result.createObjectStore("drawings", { keyPath: "id" });
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  return db;
}
async function tx<T>(
  mode: IDBTransactionMode,
  cb: (s: IDBObjectStore) => IDBRequest<T>,
) {
  const d = await open();
  return new Promise<T>((ok, fail) => {
    const t = d.transaction("drawings", mode);
    const r = cb(t.objectStore("drawings"));
    t.oncomplete = () => ok(r.result);
    t.onabort = t.onerror = () => fail(t.error);
  });
}
export const saveDrawing = (v: Saved) => tx("readwrite", (s) => s.put(v));
export const fetchDrawing = (id: string) =>
  tx<Saved | undefined>("readonly", (s) => s.get(id));
export const allDrawings = () => tx<Saved[]>("readonly", (s) => s.getAll());
export const removeDrawing = (id: string) =>
  tx("readwrite", (s) => s.delete(id));
export function download(blob: Blob, name: string) {
  const a = document.createElement("a"),
    url = URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export function exportPlan(p: Plan) {
  download(
    new Blob([JSON.stringify(p, null, 2)], { type: "application/json" }),
    p.id + ".json",
  );
}
export type Profile = {
  level: number;
  lang: number;
  style: number;
  stars: string[];
  recent: string[];
  done: string[];
  voice: boolean;
};
export function profile(level = 0): Profile {
  return {
    level,
    lang: 0,
    style: 0,
    stars: [],
    recent: [],
    done: [],
    voice: false,
  };
}
export const defaults = {
  child: 0,
  signed: false,
  accounts: [] as Slot[],
  profiles: [] as Profile[],
  custom: [] as Plan[],
  dark: false,
  limit: 5,
  allow: false,
  backend: "",
  usage: { date: "", count: 0 },
};
export type Settings = typeof defaults;
export type T = (en: string, zh: string) => string;
export function today() {
  return new Date().toLocaleDateString("sv-SE");
}
export function draftId(child: number, p: Plan) {
  return ["draft", child, p.id, p.style, p.level].join(":");
}
