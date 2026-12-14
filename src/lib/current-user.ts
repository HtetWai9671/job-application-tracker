import "server-only";

import { cache } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
};

export const getOptionalUser = cache(async (): Promise<CurrentUser | null> => {
  await connection();
  const session = await auth();
  if (!session?.user?.id) return null;

  return {
    id: session.user.id,
    name: session.user.name?.trim() || "there",
    email: session.user.email ?? "",
  };
});

export const getCurrentUser = cache(async (): Promise<CurrentUser> => {
  const user = await getOptionalUser();
  if (!user) redirect("/sign-in");
  return user;
});
