import { ReactNode } from "react";
import { Link } from "react-router";
import cx from "classix";
import { AiOutlinePlus } from "react-icons/ai";
import { ImStatsDots } from "react-icons/im";
import { CategoryType } from "@domain/category/category";
import { Issue } from "@domain/issue/issue";
import { PriorityId } from "@domain/priority/priority";
import { prioritiesMock } from "@domain/priority/priority.mock";
import { Project, ProjectId } from "@domain/project/project";
import { User, UserId } from "@domain/user/user";
import {
  PriorityIcon,
  priorityColorClasses,
} from "@app/components/priority-icon/priority-icon";
import { UserAvatar } from "@app/components/user-avatar/user-avatar";
import { categoryStatusColorClasses } from "../category-status-colors";

export const AnalyticsView = ({ project }: Props): JSX.Element => {
  const issues = project.categories.flatMap((category) => category.issues);
  const totalIssues = issues.length;

  if (totalIssues === 0) {
    return <EmptyAnalytics projectId={project.id} />;
  }

  const statusBreakdown: StatusBreakdown[] = project.categories.map(
    (category) => ({
      type: category.type,
      name: category.name,
      count: category.issues.length,
    })
  );
  const doneCount = statusBreakdown.reduce(
    (total, status) => (status.type === "DONE" ? total + status.count : total),
    0
  );
  const openCount = totalIssues - doneCount;
  const completionRate = Math.round((doneCount / totalIssues) * 100);
  const priorityBreakdown = getPriorityBreakdown(issues);
  const assigneeBreakdown = getAssigneeBreakdown(issues);

  return (
    <section className="flex h-full flex-col gap-3 overflow-y-auto pb-1">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Total issues" value={totalIssues} />
        <StatTile label="Open" value={openCount} hint="To do and in progress" />
        <StatTile label="Completed" value={doneCount} />
        <StatTile
          label="Completion"
          value={`${completionRate}%`}
          hint={`${doneCount} of ${totalIssues} issues done`}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        <AnalyticsCard title="Issues by status">
          <ul className="flex flex-col gap-3">
            {statusBreakdown.map((status) => (
              <BreakdownRow
                key={status.type}
                label={<StatusLabel type={status.type} name={status.name} />}
                count={status.count}
                total={totalIssues}
                barClassName={categoryStatusColorClasses[status.type].solid}
                addLink={`/projects/${project.id}/board/issue/new?category=${status.type}`}
                addLabel={`Add new ${status.name} issue`}
              />
            ))}
          </ul>
        </AnalyticsCard>

        <AnalyticsCard title="Issues by priority">
          <ul className="flex flex-col gap-3">
            {priorityBreakdown.map((priority) => (
              <BreakdownRow
                key={priority.id}
                label={
                  <PriorityLabel priority={priority.id} name={priority.name} />
                }
                count={priority.count}
                total={totalIssues}
                barClassName={priorityColorClasses[priority.id].solid}
                addLink={`/projects/${project.id}/board/issue/new?priority=${priority.id}`}
                addLabel={`Add new ${priority.name} priority issue`}
              />
            ))}
          </ul>
        </AnalyticsCard>
      </div>

      <AnalyticsCard title="Workload by assignee">
        <ul className="flex flex-col gap-3">
          {assigneeBreakdown.map((assignee) => (
            <BreakdownRow
              key={assignee.user.id}
              label={<AssigneeLabel user={assignee.user} />}
              count={assignee.count}
              total={totalIssues}
              barClassName="bg-background-brand-bold"
              addLink={`/projects/${project.id}/board/issue/new?assignee=${assignee.user.id}`}
              addLabel={`Add new issue assigned to ${assignee.user.name}`}
            />
          ))}
        </ul>
      </AnalyticsCard>
    </section>
  );
};

interface Props {
  project: Project;
}

/** How many issues each priority holds, most urgent first. */
const getPriorityBreakdown = (issues: Issue[]): PriorityBreakdown[] =>
  [...prioritiesMock]
    .sort((a, b) => b.order - a.order)
    .map((priority) => ({
      id: priority.id,
      name: priority.name,
      count: issues.filter((issue) => issue.priority.id === priority.id).length,
    }));

/** How many issues each team member is assigned, busiest first. */
const getAssigneeBreakdown = (issues: Issue[]): AssigneeBreakdown[] => {
  const countByAssignee = new Map<UserId, AssigneeBreakdown>();

  issues.forEach((issue) => {
    const previous = countByAssignee.get(issue.asignee.id);

    countByAssignee.set(issue.asignee.id, {
      user: issue.asignee,
      count: (previous?.count ?? 0) + 1,
    });
  });

  return [...countByAssignee.values()].sort((a, b) => b.count - a.count);
};

