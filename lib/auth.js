import crypto from "crypto";
import { cookies } from "next/headers";

export const COOKIE = "sb_admin";
const secret = () => process.env.SESSION_SECRET || "";
const sign = (v) => crypto.createHmac("sha256", secret()).update(v).digest("hex");
const safeEq = (a, b) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
const hash = (s) => crypto.createHash("sha256").update(s).digest("hex");

export function passwordOk(p) {
  const real = process.env.ADMIN_PASSWORD || "";
  if (!real || !p || !secret()) return false;
  return safeEq(hash(String(p)), hash(real));
}
export function makeToken() {
  const exp = String(Date.now() + 7 * 864e5);
  return exp + "." + sign(exp);
}
export async function isAdmin() {
  if (!secret()) return false;
  const c = (await cookies()).get(COOKIE)?.value;
  if (!c) return false;
  const [exp, sig] = c.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEq(sig, sign(exp));
}
