import type { Meta, StoryObj } from "@storybook/react-vite";
import { usersMock } from "@domain/user";
import { UserAvatar } from "./user-avatar";

const userImage = usersMock[1].image;
const userName = usersMock[1].name;

const meta: Meta<typeof UserAvatar> = {
  title: "Components/UserAvatar",
  component: UserAvatar,
  parameters: {
    layout: "centered",
  },
  args: {
    name: userName,
  },
  argTypes: {
    name: {
      control: {
        type: "text",
      },
    },
    image: {
      control: {
        type: "text",
      },
    },
    color: {
      control: {
        type: "color",
      },
    },
    size: {
      control: {
        type: "number",
      },
    },
    tooltip: {
      control: {
        type: "boolean",
      },
    },
    online: {
      control: {
        type: "boolean",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof UserAvatar>;

export const Default: Story = {
  render: () => (
    <div className="grid grid-cols-6 gap-4 p-4">
      {[
        Image,
        Fallback,
        Tooltip,
        MediumSize,
        LargeSize,
        Online,
        OnlineFallback,
      ].map((UserAvatarStory, index) => (
        <UserAvatar name={userName} {...UserAvatarStory.args} key={index} />
      ))}
    </div>
  ),
};

export const Image: Story = {
  args: {
    image: userImage,
  },
};

export const Fallback: Story = {
  args: {
    image: undefined,
    color: "#dae3f9",
  },
};

export const Tooltip: Story = {
  args: {
    image: userImage,
    tooltip: true,
  },
};

export const MediumSize: Story = {
  args: {
    image: userImage,
    size: 48,
  },
};

export const LargeSize: Story = {
  args: {
    image: userImage,
    size: 82,
  },
};

export const Online: Story = {
  args: {
    image: userImage,
    online: true,
  },
};

export const OnlineFallback: Story = {
  args: {
    image: undefined,
    color: "#dae3f9",
    online: true,
  },
};

export const OnlineTooltip: Story = {
  args: {
    name: "Ada Lovelace",
    image: undefined,
    color: "#dae3f9",
    tooltip: true,
    online: true,
  },
};

export const PlainTooltip: Story = {
  args: {
    name: "Ada Lovelace",
    image: undefined,
    color: "#dae3f9",
    tooltip: true,
    online: false,
  },
};

export const InitialsFallback: Story = {
  render: () => (
    <div className="flex items-center gap-6 p-4">
      <UserAvatar name="Cher" />
      <UserAvatar name="Ada Lovelace" color="#dae3f9" />
      <UserAvatar name="Cher" color="#dae3f9" online />
    </div>
  ),
};
