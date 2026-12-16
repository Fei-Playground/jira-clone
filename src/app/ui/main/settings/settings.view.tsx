import { Role } from "@domain/auth";
import { RoleBadge } from "@app/components/role-badge";

const roleSummaries: Array<{ role: Role; summary: string }> = [
  {
    role: Role.ADMIN,
    summary: "Can see this page and create projects.",
  },
  {
    role: Role.MEMBER,
    summary: "Can create projects.",
  },
  {
    role: Role.VIEWER,
    summary: "Can browse projects, but cannot create them.",
  },
];

export const SettingsView = (): JSX.Element => {
  return (
    <div className="p-6">
      <h1 className="font-primary-black text-2xl">SETTINGS</h1>
      <p className="mt-3 max-w-[600px] font-primary-light text-sm text-font-subtle">
        Only the Admin account sees this link. The roles below are fixed in this
        demo, so there is nothing here to change yet.
      </p>
      <h2 className="mt-8 font-primary-black text-lg">Roles</h2>
      <ul className="mt-3 max-w-[600px] space-y-2">
        {roleSummaries.map(({ role, summary }) => (
          <li
            key={role}
            className="flex items-center gap-3 rounded bg-elevation-surface-raised p-3 shadow-xs"
          >
            <RoleBadge role={role} />
            <span className="font-primary-light text-sm text-font-subtle">
              {summary}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
