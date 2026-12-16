import type {
  LoaderFunction,
  ActionFunction,
  MetaFunction,
} from "react-router";
import { data as json, redirect } from "react-router";
import { useLoaderData } from "react-router";
import {
  accounts,
  getAccountByUsername,
  Role,
} from "@domain/auth";
import { getUsers } from "@infrastructure/db/user";
import { getUserSession } from "@app/session-storage";
import { LoginView } from "@app/ui/login";
import { formatTags, formatProperties } from "@utils/meta";

export const meta: MetaFunction = () => {
  const title = "Jira clone - Sign in";
  const description =
    "Sign in with one of the demo accounts to see your projects.";
  const image = "https://jira-clone.fly.dev/static/images/readme/projects.png";
  const url = "https://jira-clone.fly.dev/login";

  const tags = {
    charset: "utf-8",
    viewport: "width=device-width,initial-scale=1",
    title: title,
    description: description,
    "twitter:card": "summary_large_image",
    "twitter:site": url,
    "twitter:domain": "jira-clone.fly.dev",
    "twitter:title": title,
    "twitter:description": description,
    "twitter:image": image,
    "twitter:image:width": "1297",
    "twitter:image:height": "635",
    "twitter:image:alt": title,
    "twitter:creator": "@Jack_DanielSG",
    "twitter:creator:id": "Jack_DanielSG",
  };

  const properties = {
    "og:url": url,
    "og:type": "website",
    "og:site_name": title,
    "og:title": title,
    "og:description": description,
    "og:image": image,
  };

  return [{ title }, ...formatTags(tags), ...formatProperties(properties)];
};

export type DemoAccount = {
  username: string;
  password: string;
  role: Role;
  name: string;
};

type LoaderData = {
  demoAccounts: DemoAccount[];
};

export type ActionData = {
  errors: LoginErrors;
  username: string;
};

type LoginErrors = {
  username?: string;
  password?: string;
  credentials?: string;
};

export const loader: LoaderFunction = async ({ request }) => {
  const userSession = await getUserSession(request);

  if (userSession.getUser()) {
    return redirect("/projects");
  }

  const users = await getUsers();

  const demoAccounts: DemoAccount[] = accounts.map((account) => ({
    username: account.username,
    password: account.password,
    role: account.role,
    name:
      users.find((user) => user.id === account.userId)?.name ?? account.username,
  }));

  return json<LoaderData>({ demoAccounts });
};

export const action: ActionFunction = async ({ request }) => {
  const formData = await request.formData();
  const _action = formData.get("_action") as string;

  if (_action !== "signIn") {
    throw new Error(`Invalid action: '${_action}'. Values must be 'signIn'`);
  }

  const username = ((formData.get("username") as string) || "").trim();
  const password = (formData.get("password") as string) || "";

  const errors: LoginErrors = {};

  if (!username) {
    errors.username = "Enter your username";
  }

  if (!password) {
    errors.password = "Enter your password";
  }

  if (Object.keys(errors).length > 0) {
    return json<ActionData>({ errors, username }, { status: 400 });
  }

  const account = getAccountByUsername(username);

  if (!account || account.password !== password) {
    return json<ActionData>(
      {
        errors: { credentials: "Incorrect username or password" },
        username,
      },
      { status: 400 }
    );
  }

  const userSession = await getUserSession(request);
  userSession.setUser(account.userId);

  return redirect("/projects", {
    headers: { "Set-Cookie": await userSession.commit() },
  });
};

export default function LoginRoute() {
  const { demoAccounts } = useLoaderData<LoaderData>();
  return <LoginView demoAccounts={demoAccounts} />;
}
