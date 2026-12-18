export type MetaTag = { name: string; content: string } | { charSet: "utf-8" };

const isCharset = (key: string): key is "charset" => key === "charset";

export const formatTags = (tags: Record<string, string>): MetaTag[] => {
  return Object.entries(tags).map(([key, value]) =>
    // The charset needs its own attribute: a `name="charset"` tag is not a valid
    // encoding declaration, so the document would be read with the browser's
    // default encoding and non-ASCII text would show garbled until hydration.
    isCharset(key) ? { charSet: "utf-8" } : { name: key, content: value }
  );
};

export const formatProperties = (properties: Record<string, string>) => {
  return Object.entries(properties).map(([key, value]) => ({
    property: key,
    content: value,
  }));
};
