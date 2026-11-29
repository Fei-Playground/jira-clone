import { Outlet, Link, useLocation } from "react-router";
import { Sidebar } from "@app/ui/main/project/sidebar";

const sectionTitles: Record<string, string> = {
  board: "Board",
  calendar: "Calendar",
  analytics: "Analytics",
  backlog: "Backlog",
};
const defaultSection = "board";

/**
 * The issue panel opens over a section and adds its own segments to the path,
 * so the section is the known one anywhere in the path rather than the last
 * segment.
 */
const sectionOf = (pathname: string): string =>
  pathname.split("/").find((segment) => segment in sectionTitles) ??
  defaultSection;

export const ProjectView = ({
  name,
  description,
  image,
}: Props): JSX.Element => {
  const location = useLocation();
  const section = sectionOf(location.pathname);

  const sectionTitle = sectionTitles[section] || sectionTitles[defaultSection];

  return (
    <div className="relative flex h-full flex-grow">
      <Sidebar
        projectName={name}
        projectDescription={description || "Description undefined"}
        projectImage={image || "/images/default-project.png"}
      />
      <div className="z-10 flex h-full w-full flex-grow flex-col px-5 py-6">
        <section>
          <Link to="/projects" className="underline underline-offset-[3px]">
            Projects
          </Link>
          <span className="mx-2">/</span>
          <span>{name}</span>
          <h1 className="mb-5 mt-4 font-primary-black text-2xl">
            {sectionTitle}
          </h1>
        </section>
        <Outlet />
      </div>
    </div>
  );
};

interface Props {
  name: string;
  description?: string;
  image: string;
}
