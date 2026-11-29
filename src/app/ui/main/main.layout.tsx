import { Outlet } from "react-router";
import { User } from "@domain/user";
import { UserContextProvider } from "@app/store/user.store";
import { Header } from "./header";

export const MainLayout = ({ user }: Props) => {
  return (
    <UserContextProvider user={user}>
      <div className="flex h-full flex-col">
        <Header />
        {/* display: contents keeps the layout as it was while exposing a main landmark */}
        <main className="contents">
          <Outlet />
        </main>
      </div>
    </UserContextProvider>
  );
};

interface Props {
  user: User;
}
