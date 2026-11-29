export const ISSUE_CARD_ATTRIBUTE = "data-issue-card";
export const CATEGORY_COLUMN_ATTRIBUTE = "data-category-column";

const ISSUE_CARD_SELECTOR = `[${ISSUE_CARD_ATTRIBUTE}]`;
const CATEGORY_COLUMN_SELECTOR = `[${CATEGORY_COLUMN_ATTRIBUTE}]`;

type ArrowKey = "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight";

export const isArrowKey = (key: string): key is ArrowKey =>
  key === "ArrowUp" || key === "ArrowDown" || key === "ArrowLeft" || key === "ArrowRight";

const getCards = (column: Element): HTMLElement[] =>
  Array.from(column.querySelectorAll<HTMLElement>(ISSUE_CARD_SELECTOR));

/**
 * Moves focus from `current` (an issue card link) to the neighbouring card:
 * up/down stay in the column, left/right go to the closest column that has
 * cards, landing on the same row (or the last card when that column is
 * shorter). Returns true when focus moved.
 */
export const focusAdjacentCard = (current: HTMLElement, key: ArrowKey): boolean => {
  const column = current.closest(CATEGORY_COLUMN_SELECTOR);
  if (!column) return false;

  const cards = getCards(column);
  const index = cards.indexOf(current);
  if (index === -1) return false;

  let next: HTMLElement | undefined;

  if (key === "ArrowUp") next = cards[index - 1];
  if (key === "ArrowDown") next = cards[index + 1];

  if (key === "ArrowLeft" || key === "ArrowRight") {
    const columns = Array.from(
      column.parentElement?.querySelectorAll(CATEGORY_COLUMN_SELECTOR) ?? []
    );
    const step = key === "ArrowLeft" ? -1 : 1;

    for (let i = columns.indexOf(column) + step; columns[i]; i += step) {
      const candidates = getCards(columns[i]);
      if (candidates.length > 0) {
        next = candidates[Math.min(index, candidates.length - 1)];
        break;
      }
    }
  }

  if (!next) return false;

  next.focus();
  return true;
};
