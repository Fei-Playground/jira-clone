import { ReactRenderer } from "@tiptap/react";
import type { SuggestionOptions } from "@tiptap/suggestion";
import type { User } from "@domain/user";
import { MentionList, MentionListRef } from "./mention-list";

export type MentionItem = {
  id: string;
  label: string;
  image?: string;
};

/** Class of the inline chip an inserted mention renders as. */
export const MENTION_CHIP_CLASS =
  "rounded bg-background-brand-subtlest px-1 py-0.5 font-primary-bold text-sm text-font-brand";

const MAX_SUGGESTIONS = 6;

export const createMentionSuggestion = (
  users: User[]
): Omit<SuggestionOptions<MentionItem>, "editor"> => {
  const teammates: MentionItem[] = users.map((user) => ({
    id: user.id,
    label: user.name,
    image: user.image,
  }));

  return {
    char: "@",
    // The composer sits at the bottom of the board, so the list opens upwards.
    placement: "top-start",
    floatingUi: { strategy: "fixed" },
    items: ({ query }) =>
      teammates
        .filter((teammate) => teammate.label.toLowerCase().includes(query.toLowerCase()))
        .slice(0, MAX_SUGGESTIONS),
    render: () => {
      let component: ReactRenderer<MentionListRef> | null = null;
      let unmount: (() => void) | null = null;

      return {
        onStart: (props) => {
          // The popup is mounted on document.body, so it needs its own stacking level
          // to sit above the board and the composer.
          component = new ReactRenderer(MentionList, {
            props,
            editor: props.editor,
            className: "z-50",
          });
          unmount = props.mount(component.element);
        },
        onUpdate: (props) => component?.updateProps(props),
        onKeyDown: (props) => {
          if (props.event.key === "Escape") return true;

          return component?.ref?.onKeyDown(props) ?? false;
        },
        onExit: () => {
          unmount?.();
          component?.destroy();
          unmount = null;
          component = null;
        },
      };
    },
  };
};
