import { useCallback } from "react";

/** Marks the card arrow-key navigation moves focus to. */
export const BOARD_CARD_ATTRIBUTE = "data-issue-card";
/** Marks the card list that makes up one board column. */
export const BOARD_COLUMN_ATTRIBUTE = "data-issue-column";
/** Marks the element holding every board column. */
export const BOARD_ATTRIBUTE = "data-issue-board";

const CARD_SELECTOR = `[${BOARD_CARD_ATTRIBUTE}]`;
const COLUMN_SELECTOR = `[${BOARD_COLUMN_ATTRIBUTE}]`;
const BOARD_SELECTOR = `[${BOARD_ATTRIBUTE}]`;

const ARROW_KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

/**
 * Moves focus between the board's cards with the arrow keys: up and down within
 * a column, left and right across the neighbouring columns. Focus stays on the
 * card, so Enter and Space keep opening it.
 *
 * The handler is meant for the element wrapping the columns — the keydown of a
 * focused card bubbles up to it.
 */
export const useBoardKeyboardNavigation = (): ((
  e: React.KeyboardEvent<HTMLElement>
) => void) => {
  const handleArrowNavigation = useCallback(
    (e: React.KeyboardEvent<HTMLElement>) => {
      if (
        !ARROW_KEYS.includes(e.key) ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey
      ) {
        return;
      }

      const card = (e.target as HTMLElement).closest<HTMLElement>(CARD_SELECTOR);
      const column = card?.closest<HTMLElement>(COLUMN_SELECTOR);
      const board = column?.closest<HTMLElement>(BOARD_SELECTOR);

      if (!card || !column || !board) return;

      const cardsInColumn = getCards(column);
      const cardIndex = cardsInColumn.indexOf(card);
      const movesWithinColumn = e.key === "ArrowUp" || e.key === "ArrowDown";

      const nextCard = movesWithinColumn
        ? cardsInColumn[cardIndex + (e.key === "ArrowDown" ? 1 : -1)]
        : getCardInNeighbouringColumn(
            board,
            column,
            cardIndex,
            e.key === "ArrowRight" ? 1 : -1
          );

      // At the edge of the board the arrow key keeps its usual meaning
      if (!nextCard) return;

      e.preventDefault();
      nextCard.focus();
    },
    []
  );

  return handleArrowNavigation;
};

/**
 * Sideways focus keeps its position: leaving the third card of a column lands
 * on the third card of the next one, or on its last card when that column is
 * shorter. A column with no cards is skipped over by returning nothing.
 */
const getCardInNeighbouringColumn = (
  board: HTMLElement,
  column: HTMLElement,
  cardIndex: number,
  offset: number
): HTMLElement | undefined => {
  const columns = [...board.querySelectorAll<HTMLElement>(COLUMN_SELECTOR)];
  const targetColumn = columns[columns.indexOf(column) + offset];

  if (!targetColumn) return undefined;

  const cards = getCards(targetColumn);

  return cards[Math.min(cardIndex, cards.length - 1)];
};

const getCards = (column: HTMLElement): HTMLElement[] => [
  ...column.querySelectorAll<HTMLElement>(CARD_SELECTOR),
];
