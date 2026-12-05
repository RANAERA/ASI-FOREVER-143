/**
 * Passcode settings for the lock screen.
 *
 * To change the passcode, run this from the project folder:
 *
 *   node scripts/set-passcode.mjs 2580
 *
 * (4 to 8 digits). It rewrites PASSCODE_LENGTH and PASSCODE_HASH below.
 * The code itself is never stored in the website, only its hash.
 *
 * The default passcode is 1432.
 */
export const PASSCODE_LENGTH = 4;
export const PASSCODE_HASH = "4dd03eac619575007e5e929a29c0f59081501886f42dc831a7bc601028b4c757";

/** Shown after three wrong tries. Edit it to whatever only she would understand. */
export const PASSCODE_HINT = "The number code for “I love you” — and then “I love you too.”";

/** Greeting shown for a moment after the right code is entered. */
export const WELCOME_NAME = "Jaanu";

export const SALT = "asi-forever::";
export const STORAGE_KEY = "asi-forever-unlocked-v1";

export async function hashCode(code: string): Promise<string | null> {
  const subtle = typeof crypto !== "undefined" ? crypto.subtle : undefined;
  if (!subtle) return null;
  const bytes = new TextEncoder().encode(SALT + code);
  const digest = await subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