const StatTile = ({ label, value, hint }: StatTileProps): JSX.Element => (
  <div className="flex flex-col rounded-md bg-elevation-surface-raised p-3 shadow-xs">
    <span className="font-primary-light text-xs uppercase text-font-subtlest">
      {label}
    </span>
    <span className="mt-2 font-primary-black text-2xl leading-none text-font">
      {value}
    </span>
    {hint && (
      <span className="mt-1.5 font-primary-light text-2xs text-font-subtlest">
        {hint}
      </span>
    )}
  </div>
);

interface StatTileProps {
  label: string;
  value: number | string;
  hint?: string;
}

const AnalyticsCard = ({ title, children }: AnalyticsCardProps): JSX.Element => (
  <div className="flex flex-col rounded-md bg-elevation-surface-raised p-4 shadow-xs">
    <h2 className="mb-4 font-primary-bold text-xs uppercase text-font-subtlest">
      {title}
    </h2>
    {children}
  </div>
);

interface AnalyticsCardProps {
  title: string;
  children: ReactNode;
}

const BreakdownRow = ({
  label,
  count,
  total,
  barClassName,
  addLink,
  addLabel,
}: BreakdownRowProps): JSX.Element => {
  const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <li className="flex items-center gap-3">
      <span className="flex w-32 shrink-0 items-center">{label}</span>
      <span
        role="progressbar"
        aria-label={`${count} of ${total} issues`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={count}
        className="h-2 min-w-0 flex-grow overflow-hidden rounded-full bg-background-neutral"
      >
        <span
          className={cx("block h-full rounded-full", barClassName)}
          style={{ width: `${percentage}%` }}
        />
      </span>
      <span className="w-8 shrink-0 text-right font-primary-bold text-xs text-font">
        {count}
      </span>
      <Link
        to={addLink}
        aria-label={addLabel}
        className="flex shrink-0 cursor-pointer rounded border-none p-1 text-font-subtlest/60 hover:bg-background-neutral"
      >
        <AiOutlinePlus size={16} />
      </Link>
    </li>
  );
};

interface BreakdownRowProps {
  label: ReactNode;
  count: number;
  total: number;
  barClassName: string;
  /** Opens a new issue with this row's status, priority or assignee filled in. */
  addLink: string;
  addLabel: string;
}

const StatusLabel = ({ type, name }: StatusLabelProps): JSX.Element => (
  <span
    className={cx(
      "flex w-fit items-center rounded px-1 py-0.5 text-2xs uppercase",
      categoryStatusColorClasses[type].chip
    )}
  >
    {name}
  </span>
);

interface StatusLabelProps {
  type: CategoryType;
  name: string;
}

const PriorityLabel = ({ priority, name }: PriorityLabelProps): JSX.Element => (
  <span className="flex items-center gap-2 font-primary-light text-xs uppercase text-font-subtle">
    <PriorityIcon priority={priority} size={14} />
    {name}
  </span>
);

interface PriorityLabelProps {
  priority: PriorityId;
  name: string;
}

const AssigneeLabel = ({ user }: AssigneeLabelProps): JSX.Element => (
  <span className="flex min-w-0 items-center gap-2">
    <UserAvatar
      name={user.name}
      image={user.image}
      color={user.color}
      size={24}
    />
    <span className="truncate font-primary-light text-xs text-font">
      {user.name}
    </span>
  </span>
);

interface AssigneeLabelProps {
  user: User;
}

const EmptyAnalytics = ({ projectId }: EmptyAnalyticsProps): JSX.Element => (
  <div className="flex h-full flex-col items-center justify-center rounded-md bg-elevation-surface-sunken text-font-subtlest">
    <ImStatsDots size={36} />
    <p className="mt-4 font-primary-light text-xs uppercase">
      No issues to report on yet
    </p>
    <p className="mt-2 font-primary-light text-2xs">
      The project numbers appear here once it has issues.
    </p>
    <Link
      to={`/projects/${projectId}/board`}
      className="mt-4 rounded px-2 py-1 font-primary-bold text-xs text-font-brand hover:bg-background-neutral"
    >
      Go to the board
    </Link>
  </div>
);

interface EmptyAnalyticsProps {
  projectId: ProjectId;
}

interface StatusBreakdown {
  type: CategoryType;
  name: string;
  count: number;
}

interface PriorityBreakdown {
  id: PriorityId;
  name: string;
  count: number;
}

interface AssigneeBreakdown {
  user: User;
  count: number;
}
