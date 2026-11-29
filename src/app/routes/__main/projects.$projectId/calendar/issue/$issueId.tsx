/**
 * The issue panel, opened over the calendar. It is the board's panel module —
 * the panel returns to whichever page it was opened from — so this route only
 * mounts it at a calendar URL. React Router derives a route's id from its file,
 * so the two mount points need a file each.
 */
export {
  default,
  loader,
  action,
  meta,
  CatchBoundary,
} from "@app/routes/__main/projects.$projectId/board/issue/$issueId";
