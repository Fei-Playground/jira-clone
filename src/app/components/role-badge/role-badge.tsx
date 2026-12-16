import { Role } from "@domain/auth";

export const RoleBadge = ({ role }: Props): JSX.Element => {
  return (
    <span className="rounded bg-background-neutral px-2 py-1 font-primary-light text-2xs uppercase text-font-subtle">
      {role}
    </span>
  );
};

interface Props {
  role: Role;
}
