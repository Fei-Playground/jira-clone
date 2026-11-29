import { Link, Outlet } from "react-router";
import { AiOutlinePlus } from "react-icons/ai";
import { ProjectSummary } from "@domain/project";
import { ProjectCard } from "./project-card";

export const ProjectsView = ({
  projectsSummary,
}: ProjectsViewProps): JSX.Element => {
  return (
    <div className="p-6">
      <h1 className="font-primary-black text-2xl">PROJECTS</h1>
      <div className="mt-8">
        <Link
          to="new"
          className="flex w-fit cursor-pointer items-center justify-center gap-2 rounded bg-background-neutral py-3 pl-3 pr-4 text-font hover:bg-background-neutral-hovered active:bg-background-neutral-pressed"
        >
          <AiOutlinePlus size={22} aria-hidden="true" />
          <span className="leading-4">Add Project</span>
        </Link>
      </div>
      <div className="mt-4 grid grid-cols-[repeat(auto-fit,_400px)] gap-8">
        {projectsSummary.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
      <Outlet />
    </div>
  );
};

interface ProjectsViewProps {
  projectsSummary: ProjectSummary[];
}
