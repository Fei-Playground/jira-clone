export type IssueTypeId = "task";

const issueTypeLabels: Record<IssueTypeId, string> = {
  task: "Task",
};

/**
 * Accessible name for an issue type icon, e.g. "Issue type: Task".
 * A value that is not one of the known issue types falls back to "Issue type: None".
 */
export const getIssueTypeLabel = (type: IssueTypeId): string =>
  `Issue type: ${issueTypeLabels[type] ?? "None"}`;
