import { createCookieSessionStorage } from "react-router";
import { SESSION_SECRET } from "./shared";

const SIDEBAR_SESSION_KEY = "sidebarIsOpen";

const sidebarStorage = createCookieSessionStorage({
  cookie: {
    name: "sidebar_session",
    secure: process.env.NODE_ENV === "production",
    secrets: [SESSION_SECRET],
    sameSite: "lax",
    path: "/",
    httpOnly: true,
  },
});

export const getSidebarSession = async (request: Request) => {
  const session = await sidebarStorage.getSession(request.headers.get("Cookie"));

  return {
    getIsOpen: (): boolean | undefined => {
      const isOpen = session.get(SIDEBAR_SESSION_KEY);
      return typeof isOpen === "boolean" ? isOpen : undefined;
    },
    setIsOpen: (isOpen: boolean) => {
      session.set(SIDEBAR_SESSION_KEY, isOpen);
    },
    commit: () => sidebarStorage.commitSession(session, { expires: new Date("2088-10-18") }),
  };
};
