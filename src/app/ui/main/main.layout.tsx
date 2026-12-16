import { Outlet } from "react-router";
import { User } from "@domain/user";
import { Role } from "@domain/auth";
import { UserContextProvider } from "@app/store/user.store";
import { Header } from "./header";

export const MainLayout = ({ user, role }: Props) => {
  return (
    <UserContextProvider user={user} role={role}>
      <div className="flex h-full flex-col">
        <Header />
        <Outlet />
      </div>
    </UserContextProvider>
  );
};

interface Props {
  user: User;
  role: Role;
}
