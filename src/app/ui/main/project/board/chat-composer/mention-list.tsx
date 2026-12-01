import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import type { SuggestionProps } from "@tiptap/suggestion";
import cx from "classix";
import { UserAvatar } from "@app/components/user-avatar";
import type { MentionItem } from "./mention-suggestion";

/** Keyboard contract the mention suggestion plugin expects from its list. */
export interface MentionListRef {
  onKeyDown: (props: { event: KeyboardEvent }) => boolean;
}

export const MentionList = forwardRef<
  MentionListRef,
  SuggestionProps<MentionItem>
>((props, ref): JSX.Element => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const items = props.items;

  useEffect(() => setSelectedIndex(0), [items]);

  const selectItem = (index: number): void => {
    const item = items[index];
    if (item) props.command(item);
  };

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }): boolean => {
      if (event.key === "ArrowUp") {
        setSelectedIndex((selectedIndex + items.length - 1) % items.length);
        return true;
      }

      if (event.key === "ArrowDown") {
        setSelectedIndex((selectedIndex + 1) % items.length);
        return true;
      }

      if (event.key === "Enter") {
        selectItem(selectedIndex);
        return true;
      }

      return false;
    },
  }));

  if (items.length === 0) {
    return (
      <div
        className="w-[220px] rounded border border-border bg-elevation-surface-overlay p-2 font-primary-light text-xs text-font-subtlest shadow-md"
        role="listbox"
        aria-label="Teammates"
      >
        No teammates found
      </div>
    );
  }

  return (
    <div
      className="w-[220px] rounded border border-border bg-elevation-surface-overlay p-1 shadow-md"
      role="listbox"
      aria-label="Teammates"
    >
      {items.map((item, index) => (
        <button
          key={item.id}
          type="button"
          role="option"
          aria-selected={index === selectedIndex}
          className={cx(
            "flex w-full cursor-pointer items-center gap-2 rounded px-2 py-1 text-left text-sm text-font",
            index === selectedIndex
              ? "bg-background-brand-subtlest"
              : "hover:bg-background-neutral"
          )}
          // onMouseDown keeps the editor's selection alive while the item is picked.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => selectItem(index)}
        >
          <UserAvatar name={item.label} image={item.image} size={20} />
          <span className="truncate">{item.label}</span>
        </button>
      ))}
    </div>
  );
});

MentionList.displayName = "MentionList";
