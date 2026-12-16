import { Form, Link } from "react-router";
import cx from "classix";
import { HiQuestionMarkCircle } from "react-icons/hi";
import { AiFillGithub } from "react-icons/ai";
import { canManageSettings } from "@domain/auth";
import { useUserStore } from "@app/store/user.store";
import { Tooltip } from "@app/components/tooltip";
import { RoleBadge } from "@app/components/role-badge";
import { SelctTheme } from "./select-theme";
import { UserProfile } from "./user-profile";

export const Header = (): JSX.Element => {
  const { user, role } = useUserStore();

  const iconBaseClass =
    "w-[24px] h-[24px] text-icon rounded-full flex items-center justify-center hover:bg-background-brand-subtlest hover:text-icon-brand";

  return (
    <header className="relative z-10 flex w-full items-center justify-between bg-elevation-surface-raised px-5 py-2 shadow-[0_1px_5px_-1px_rgba(0,0,0,0.3)]">
      <section>
        <Link
          to="/"
          className="flex cursor-pointer items-center rounded px-3 py-2 text-font hover:bg-background-brand-subtlest hover:text-font-brand"
        >
          <img src="/images/logo.png" width={24} height={24} alt="Logo" />
          <span className="ml-2">Jira Clone</span>
        </Link>
      </section>
      <section className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-font">{user.name}</span>
          <RoleBadge role={role} />
        </div>
        {canManageSettings(role) && (
          <Link
            to="/settings"
            className="rounded p-1 text-sm text-link hover:underline"
          >
            Settings
          </Link>
        )}
        <Tooltip title="About">
          <button
            aria-label="About this website"
            disabled
            className={cx(iconBaseClass, "cursor-not-allowed")}
          >
            <HiQuestionMarkCircle size={24} />
          </button>
        </Tooltip>
        <Tooltip title="Github">
          <a
            href="https://github.com/daniserrano7/jira-clone"
            className={iconBaseClass}
            aria-label="Go to my Github"
          >
            <AiFillGithub size={24} />
          </a>
        </Tooltip>
        <SelctTheme />
        <UserProfile />
        <Form action="action/logout" method="post">
          <button
            type="submit"
            aria-label="Sign out"
            className="cursor-pointer rounded p-1 text-sm text-link hover:underline"
          >
            Sign out
          </button>
        </Form>
      </section>
    </header>
  );
};
