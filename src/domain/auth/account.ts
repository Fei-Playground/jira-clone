import { UserId } from "@domain/user";

export enum Role {
  ADMIN = "Admin",
  MEMBER = "Member",
  VIEWER = "Viewer",
}

export interface Account {
  username: string;
  userId: UserId;
  role: Role;
}

/**
 * The demo accounts. They are the only users who can sign in, and each one
 * points at a seeded user. Their passwords are not stored here: the server
 * keeps a SHA-256 hash of each one and compares a submission against it.
 */
export const accounts: Account[] = [
  {
    userId: "b18b41e7-749e-44ed-ad0d-6cd27a78a1cf", // Woody
    username: "admin",
    role: Role.ADMIN,
  },
  {
    userId: "eacafed4-c6f3-4908-a614-d3b97d76b1fe", // Buzz Lightyear
    username: "member",
    role: Role.MEMBER,
  },
  {
    userId: "114020ad-5bc4-4ebe-a7cf-8ea78b338a73", // Jessie
    username: "viewer",
    role: Role.VIEWER,
  },
];

export const getAccountByUsername = (username: string): Account | null => {
  return accounts.find((account) => account.username === username) ?? null;
};

export const getAccountByUserId = (userId: UserId): Account | null => {
  return accounts.find((account) => account.userId === userId) ?? null;
};

export const getRole = (userId: UserId): Role | null => {
  return getAccountByUserId(userId)?.role ?? null;
};

export const canCreateProjects = (role: Role): boolean => {
  return role !== Role.VIEWER;
};

export const canManageSettings = (role: Role): boolean => {
  return role === Role.ADMIN;
};
