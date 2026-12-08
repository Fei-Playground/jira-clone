import * as Avatar from "@radix-ui/react-avatar";
import { User, getInitials, getRandomPastelColor } from "@domain/user";
import { Tooltip } from "@app/components/tooltip";

// The presence dot is a quarter of the avatar, the usual size for a status
// indicator at this scale.
const PRESENCE_DOT_SIZE_RATIO = 4;

export const UserAvatar = ({
  name,
  image,
  color,
  size = 36,
  tooltip = false,
  online = false,
}: UserAvatarProps): JSX.Element => {
  const imageMinName = image?.replace(".webp", "-min.webp");
  const imageSrc = size > 80 ? `/avatars/${image}` : `/avatars/${imageMinName}`;
  const imageSize = {
    width: `${size}px`,
    minWidth: `${size}px`,
    height: `${size}px`,
  };
  const initials = getInitials(name);
  const presenceDotSize = size / PRESENCE_DOT_SIZE_RATIO;
  const tooltipTitle = online ? `${name} (online)` : name;

  return (
    <Tooltip title={tooltipTitle} show={tooltip}>
      <Avatar.Root
        className="relative flex items-center rounded-full"
        style={imageSize}
      >
        <Avatar.Image
          className="rounded-full object-cover"
          src={image ? imageSrc : undefined}
          style={imageSize}
          alt={name}
        />
        <Avatar.Fallback
          delayMs={0}
          className="flex items-center justify-center rounded-full text-[var(--Neutral1000)]"
          style={{
            ...imageSize,
            backgroundColor: color || getRandomPastelColor(),
            fontSize: `${size / 2}px`,
          }}
        >
          {initials}
        </Avatar.Fallback>
        {online && (
          <span
            role="img"
            aria-label="Online"
            className="absolute bottom-0 right-0 rounded-full bg-background-success-bold ring-2 ring-elevation-surface"
            style={{
              width: `${presenceDotSize}px`,
              height: `${presenceDotSize}px`,
            }}
          />
        )}
      </Avatar.Root>
    </Tooltip>
  );
};

interface UserAvatarProps extends Omit<User, "id"> {
  size?: number;
  tooltip?: boolean;
  online?: boolean;
}
