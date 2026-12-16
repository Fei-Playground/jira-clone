import type { LoaderFunction } from "react-router";
import { data as json, redirect } from "react-router";
import { useLoaderData } from "react-router";
import { User } from "@domain/user";
import { Role, getRole } from "@domain/auth";
import { getUserSession } from "@app/session-storage/user-storage.server";
import { getUser } from "@infrastructure/db/user";
import { MainLayout } from "@app/ui/main";

type LoaderData = {
  user: User;
  role: Role;
};

export const loader: LoaderFunction = async ({ request }) => {
  const userSession = await getUserSession(request);
  const userId = userSession.getUser();

  if (!userId) {
    return redirect("/login");
  }

  const user = await getUser(userId);

  if (!user) {
    throw new Response("Not Found", {
      status: 404,
    });
  }

  const role = getRole(userId);

  if (!role) {
    return redirect("/login");
  }

  return json<LoaderData>({
    user: user,
    role: role,
  });
};

export default function AppRoute() {
  const { user, role } = useLoaderData() as LoaderData;
  return <MainLayout user={user} role={role} />;
}
