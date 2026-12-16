import type { LoaderFunction, MetaFunction } from "react-router";
import { data as json, redirect } from "react-router";
import { canManageSettings, getRole } from "@domain/auth";
import { getUserSession } from "@app/session-storage";
import { SettingsView } from "@app/ui/main/settings";

export const meta: MetaFunction = () => {
  const title = "Jira clone - Settings";

  return [{ title }];
};

export const loader: LoaderFunction = async ({ request }) => {
  const userSession = await getUserSession(request);
  const userId = userSession.getUser();

  if (!userId) {
    return redirect("/login");
  }

  const role = getRole(userId);

  if (!role || !canManageSettings(role)) {
    return redirect("/projects");
  }

  return json({});
};

export default function SettingsRoute() {
  return <SettingsView />;
}
