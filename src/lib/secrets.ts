export const groups = {
  Uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  Lowercase: "abcdefghijklmnopqrstuvwxyz",
  Numbers: "0123456789",
  Symbols: "!@#$%^&*()-_=+[]{}:,.?",
};

export type Group = keyof typeof groups;
export type Encoding = "Base64URL" | "Base64" | "Hex";

export function randomSecret(bytes: number, encoding: Encoding) {
  const data = crypto.getRandomValues(new Uint8Array(bytes));
  if (encoding === "Hex") {
    return Array.from(data, byte => byte.toString(16).padStart(2, "0")).join("");
  }
  const base64 = btoa(String.fromCharCode(...data));
  return encoding === "Base64" ? base64 :
    base64.replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function randomPassword(length: number, selected: Group[], distinct: boolean) {
  const sets = selected.map(group => distinct ? groups[group].replace(/[01OIl|]/g, "") : groups[group]);
  if (!sets.length || !Number.isInteger(length) || length < 16 || length > 128) {
    throw new RangeError("Invalid password options");
  }
  const alphabet = sets.join("");
  // Discard the incomplete interval so each character is equally likely.
  const limit = 256 - (256 % alphabet.length);
  const buffer = new Uint8Array(length * 2);
  // Reject whole candidates to preserve uniformity among valid passwords.
  for (;;) {
    let candidate = "";
    while (candidate.length < length) {
      crypto.getRandomValues(buffer);
      for (const byte of buffer) {
        if (byte < limit) candidate += alphabet[byte % alphabet.length];
        if (candidate.length === length) break;
      }
    }
    if (sets.every(set => [...candidate].some(char => set.includes(char)))) return candidate;
  }
}
