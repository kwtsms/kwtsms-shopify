import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;

/**
 * CREDENTIALS_KEY first, so the Shopify client secret can be changed without losing the saved logins.
 * SHOPIFY_API_SECRET still opens what was saved before CREDENTIALS_KEY was set.
 */
function getKeys(): Buffer[] {
  const secrets = [process.env.CREDENTIALS_KEY, process.env.SHOPIFY_API_SECRET].filter(Boolean) as string[];
  if (!secrets.length) throw new Error("CREDENTIALS_KEY or SHOPIFY_API_SECRET is required for encryption");
  return secrets.map((secret) => scryptSync(secret, "kwtsms-salt", 32));
}

export function encrypt(text: string): string {
  if (!text) return "";
  const [key] = getKeys();
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  // Format: iv:tag:ciphertext (all hex)
  return `${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decrypt(encoded: string): string {
  if (!encoded) return "";
  // If not encrypted (no colons), return as-is for backwards compatibility
  if (!encoded.includes(":")) return encoded;
  const [iv, tag, encrypted] = encoded.split(":").map((part) => Buffer.from(part, "hex"));
  let failure: unknown;
  for (const key of getKeys()) {
    try {
      const decipher = createDecipheriv(ALGORITHM, key, iv);
      decipher.setAuthTag(tag);
      return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
    } catch (err) {
      failure = err;
    }
  }
  throw failure;
}
