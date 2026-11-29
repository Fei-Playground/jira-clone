import type { LoaderFunction, MetaFunction } from "react-router";
import { data as json, useLoaderData } from "react-router";
import invariant from "tiny-invariant";
import { Project, ProjectId } from "@domain/project";
import { getProject } from "@infrastructure/db/project";
import { CalendarView } from "@app/ui/main/project/calendar";
import { Error500 } from "@app/components/error-500";

export const meta: MetaFunction = () => [
  { title: "Jira clone - Calendar" },
  {
    name: "description",
    content: "See every issue of your project on its due date.",
  },
];

type LoaderData = {
  project: Project;
};

export const loader: LoaderFunction = async ({ params }) => {
  const projectId = params.projectId as ProjectId;

  invariant(params.projectId, `params.projectId is required`);

  const project: Project | null = await getProject(projectId);

  if (!project) {
    throw new Response("Not Found", {
      status: 404,
    });
  }

  return json<LoaderData>({ project });
};

export function ErrorBoundary({ error }: { error: Error }) {
  console.error(error);
  const errorMessage = "The calendar page failed. Navigate to the board page";

  return (
    <div className="flex h-full items-center justify-center">
      <Error500 message={errorMessage} href="board" />
    </div>
  );
}

export default function CalendarRoute() {
  const { project } = useLoaderData() as LoaderData;
  return <CalendarView project={project} />;
}
