import { Link, Outlet } from "react-router";
import { AiOutlinePlus } from "react-icons/ai";
import { ProjectSummary } from "@domain/project";
import { canCreateProjects } from "@domain/auth";
import { useUserStore } from "@app/store/user.store";
import { Button } from "@app/components/button";
import { ProjectCard } from "./project-card";

export const ProjectsView = ({
  projectsSummary,
}: ProjectsViewProps): JSX.Element => {
  const { role } = useUserStore();

  return (
    <div className="p-6">
      <h1 className="font-primary-black text-2xl">PROJECTS</h1>
      <div className="mt-8">
        {canCreateProjects(role) ? (
          <Link to="new" className="flex w-fit">
            <Button
              color="neutral"
              variant="subtlest"
              className="py-3 pl-3 pr-4"
            >
              <span>
                <AiOutlinePlus size={22} />
              </span>
              <span className="leading-4">Add Project</span>
            </Button>
          </Link>
        ) : (
          <p className="font-primary-light text-xs uppercase text-font-subtlest">
            View only
          </p>
        )}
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
