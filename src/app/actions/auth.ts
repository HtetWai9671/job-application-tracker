"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { Prisma } from "@prisma/client";
import { unstable_rethrow } from "next/navigation";

import type { ActionState } from "@/lib/action-state";
import { signIn, signOut } from "@/lib/auth";
import { db } from "@/lib/db";
import { fieldErrorsOf, signInSchema, signUpSchema } from "@/lib/validations";

export async function signUp(_state: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      message: "Check the highlighted fields.",
      fieldErrors: fieldErrorsOf(parsed.error),
    };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  try {
    await db.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash,
      },
    });
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { message: "An account with that email already exists. Try signing in." };
    }
    throw error;
  }

  return signInWithCredentials(parsed.data.email, parsed.data.password);
}

export async function signInWithPassword(_state: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      message: "Check the highlighted fields.",
      fieldErrors: fieldErrorsOf(parsed.error),
    };
  }

  return signInWithCredentials(parsed.data.email, parsed.data.password);
}

async function signInWithCredentials(email: string, password: string): Promise<ActionState> {
  try {
    await signIn("credentials", { email, password, redirectTo: "/dashboard" });
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof AuthError) {
      return { message: "Email or password is incorrect." };
    }
    throw error;
  }

  return {};
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}
