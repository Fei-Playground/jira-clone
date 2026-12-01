import { useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Mention } from "@tiptap/extension-mention";
// HeroUI's Button, not the app's own one: the composer is built on HeroUI.
import { Button as HeroButton } from "@heroui/react";
import { MdAttachFile, MdSend } from "react-icons/md";
import { toast } from "react-toastify";
import { textAreOnlySpaces } from "@utils/text-are-only-spaces";
import { useProjectStore } from "../../project.store";
import { AttachmentChip } from "./attachment-chip";
import {
  createMentionSuggestion,
  MENTION_CHIP_CLASS,
} from "./mention-suggestion";

const EDITOR_CLASS = "max-h-[160px] min-h-[20px] overflow-y-auto outline-none";
const PLACEHOLDER = "Write a message...";

export const ChatComposer = (): JSX.Element => {
  const { project } = useProjectStore();
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isEmpty, setIsEmpty] = useState<boolean>(true);
  const [message, setMessage] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    // The board is server rendered, so the editor is created on the client only.
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      // A message box only needs plain text: the formatting marks and blocks
      // StarterKit brings would turn typed markdown into headings and lists.
      StarterKit.configure({
        blockquote: false,
        bold: false,
        bulletList: false,
        code: false,
        codeBlock: false,
        heading: false,
        horizontalRule: false,
        italic: false,
        link: false,
        listItem: false,
        listKeymap: false,
        orderedList: false,
        strike: false,
        underline: false,
      }),
      Mention.configure({
        HTMLAttributes: { class: MENTION_CHIP_CLASS },
        suggestion: createMentionSuggestion(project.users),
      }),
    ],
    editorProps: {
      attributes: {
        class: EDITOR_CLASS,
        "aria-label": "Message",
      },
    },
    content: "",
    onUpdate: ({ editor }) => {
      setIsEmpty(editor.isEmpty);
      setMessage(editor.getText());
    },
  });

  // Same rule as a comment: text is only worth sending when it holds something
  // other than spaces or empty paragraphs.
  const messageIsValid = (): boolean => {
    const trimmed = message.trim();
    return trimmed.length > 0 && !textAreOnlySpaces(trimmed);
  };

  const canSend = messageIsValid() || attachments.length > 0;

  const handleAttach = (): void => fileInputRef.current?.click();

  const handleFilesSelected = (
    e: React.ChangeEvent<HTMLInputElement>
  ): void => {
    const files = Array.from(e.currentTarget.files ?? []);
    if (files.length === 0) return;

    setAttachments((current) => [...current, ...files]);
    // Reset so picking the same file again still fires a change event.
    e.currentTarget.value = "";
  };

  const handleRemoveAttachment = (index: number): void => {
    setAttachments((current) =>
      current.filter((_, currentIndex) => currentIndex !== index)
    );
  };

  const handleSend = (): void => {
    if (!editor || !canSend) return;

    editor.commands.clearContent();
    setAttachments([]);
    setIsEmpty(true);
    setMessage("");
    toast.info("Chat messages are not stored yet.");
  };

  return (
    <section className="mt-4 shrink-0" aria-label="Chat composer">
      <div className="rounded-md border border-border bg-elevation-surface p-3">
        <div className="relative rounded-md bg-background-input p-3 text-font focus-within:bg-background-input-pressed hover:bg-background-input-hovered">
          <EditorContent editor={editor} />
          {isEmpty && (
            <span className="pointer-events-none absolute left-3 top-3 font-primary-light text-xs text-font-subtlest">
              {PLACEHOLDER}
            </span>
          )}
        </div>

        <div className="mt-2 flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <HeroButton
              isIconOnly
              aria-label="Attach files"
              variant="ghost"
              className="rounded"
              onPress={handleAttach}
            >
              <MdAttachFile size={20} />
            </HeroButton>
            {attachments.length > 0 ? (
              <ul className="flex min-w-0 items-center gap-2 overflow-x-auto scrollbar-hide">
                {attachments.map((file, index) => (
                  <li key={`${file.name}-${index}`} className="shrink-0">
                    <AttachmentChip
                      name={file.name}
                      onRemove={() => handleRemoveAttachment(index)}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <span className="font-primary-light text-2xs text-font-subtlest">
                Type @ to mention a teammate
              </span>
            )}
          </div>
          <HeroButton
            variant="primary"
            className="shrink-0 rounded"
            isDisabled={!canSend}
            onPress={handleSend}
          >
            <MdSend size={16} />
            Send
          </HeroButton>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleFilesSelected}
        />
      </div>
    </section>
  );
};
