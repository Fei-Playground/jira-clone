import type { Meta, StoryObj } from "@storybook/react-vite";
import { withRemixStub } from "@app/stories/utils";
import { getLocalToday } from "@utils/due-date";
import { IssueCardContent } from "./issue-card";

const meta: Meta<typeof IssueCardContent> = {
  title: "Pages/Project/IssueCard",
  component: IssueCardContent,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    link: {
      defaultValue: "https://google.com",
      control: {
        type: "text",
      },
    },
    name: {
      defaultValue: "Issue name",
      control: {
        type: "text",
      },
    },
    priorityId: {
      defaultValue: "high",
      control: {
        type: "text",
      },
    },
    idPrefix: {
      defaultValue: "1234",
      control: {
        type: "text",
      },
    },
    isSubmitting: {
      defaultValue: false,
      control: {
        type: "boolean",
      },
    },
  },
  decorators: [
    (Story) =>
      withRemixStub(
        <div style={{ width: 230 }}>
          <Story />
        </div>
      ),
  ],
};

export default meta;
type Story = StoryObj<typeof IssueCardContent>;

export const Default: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {[
        Standard,
        LongName,
        Submitting,
        DueDateFuture,
        DueDateToday,
        DueDateOverdue,
      ].map(({ args }, index) => (
        <IssueCardContent
          key={index}
          link={args?.link || "https://google.com"}
          name={args?.name || "Issue name"}
          dueDate={args?.dueDate}
          priorityId={args?.priorityId || "low"}
          idPrefix={args?.idPrefix || "1234"}
          isSubmitting={args?.isSubmitting || false}
        />
      ))}
    </div>
  ),
};

export const Standard: Story = {
  args: {
    link: "https://google.com",
    name: "Issue 1",
    priorityId: "high",
    idPrefix: "1234",
    isSubmitting: false,
  },
};

export const LongName: Story = {
  args: {
    link: "https://google.com",
    name: "This is a very long issue name that should be truncated",
    priorityId: "high",
    idPrefix: "1234",
    isSubmitting: false,
  },
};

export const Submitting: Story = {
  args: {
    link: "https://google.com",
    name: "Submitting issue",
    priorityId: "low",
    idPrefix: "1234",
    isSubmitting: true,
  },
};

export const DueDateFuture: Story = {
  args: {
    link: "https://google.com",
    name: "Issue with a due date in the future",
    dueDate: "2999-12-31",
    priorityId: "medium",
    idPrefix: "1234",
    isSubmitting: false,
  },
};

export const DueDateToday: Story = {
  args: {
    link: "https://google.com",
    name: "Issue that is due today",
    dueDate: getLocalToday(),
    priorityId: "medium",
    idPrefix: "1234",
    isSubmitting: false,
  },
};

export const DueDateOverdue: Story = {
  args: {
    link: "https://google.com",
    name: "Issue with a due date that has passed",
    dueDate: "2020-01-15",
    priorityId: "high",
    idPrefix: "1234",
    isSubmitting: false,
  },
};
