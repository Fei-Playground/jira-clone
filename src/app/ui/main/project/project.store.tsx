import {
  createContext,
  useContext,
  useState,
  Dispatch,
  SetStateAction,
} from "react";
import { Project } from "@domain/project";

interface ProjectStore {
  project: Project;
  search: string;
  setSearch: Dispatch<SetStateAction<string>>;
  showOverdueOnly: boolean;
  setShowOverdueOnly: Dispatch<SetStateAction<boolean>>;
  showDueThisWeek: boolean;
  setShowDueThisWeek: Dispatch<SetStateAction<boolean>>;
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
  const [showOverdueOnly, setShowOverdueOnly] = useState(false);
  const [showDueThisWeek, setShowDueThisWeek] = useState(false);

  return (
    <ProjectContext.Provider
      value={{
        project,
        search,
        setSearch,
        showOverdueOnly,
        setShowOverdueOnly,
        showDueThisWeek,
        setShowDueThisWeek,
      }}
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
