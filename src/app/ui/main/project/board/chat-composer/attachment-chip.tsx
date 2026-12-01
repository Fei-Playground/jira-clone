import { MdAttachFile } from "react-icons/md";
import { IoCloseOutline } from "react-icons/io5";

export const AttachmentChip = ({
  name,
  onRemove,
}: AttachmentChipProps): JSX.Element => (
  <span className="flex max-w-[220px] items-center gap-1 rounded bg-background-neutral py-1 pl-2 pr-1 font-primary-light text-2xs text-font">
    <MdAttachFile size={14} className="text-icon-subtle" />
    <span className="truncate" title={name}>
      {name}
    </span>
    <button
      type="button"
      aria-label={`Remove ${name}`}
      className="cursor-pointer rounded-full p-0.5 text-icon-subtle flex-center hover:bg-background-neutral-hovered hover:text-icon"
      onClick={onRemove}
    >
      <IoCloseOutline size={14} />
    </button>
  </span>
);

interface AttachmentChipProps {
  name: string;
  onRemove: () => void;
}
