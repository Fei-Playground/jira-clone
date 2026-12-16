export type PriorityId = "low" | "medium" | "high";
export type Priority = {
  id: PriorityId;
  name: string;
  order: number;
};

const priorityLabels: Record<PriorityId, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

/**
 * Accessible name for a priority flag, e.g. "Priority: High".
 * A value that is not one of the known priorities falls back to "Priority: None".
 */
export const getPriorityLabel = (priority: PriorityId): string =>
  `Priority: ${priorityLabels[priority] ?? "None"}`;
