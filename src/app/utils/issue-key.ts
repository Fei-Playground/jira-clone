export const issueKey = (projectKey: string, issueNumber: number): string => {
  return `${projectKey.trim().toUpperCase()}-${issueNumber}`;
};
