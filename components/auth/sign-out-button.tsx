"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function signOut() {
    startTransition(async () => {
      try {
        const supabase = createSupabaseBrowserClient();
        await supabase.auth.signOut();
      } catch {
        // The sign-out route remains safe if the browser session has already expired.
      }
      router.replace("/auth/login");
      router.refresh();
    });
  }

  return <Button variant="ghost" size="sm" onClick={signOut} disabled={isPending}>{isPending ? "Signing out..." : "Sign out"}</Button>;
}
