import {
  createContext,
  useContext,
  useState,
  Dispatch,
  SetStateAction,
} from "react";
import { Project } from "@domain/project";

export type DueFilterOption = "overdue" | "week";
export type DueFilter = DueFilterOption | null;

interface ProjectStore {
  project: Project;
  search: string;
  setSearch: Dispatch<SetStateAction<string>>;
  dueFilter: DueFilter;
  setDueFilter: Dispatch<SetStateAction<DueFilter>>;
}

const ProjectContext = createContext<ProjectStore | undefined>(undefined);

export const ProjectContextProvider = ({
  project,
  children,
}: {
  project: Project;
  children: JSX.Element;
}): JSX.Element => {
  const [search, setSearch] = useState("");
  const [dueFilter, setDueFilter] = useState<DueFilter>(null);

  return (
    <ProjectContext.Provider
      value={{ project, search, setSearch, dueFilter, setDueFilter }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProjectStore = (): ProjectStore => {
  const projectStore = useContext(ProjectContext);
  if (!projectStore) {
    throw new Error("Project context not found");
  }
  return projectStore;
};
