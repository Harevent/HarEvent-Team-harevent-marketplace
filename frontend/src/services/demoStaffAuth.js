import { readDemoSetting } from "./marketplaceDemoStore";

const encode = (bytes) => Array.from(bytes, (n) => n.toString(16).padStart(2, "0")).join("");
const decode = (hex) => Uint8Array.from(hex.match(/.{2}/g) || [], (part) => parseInt(part, 16));

async function derive(password, salt, iterations) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  return encode(new Uint8Array(await crypto.subtle.deriveBits({
    name: "PBKDF2", salt: decode(salt), iterations, hash: "SHA-256",
  }, key, 256)));
}

export async function hashDemoPassword(password) {
  const salt = encode(crypto.getRandomValues(new Uint8Array(16)));
  const iterations = 210000;
  return { salt, iterations, hash: await derive(password, salt, iterations) };
}

export async function authenticateDemoStaff(email, password) {
  const staff = readDemoSetting("staff", []);
  const person = staff.find((s) => s.email?.toLowerCase() === email.trim().toLowerCase());
  if (!person?.credential?.salt || !person.credential.hash) return null;
  const credential = person.credential;
  const hash = await derive(password, credential.salt, credential.iterations);
  return hash === credential.hash ? { id: person.id, name: person.name, email: person.email, roleId: person.roleId } : null;
}
