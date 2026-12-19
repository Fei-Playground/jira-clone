export type IssueSize = "S" | "M" | "L" | "Unsized";

/**
 * Turns an issue's story points into the size label shown on the board.
 * 1-2 points are "S", 3-5 are "M" and 8 or more are "L".
 * An issue without story points (or with none worth sizing) is "Unsized".
 */
export const getIssueSize = (storyPoints?: number | null): IssueSize => {
  if (storyPoints === undefined || storyPoints === null) {
    return "Unsized";
  }

  if (storyPoints >= 8) {
    return "L";
  }

  if (storyPoints >= 3) {
    return "M";
  }

  if (storyPoints >= 1) {
    return "S";
  }

  return "Unsized";
};
