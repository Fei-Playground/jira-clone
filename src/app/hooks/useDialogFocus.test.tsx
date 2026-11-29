import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useDialogFocus } from "./useDialogFocus";

const cancelable = (target?: Element): Event => {
  const event = new Event("focus", { cancelable: true });
  if (target) Object.defineProperty(event, "target", { value: target });
  return event;
};

const addToPage = <T extends Element>(element: T): T => {
  document.body.appendChild(element);
  return element;
};

afterEach(() => {
  document.body.innerHTML = "";
});

describe("useDialogFocus", () => {
  it("opens with focus on the title field, taking over Radix's default focus", () => {
    const { result } = renderHook(() => useDialogFocus());
    const content = addToPage(document.createElement("div"));
    const other = document.createElement("textarea");
    other.name = "description";
    const title = document.createElement("textarea");
    title.name = "title";
    content.append(other, title);

    const event = cancelable(content);
    result.current.onOpenAutoFocus(event);

    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(title);
  });

  it("does not fail when the panel has no title field", () => {
    const { result } = renderHook(() => useDialogFocus());
    const content = addToPage(document.createElement("div"));

    const event = cancelable(content);
    expect(() => result.current.onOpenAutoFocus(event)).not.toThrow();
    expect(event.defaultPrevented).toBe(true);
  });

  it("gives focus back to the control that was focused when the panel opened", () => {
    const { result } = renderHook(() => useDialogFocus());
    const opener = addToPage(document.createElement("button"));
    opener.focus();
    const content = addToPage(document.createElement("div"));
    const title = document.createElement("textarea");
    title.name = "title";
    content.append(title);

    result.current.onOpenAutoFocus(cancelable(content));
    expect(document.activeElement).toBe(title);

    const closing = cancelable();
    result.current.onCloseAutoFocus(closing);

    expect(closing.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(opener);
  });

  it("leaves focus to Radix when the opener is no longer on the page", () => {
    const { result } = renderHook(() => useDialogFocus());
    const opener = addToPage(document.createElement("button"));
    opener.focus();
    const content = addToPage(document.createElement("div"));

    result.current.onOpenAutoFocus(cancelable(content));
    opener.remove();

    const closing = cancelable();
    expect(() => result.current.onCloseAutoFocus(closing)).not.toThrow();
    expect(closing.defaultPrevented).toBe(false);
  });

  it("leaves focus to Radix when the panel never recorded an opener", () => {
    const { result } = renderHook(() => useDialogFocus());

    const closing = cancelable();
    expect(() => result.current.onCloseAutoFocus(closing)).not.toThrow();
    expect(closing.defaultPrevented).toBe(false);
  });

  it("does not record a focused non-HTML element (such as an svg) as the opener", () => {
    const { result } = renderHook(() => useDialogFocus());
    const svg = addToPage(
      document.createElementNS("http://www.w3.org/2000/svg", "svg")
    );
    svg.setAttribute("tabindex", "0");
    svg.focus();
    expect(document.activeElement).toBe(svg);
    const content = addToPage(document.createElement("div"));

    result.current.onOpenAutoFocus(cancelable(content));

    const closing = cancelable();
    result.current.onCloseAutoFocus(closing);
    expect(closing.defaultPrevented).toBe(false);
  });
});
