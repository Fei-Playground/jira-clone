import { useState, useRef, useEffect } from "react";
import { NavLink, useFetcher } from "react-router";
import { HiOutlineViewBoards } from "react-icons/hi";
import cx from "classix";
import { RiArrowDropLeftLine } from "react-icons/ri";
import { ImStatsDots } from "react-icons/im";
import { BsListNested, BsCloudSlash } from "react-icons/bs";
import { TbError404 } from "react-icons/tb";
import { Tooltip } from "@app/components/tooltip";

export const Sidebar = (props: Props): JSX.Element => {
  const {
    projectName,
    projectDescription,
    projectImage,
    isOpen: initialIsOpen,
  } = props;
  const [isOpen, setIsOpen] = useState<boolean>(initialIsOpen ?? true);

  // Persist the choice so the sidebar keeps it after a reload
  const persistSidebar = useFetcher();
  const persistSidebarRef = useRef(persistSidebar);
  useEffect(() => {
    persistSidebarRef.current = persistSidebar;
  }, [persistSidebar]);

  const toggleSidebar = () => {
    const nextIsOpen = !isOpen;
    setIsOpen(nextIsOpen);
    persistSidebarRef.current.submit(
      { isOpen: String(nextIsOpen) },
      { action: "/action/set-sidebar", method: "post" }
    );
  };

  return (
    <aside
      className={cx(
        "relative flex h-full shrink-0 transition-[width] duration-300 ease-out",
        isOpen ? "w-[252px]" : "w-[60px]"
      )}
    >
      <div
        id="project-sidebar"
        className={cx(
          "flex h-full flex-col bg-elevation-surface-sunken transition-[width] duration-300 ease-out",
          isOpen ? "w-[240px]" : "w-[48px]"
        )}
      >
        <section
          className={cx(
            "flex w-full items-start",
            isOpen ? "px-5 py-6" : "justify-center px-2.5 py-4"
          )}
        >
          <img
            src={projectImage}
            width={28}
            height={28}
            alt="project"
            className="shrink-0 rounded-[3px]"
          />
          {isOpen && (
            <div className="ml-4 w-full whitespace-normal text-font">
              <p className="font-primary-bold text-lg leading-4">
                {projectName}
              </p>
              <p className="mt-2 line-clamp-2 font-primary-light text-sm leading-4">
                {projectDescription}
              </p>
            </div>
          )}
        </section>
        <section className={cx("flex-grow", isOpen ? "p-3" : "px-1 py-2")}>
          <nav className="flex flex-col gap-1">
            {navItems.map((navItem) => (
              <NavItem key={navItem.href} {...navItem} isOpen={isOpen} />
            ))}
          </nav>
        </section>
      </div>
      <div className="relative h-full w-3 shrink-0">
        <div className="absolute left-0 h-full w-[3px] bg-gradient-to-l from-[rgba(0,0,0,0.2)] to-[rgba(0,0,0,0.0)] opacity-50" />
        <button
          onClick={toggleSidebar}
          className={cx(
            "absolute -left-[12px] mt-6 flex h-[24px] w-[24px] cursor-pointer items-center justify-center rounded-full border-none bg-elevation-surface-raised text-icon shadow-[0_1px_5px_-1px_rgba(0,0,0,0.3)] transition-transform delay-150 duration-200 ease-in hover:bg-icon-brand hover:text-font-inverse",
            !isOpen && "rotate-180"
          )}
          aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
          aria-expanded={isOpen}
          aria-controls="project-sidebar"
        >
          <RiArrowDropLeftLine size={24} />
        </button>
      </div>
    </aside>
  );
};

interface Props {
  projectName: string;
  projectDescription: string;
  projectImage: string;
  isOpen?: boolean;
}

const navItems: Omit<NavItemProps, "isOpen">[] = [
  {
    href: "board",
    icon: <HiOutlineViewBoards size={24} />,
    name: "Board",
  },
  {
    href: "analytics",
    icon: <ImStatsDots size={20} />,
    name: "Analytics",
  },
  {
    href: "backlog",
    icon: <BsListNested size={24} />,
    name: "Backlog",
    disabled: true,
  },
  {
    href: "server-error",
    icon: <BsCloudSlash size={24} />,
    name: "Server error",
  },
  {
    href: "not-found",
    icon: <TbError404 size={24} />,
    name: "Not found",
  },
];

const NavItem = ({
  href,
  icon,
  name,
  disabled,
  isOpen,
}: NavItemProps): JSX.Element => {
  const label = disabled ? `${name} (not implemented)` : name;

  const classes = (isActive: boolean): string =>
    cx(
      "group flex items-center rounded text-sm",
      isOpen ? "w-full gap-4 p-2" : "h-10 w-10 justify-center",
      isActive && !disabled
        ? "bg-background-neutral text-font-brand"
        : "text-font-subtlest",
      disabled
        ? "cursor-not-allowed"
        : "cursor-pointer hover:bg-background-neutral"
    );

  const content = (
    <>
      {icon}
      {isOpen ? (
        <>
          <span className={cx(disabled && "group-hover:hidden")}>{name}</span>
          {disabled && (
            <span className="hidden whitespace-nowrap rounded bg-background-neutral px-2 py-1 text-2xs uppercase text-font-subtlest group-hover:block">
              Not implemented
            </span>
          )}
        </>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </>
  );

  return (
    <Tooltip title={label} show={!isOpen} placement="right">
      {disabled ? (
        <div aria-disabled="true" className={classes(false)}>
          {content}
        </div>
      ) : (
        <NavLink to={href} className={({ isActive }) => classes(isActive)}>
          {content}
        </NavLink>
      )}
    </Tooltip>
  );
};

export interface NavItemProps {
  href: string;
  icon: JSX.Element;
  name: string;
  disabled?: boolean;
  isOpen: boolean;
}
