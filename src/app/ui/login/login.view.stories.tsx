import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRoutesStub } from "react-router";
import { Role } from "@domain/auth";
import { LoginView } from "./login.view";

const demoAccounts = [
  { username: "admin", password: "admin-pass-1", role: Role.ADMIN, name: "Woody" },
  {
    username: "member",
    password: "member-pass-1",
    role: Role.MEMBER,
    name: "Buzz Lightyear",
  },
  {
    username: "viewer",
    password: "viewer-pass-1",
    role: Role.VIEWER,
    name: "Jessie",
  },
];

const meta: Meta<typeof LoginView> = {
  title: "Pages/Login",
  component: LoginView,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    demoAccounts: {
      defaultValue: demoAccounts,
      control: {
        type: "object",
      },
    },
  },
  decorators: [
    (Story) => {
      const RemixStub = createRoutesStub([
        {
          path: "/",
          Component: () => <Story />,
          action: async () => {
            return {
              status: 200,
            };
          },
        },
      ]);

      return <RemixStub />;
    },
  ],
};

export default meta;
type Story = StoryObj<typeof LoginView>;

export const Default: Story = {
  args: {
    demoAccounts: demoAccounts,
  },
};
