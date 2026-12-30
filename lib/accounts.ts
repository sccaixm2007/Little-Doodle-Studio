// Sign-in for children sharing one browser. Names and salted password hashes stay in
// localStorage. This keeps siblings out of each other's work; it is not real security.
export type Account = { name: string; salt?: string; hash?: string };
/** A removed account leaves null behind, so saved drawings keep their child number. */
export type Slot = Account | null;
export const PIN = /^\d{4,8}$/;
const hex = (b: ArrayBuffer | Uint8Array) =>
  [...new Uint8Array(b as ArrayBuffer)]
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("");
async function digest(pin: string, salt: string) {
  const text = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    text.encode(pin),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return hex(
    await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        hash: "SHA-256",
        salt: text.encode(salt),
        iterations: 100000,
      },
      key,
      256,
    ),
  );
}
export async function secure(name: string, pin: string): Promise<Account> {
  if (!PIN.test(pin)) throw Error("pin");
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  return { name: name.trim(), salt, hash: await digest(pin, salt) };
}
export const check = async (a: Account, pin: string) =>
  !!a.hash && !!a.salt && (await digest(pin, a.salt)) === a.hash;
export const people = (list: Slot[]) =>
  list.flatMap((a, i) => (a ? [{ ...a, i }] : []));
export const taken = (list: Slot[], name: string, except = -1) =>
  people(list).some(
    (a) => a.i !== except && a.name.toLowerCase() === name.trim().toLowerCase(),
  );
/** Before accounts there were two fixed children. Keep the ones that have work to claim. */
export const legacy = (used: boolean[]): Slot[] =>
  ["yc", "yt"].map((name, i) => (used[i] ? { name } : null));
