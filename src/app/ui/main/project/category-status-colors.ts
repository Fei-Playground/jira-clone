import { CategoryType } from "@domain/category/category";

/**
 * The colour every workflow status uses across the project UI: the status chip
 * in the issue panel select and the bars on the analytics page. One map, so a
 * status cannot read one colour on the board and another in the reports.
 */
export const categoryStatusColorClasses: Record<
  CategoryType,
  CategoryStatusColorClasses
> = {
  TODO: {
    chip: "bg-background-accent-grey-subtler text-font-accent-grey",
    solid: "!bg-background-accent-grey-bolder",
    solidHovered: "hover:bg-background-accent-grey-bolder-hovered",
  },
  IN_PROGRESS: {
    chip: "bg-background-accent-blue-subtler text-font-accent-blue",
    solid: "!bg-background-accent-blue-bolder",
    solidHovered: "hover:bg-background-accent-blue-bolder-hovered",
  },
  DONE: {
    chip: "bg-background-accent-green-subtler text-font-accent-green",
    solid: "!bg-background-accent-green-bolder",
    solidHovered: "hover:bg-background-accent-green-bolder-hovered",
  },
};

export interface CategoryStatusColorClasses {
  /** Background and text for a subtle status chip. */
  chip: string;
  /**
   * Solid fill of the status, e.g. a progress bar. It carries the important
   * modifier so the select trigger can override the background Radix gives it.
   */
  solid: string;
  /** Hover state that pairs with `solid`. */
  solidHovered: string;
}
