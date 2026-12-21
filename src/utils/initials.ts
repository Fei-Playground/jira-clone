export const initialsFromName = (name: string): string => {
  const words = name.trim().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

  return words
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
};
