// @vitest-environment node
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { TextareaAutosize } from "./textarea-autosize";
import { Title } from "./title";

/**
 * The overlay <p> is the copy the textarea shows in place of the value: it is
 * what the user sees when the textarea holds nothing visible. The markup is
 * rendered on the server here because the unit-test environment has no DOM.
 */
const overlayText = (markup: string): string => {
  const match = markup.match(/<p [^>]*>([\s\S]*)<\/p>/);
  if (!match) throw new Error(`no placeholder overlay in: ${markup}`);
  return match[1];
};

const renderOverlay = (value: string, placeholder: string): string =>
  overlayText(
    renderToStaticMarkup(
      <TextareaAutosize
        name="description"
        value={value}
        setValue={() => {}}
        placeholder={placeholder}
      />
    )
  );

describe("TextareaAutosize placeholder overlay", () => {
  it("shows the placeholder when the value is a single newline", () => {
    expect(renderOverlay("\n", "Add a description")).toBe("Add a description");
  });

  it("shows the placeholder when the value is a single tab", () => {
    expect(renderOverlay("\t", "Add a description")).toBe("Add a description");
  });

  it("shows the placeholder when the value is only spaces", () => {
    expect(renderOverlay("   ", "Add a description")).toBe("Add a description");
  });

  it("shows the placeholder when the value is only mixed whitespace", () => {
    expect(renderOverlay(" \n\t", "Add a description")).toBe(
      "Add a description"
    );
  });

  it("keeps the placeholder when the value is empty", () => {
    expect(renderOverlay("", "Add a description")).toBe("Add a description");
  });

  it("shows the value when it has a visible character", () => {
    expect(renderOverlay("hello", "Add a description")).toBe("hello");
    expect(renderOverlay(" hello ", "Add a description")).toBe(" hello ");
  });

  it("shows the title placeholder instead of a newline title in the issue panel", () => {
    const markup = renderToStaticMarkup(<Title initTitle={"\n"} />);

    expect(overlayText(markup)).toBe("Write the title");
  });

  it("shows a title that has a visible character", () => {
    const markup = renderToStaticMarkup(<Title initTitle="hello" />);

    expect(overlayText(markup)).toBe("hello");
  });

  it("marks a whitespace-only title as required", () => {
    const markup = renderToStaticMarkup(
      <Title initTitle={"\t"} error="Title is required" />
    );

    expect(markup).toContain("Title is required");
  });

  it("does not mark a title with a visible character as required", () => {
    const markup = renderToStaticMarkup(
      <Title initTitle="hello" error="Title is required" />
    );

    expect(markup).not.toContain("Title is required");
  });
});
