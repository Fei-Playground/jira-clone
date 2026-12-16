import { createContext, useContext } from "react";
import { User } from "@domain/user";
import { Role } from "@domain/auth";

interface UserStore {
  user: User;
  role: Role;
}

const UserContext = createContext<UserStore | undefined>(undefined);

export const UserContextProvider = ({
  user,
  role,
  children,
}: {
  user: User;
  role: Role;
  children: JSX.Element;
}): JSX.Element => (
  <UserContext.Provider value={{ user, role }}>{children}</UserContext.Provider>
);

export const useUserStore = (): UserStore => {
  const userStore = useContext(UserContext);
  if (!userStore) {
    throw new Error("User context not found");
  }
  return userStore;
};
