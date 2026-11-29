import type { Meta, StoryObj } from "@storybook/react-vite";
import { withMainContext, withRemixStub } from "@app/stories/utils";
import { Project, projectMock1 } from "@domain/project";
import { getLocalToday } from "@utils/due-date";
import { CalendarView } from "./calendar.view";

// Due dates are relative to today so the stories always show the current month
const dateWithOffset = (offset: number): string => {
  const [year, month, day] = getLocalToday().split("-").map(Number);
  const date = new Date(year, month - 1, day + offset);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const dueDateOffsets = [-3, 0, 0, 4];
let issueIndex = 0;

const projectWithDueDates: Project = {
  ...projectMock1,
  categories: projectMock1.categories.map((category) => ({
    ...category,
    issues: category.issues.map((issue) => {
      const offset = dueDateOffsets[issueIndex++];
      return offset === undefined
        ? issue
        : { ...issue, dueDate: dateWithOffset(offset) };
    }),
  })),
};

const meta: Meta<typeof CalendarView> = {
  title: "Pages/Main/Project/CalendarView",
  component: CalendarView,
  parameters: {
    layout: "fullscreen",
  },
  decorators: [
    (Story) => {
      return withRemixStub(withMainContext(Story));
    },
  ],
};

export default meta;
type Story = StoryObj<typeof CalendarView>;

export const WithDueDates: Story = {
  args: { project: projectWithDueDates },
};

export const NoDueDates: Story = {
  args: { project: projectMock1 },
};
