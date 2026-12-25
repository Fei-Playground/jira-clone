import type { LoaderFunction } from "react-router";
import { useEffect } from "react";
import { isRouteErrorResponse, useParams, useRouteError } from "react-router";
import { toast } from "react-toastify";
import { ProjectId } from "@domain/project";
import { Error404 } from "@app/components/error-404";
import { Error500 } from "@app/components/error-500";

export const loader: LoaderFunction = async () => {
  throw new Response("Not Found", {
    status: 404,
  });
};

export function ErrorBoundary() {
  const error = useRouteError();
  const params = useParams();
  const projectId = params.projectId as ProjectId;
  const slug = params["*"] as string;
  const boardUrl = `/projects/${projectId}/board`;
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;

  useEffect(() => {
    if (isNotFound) toast.warning("Try to go back to the previous page.");
  }, [isNotFound]);

  if (!isNotFound) {
    const errorMessage = "The page failed. Navigate to the boards page";
    return (
      <div className="flex h-full items-center justify-center">
        <Error500 message={errorMessage} href={boardUrl} />
      </div>
    );
  }

  const errorMessage = `The section "/${slug}" does not exists, so a fallback 404 is shown (check network tab). Navigate to boards page`;
  return (
    <div className="flex h-full items-center justify-center">
      <Error404 message={errorMessage} href={boardUrl} />
    </div>
  );
}

// This will never render
export default function Error404Route() {
  return null;
}
