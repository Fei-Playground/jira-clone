import { useState, useEffect, useRef, Dispatch, SetStateAction } from "react";
import { Link, useFetcher } from "react-router";
import { AiOutlinePlus } from "react-icons/ai";
import { RxValueNone } from "react-icons/rx";
import cx from "classix";
import { useDrop } from "react-dnd";
import { Category } from "@domain/category";
import { Issue, IssueId } from "@domain/issue";
import { ScrollArea } from "@app/components/scroll-area";
import { useProjectStore } from "@app/ui/main/project";
import { useSortBy } from "@app/hooks/useSortBy";
import { useToday } from "@app/hooks/useToday";
import { isOverdue, isDueThisWeek, compareDueDates } from "@utils/due-date";
import { IssueCard, DropItem, DRAG_ISSUE_CARD } from "./issue-card";

export const CategoryColumn = (props: CategoryColumnProps): JSX.Element => {
  const {
    category,
    isDragging,
    submittingIssues,
    setSubmittingIssues,
    handleDragging,
  } = props;
  const [columnHeight, setColumnHeight] = useState<number>(0);
  const columnRef = useRef<HTMLDivElement>(null);
  const fetcher = useFetcher();
  const sortBy = useSortBy();
  const today = useToday();
  const { search, showOverdueOnly, showDueThisWeek } = useProjectStore();
  const emptyCategory = category.issues.length === 0;
  const issueLink = sortBy
    ? `issue/new?category=${category.type}&sortBy=${sortBy}`
    : `issue/new?category=${category.type}`;

  const updateIssueOnCardDrop = (item: DropItem) => {
    if (item.categoryId === category.id) {
      return;
    }

    fetcher.submit(
      {
        _action: "updateIssueCategory",
        issueId: item.issueId,
        categoryId: category.id,
      },
      {
        method: "post",
      }
    );

    if (!submittingIssues.includes(item.issueId)) {
      setSubmittingIssues((prev) => [...prev, item.issueId]);
    }
  };

  const [{ isOver }, dropRef] = useDrop(
    () => ({
      accept: DRAG_ISSUE_CARD,
      drop: (item: DropItem) => updateIssueOnCardDrop(item),
      collect: (monitor) => ({
        isOver: !!monitor.isOver(),
      }),
    }),
    [category.id]
  );

  // With both toggles on, an issue passes if it matches either one:
  // an overdue date and a date within this week can never be the same date.
  const matchesDueFilters = (issue: Issue): boolean => {
    if (!showOverdueOnly && !showDueThisWeek) return true;
    if (!issue.dueDate || today === null) return false;

    return (
      (showOverdueOnly && isOverdue(issue.dueDate, today)) ||
      (showDueThisWeek && isDueThisWeek(issue.dueDate, today))
    );
  };

  const filteredIssues = (): Issue[] => {
    const issues = category.issues.filter(
      (issue) =>
        issue.name.toLowerCase().includes(search) && matchesDueFilters(issue)
    );

    // Either toggle on: soonest due date first (every issue left has a due date)
    if (showOverdueOnly || showDueThisWeek) {
      issues.sort((a, b) => compareDueDates(a.dueDate ?? "", b.dueDate ?? ""));
    }

    return issues;
  };

  const visibleIssues = filteredIssues();

  useEffect(() => {
    if (fetcher.data && fetcher.data.issueId) {
      const { issueId } = fetcher.data;
      setSubmittingIssues((prev) => prev.filter((id) => id !== issueId));
    }
  }, [fetcher, setSubmittingIssues]);

  useEffect(() => {
    if (columnRef.current) {
      setColumnHeight(columnRef.current.offsetHeight);
    }
  }, []);

  return (
    <div
      ref={dropRef as unknown as React.Ref<HTMLDivElement>}
      className="relative flex h-full w-[260px] max-w-[260px] flex-col rounded-md bg-elevation-surface-sunken"
    >
      {/* Column drop area */}
      <div
        className={cx(
          "absolute z-50 box-border h-[100%] w-[100%] rounded p-1.5 duration-200",
          isDragging ? "visible" : "hidden",
          isOver || "bg-background-drop"
        )}
      >
        <div
          className={cx(
            "relative h-full w-full rounded border-[3px]",
            isDragging ? "visible" : "hidden",
            isOver
              ? "border-solid border-border-success"
              : "flex items-center justify-center border-dashed border-border-brand"
          )}
        >
          {!isOver && (
            <span className="rounded bg-elevation-surface px-1">DROP HERE</span>
          )}
        </div>
      </div>
      {/* Column header */}
      <div className="sticky left-0 top-0 flex justify-between px-3 py-2.5 font-primary-light text-xs uppercase text-font-subtlest duration-200 ease-in-out">
        <span className="flex gap-2">
          <span>{category.name}</span>
          {!emptyCategory && <span>( {category.issues.length} )</span>}
        </span>
        <Link
          to={issueLink}
          className="text-font-subtlest/60 flex cursor-pointer rounded border-none p-1 hover:bg-background-neutral"
          aria-label={`Add new ${category.name} issue`}
        >
          <AiOutlinePlus size={24} />
        </Link>
      </div>
      {/* Column body items */}
      <div ref={columnRef} className="h-full">
        <div style={{ height: `${columnHeight}px` }}>
          <ScrollArea>
            <ul className="mt-1 max-w-[260px] px-3 pb-1">
              {visibleIssues.length === 0 ? (
                <EmptyCategory />
              ) : (
                visibleIssues.map((issue, index) => (
                  <li key={index} className="mb-2">
                    <IssueCard
                      issue={issue}
                      categoryId={category.id}
                      isSubmitting={submittingIssues.includes(issue.id)}
                      handleDragging={handleDragging}
                    />
                  </li>
                ))
              )}
            </ul>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
};

interface CategoryColumnProps {
  category: Category;
  isDragging: boolean;
  submittingIssues: IssueId[];
  setSubmittingIssues: Dispatch<SetStateAction<IssueId[]>>;
  handleDragging: (isDragging: boolean) => void;
}

const EmptyCategory = (): JSX.Element => (
  <li className="mt-4 flex flex-col items-center text-font-subtlest">
    <RxValueNone size={36} />
    <p className="mt-4 font-primary-light text-xs uppercase">No issues found</p>
  </li>
);
