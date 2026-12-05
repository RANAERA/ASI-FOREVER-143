#!/usr/bin/env node
/**
 * Change the lock-screen passcode.
 *
 *   node scripts/set-passcode.mjs 2580
 *
 * Rewrites PASSCODE_LENGTH and PASSCODE_HASH in src/lib/passcode.ts.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const code = process.argv[2] ?? "";
if (!/^\d{4,8}$/.test(code)) {
  console.error("Use 4 to 8 digits, for example:  node scripts/set-passcode.mjs 2580");
  process.exit(1);
}

const file = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "lib", "passcode.ts");
const source = readFileSync(file, "utf8");
const salt = /export const SALT = "([^"]*)";/.exec(source)?.[1];
if (salt === undefined) {
  console.error("Could not find SALT in src/lib/passcode.ts");
  process.exit(1);
}

const hash = createHash("sha256").update(salt + code).digest("hex");
const next = source
  .replace(/export const PASSCODE_LENGTH = \d+;/, `export const PASSCODE_LENGTH = ${code.length};`)
  .replace(/export const PASSCODE_HASH = "[0-9a-f]*";/, `export const PASSCODE_HASH = "${hash}";`);

writeFileSync(file, next);
console.log(`Passcode updated (${code.length} digits). Rebuild and redeploy to apply it.`);
