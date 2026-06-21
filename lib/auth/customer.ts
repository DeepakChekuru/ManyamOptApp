import "server-only";

import { redirect } from "next/navigation";
import { normalizeAuthRedirectPath } from "@/lib/auth/redirect";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type CustomerSession = {
  userId: string;
  email?: string;
  fullName?: string;
  phone?: string;
};

export async function getCurrentCustomer(): Promise<CustomerSession | null> {
  const supabase = await createSupabaseServerClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  const user = userData.user;

  if (userError || !user) {
    return null;
  }

  const { data: profile } = await supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle();

  return {
    userId: user.id,
    email: user.email ?? undefined,
    fullName: profile?.full_name || user.user_metadata?.full_name || undefined,
    phone: profile?.phone || user.user_metadata?.phone || undefined
  };
}

export async function requireCustomer(nextPath = "/account"): Promise<CustomerSession> {
  const customer = await getCurrentCustomer();
  if (!customer) {
    const safeNextPath = normalizeAuthRedirectPath(nextPath);
    redirect(`/account/login?next=${encodeURIComponent(safeNextPath)}`);
  }

  return customer;
}
