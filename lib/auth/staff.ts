import "server-only";

import { forbidden, redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type StaffSession = {
  userId: string;
  role: "staff" | "admin";
  email?: string;
};

export async function requireStaff(): Promise<StaffSession> {
  const supabase = await createSupabaseServerClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  const user = userData.user;

  if (userError || !user) {
    redirect("/auth/login");
  }

  const trustedRole = user.app_metadata?.role;
  if (trustedRole === "staff" || trustedRole === "admin") {
    return { userId: user.id, role: trustedRole, email: user.email };
  }

  const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profileError) {
    forbidden();
  }

  if (profile?.role !== "staff" && profile?.role !== "admin") {
    forbidden();
  }

  return { userId: user.id, role: profile.role, email: user.email };
}

export async function requireAdmin(): Promise<StaffSession> {
  const staff = await requireStaff();
  if (staff.role !== "admin") {
    forbidden();
  }

  return staff;
}
