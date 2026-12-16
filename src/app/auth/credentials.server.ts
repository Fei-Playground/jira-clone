import { createHash, timingSafeEqual } from "node:crypto";
import { Account, getAccountByUsername } from "@domain/auth";

/**
 * SHA-256 of each demo account's password, keyed by username. The passwords
 * themselves are never written down here: a submission is hashed and compared
 * against these digests on the server, so the client never receives them.
 */
const passwordHashes: Record<string, string> = {
  admin: "1220a81a4b4050335de3647955586c2a000303fe193cdf36dafe90778308d9aa",
  member: "e10d9dc63bdeda17fce3e7760d3211ff9ff372e2bc70be298a7b678f0a1a7c88",
  viewer: "952d55fa328ff96568fe99c2dc926db490f9bb41dbe780018584510ff4f4c572",
};

const sha256 = (value: string): Buffer => {
  return createHash("sha256").update(value, "utf8").digest();
};

/**
 * Returns the account whose username and password match, or null when either
 * is wrong. A missing account and a mismatched password are deliberately
 * indistinguishable to the caller.
 */
export const verifyCredentials = (
  username: string,
  password: string
): Account | null => {
  const account = getAccountByUsername(username);
  const expectedHash = account ? passwordHashes[account.username] : undefined;

  if (!account || !expectedHash) {
    return null;
  }

  const expected = Buffer.from(expectedHash, "hex");
  const provided = sha256(password);

  if (expected.length !== provided.length) {
    return null;
  }

  return timingSafeEqual(expected, provided) ? account : null;
};
