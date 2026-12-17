import type { ActionFunction } from "react-router";
import { data as json, redirect } from "react-router";
import { getSidebarSession } from "@app/session-storage/sidebar-storage.server";

export const loader = () => redirect("/", { status: 404 });

export const action: ActionFunction = async ({ request }) => {
  const form = await request.formData();
  const isOpen = form.get("isOpen") === "true";
  const sidebarSession = await getSidebarSession(request);
  sidebarSession.setIsOpen(isOpen);

  return json(
    { success: true },
    {
      headers: { "Set-Cookie": await sidebarSession.commit() },
    }
  );
};

export default function SetSidebarAction() {
  return <div>Oops... You should not see this.</div>;
}
