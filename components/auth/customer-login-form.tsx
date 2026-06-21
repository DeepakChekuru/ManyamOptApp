"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type CustomerLoginFormProps = {
  nextPath: string;
};

export function CustomerLoginForm({ nextPath }: CustomerLoginFormProps) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    startTransition(async () => {
      try {
        const supabase = createSupabaseBrowserClient();
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) {
          setError("Invalid email or password.");
          return;
        }
        router.replace(nextPath);
        router.refresh();
      } catch {
        setError("Sign-in is unavailable. Check the Supabase public environment variables.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
      <label className="block text-sm font-medium">
        Email
        <Input className="mt-1" name="email" type="email" autoComplete="email" required />
      </label>
      <label className="block text-sm font-medium">
        Password
        <Input className="mt-1" name="password" type="password" autoComplete="current-password" required />
      </label>
      {error ? <p className="text-sm text-[var(--danger)]" role="alert">{error}</p> : null}
      <Button type="submit" className="w-full" disabled={isPending}>{isPending ? "Signing in..." : "Sign in"}</Button>
    </form>
  );
}
