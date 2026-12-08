export type UserId = string;
export type User = {
  id: UserId;
  name: string;
  image?: string;
  color?: string;
};

export const getRandomPastelColor = () => {
  const h = 360 * Math.random();
  const s = 25 + 70 * Math.random();
  const l = 85 + 10 * Math.random();

  return hslToHex(h, s, l);
};

// Two letters for a single word ("Cher" -> "CH"), otherwise the first letter
// of the first two words ("Ada Lovelace" -> "AL"). Extra whitespace is ignored
// and punctuation never becomes a letter, so "T-Rex" -> "TR" and "" -> "".
export const getInitials = (name: string): string => {
  const words = name
    .split(/\s+/)
    .map((word) => word.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter((word) => word.length > 0);

  if (words.length === 0) return "";

  const letters =
    words.length === 1
      ? words[0].slice(0, 2)
      : words
          .slice(0, 2)
          .map((word) => word[0])
          .join("");

  return letters.toUpperCase();
};

const hslToHex = (h: number, s: number, l: number) => {
  l /= 100;
  const a = (s * Math.min(l, 1 - l)) / 100;
  const transformer = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    // convert to Hex and prefix "0" if needed
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${transformer(0)}${transformer(8)}${transformer(4)}`;
};
