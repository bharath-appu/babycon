"use server";

import { AuthError } from "next-auth";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/db";
import { loginSchema, registerSchema } from "@/lib/validations/auth";

export type CustomerAuthState = {
  error?: string;
  email?: string;
  name?: string;
};

export async function customerLoginAction(
  _previous: CustomerAuthState,
  formData: FormData
): Promise<CustomerAuthState> {
  const email = String(formData.get("email") ?? "");

  const parsed = loginSchema.safeParse({
    email,
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return {
      email,
      error: parsed.error.issues[0]?.message ?? "Check your email and password.",
    };
  }

  try {
    await signIn("customer", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/account",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        email,
        error: "That email and password do not match an account. Try again or create one.",
      };
    }
    throw error;
  }

  return { email };
}

export async function customerRegisterAction(
  _previous: CustomerAuthState,
  formData: FormData
): Promise<CustomerAuthState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  const parsed = registerSchema.safeParse({ name, email, password });

  if (!parsed.success) {
    return {
      name,
      email,
      error: parsed.error.issues[0]?.message ?? "Check your details and try again.",
    };
  }

  if (password !== confirmPassword) {
    return { name, email, error: "Passwords do not match." };
  }

  const existing = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true },
  });

  if (existing) {
    return {
      name,
      email,
      error: "An account with this email already exists. Sign in instead.",
    };
  }

  try {
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash,
        role: "CUSTOMER",
        emailVerified: new Date(),
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return {
        name,
        email,
        error: "An account with this email already exists. Sign in instead.",
      };
    }
    throw error;
  }

  try {
    await signIn("customer", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/account",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        name,
        email,
        error: "Your account was created, but sign-in failed. Please sign in manually.",
      };
    }
    throw error;
  }

  return { email };
}

export async function customerSignOutAction() {
  await signOut({ redirectTo: "/" });
}
