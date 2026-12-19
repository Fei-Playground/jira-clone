/**
 * Turns an issue title into a URL slug: lower case, words joined by dashes,
 * punctuation dropped.
 *
 * Runs of whitespace and punctuation collapse into a single dash, so "Fix: login
 * bug!" becomes "fix-login-bug". Apostrophes are dropped rather than split on, so
 * "don't" becomes "dont" instead of "don-t". Accents are folded onto their plain
 * letters ("Café" becomes "cafe"), and a title with nothing sluggable left
 * (punctuation only, or a script outside the Latin alphabet) yields an empty string.
 */
export const slugifyTitle = (title: string): string =>
  title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
