"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type CustomerRegisterFormProps = {
  nextPath: string;
};

export function CustomerRegisterForm({ nextPath }: CustomerRegisterFormProps) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    const formData = new FormData(event.currentTarget);
    const fullName = String(formData.get("fullName") ?? "");
    const phone = String(formData.get("phone") ?? "");
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    startTransition(async () => {
      try {
        const supabase = createSupabaseBrowserClient();
        const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              phone
            },
            emailRedirectTo: redirectTo
          }
        });

        if (signUpError) {
          setError(signUpError.message);
          return;
        }

        if (data.session) {
          router.replace(nextPath);
          router.refresh();
          return;
        }

        setMessage("Account created. Check your email to confirm your sign-in.");
      } catch {
        setError("Registration is unavailable. Check the Supabase public environment variables.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
      <label className="block text-sm font-medium">
        Full name
        <Input className="mt-1" name="fullName" autoComplete="name" required minLength={2} />
      </label>
      <label className="block text-sm font-medium">
        Phone number
        <Input className="mt-1" name="phone" inputMode="tel" autoComplete="tel" required />
      </label>
      <label className="block text-sm font-medium">
        Email
        <Input className="mt-1" name="email" type="email" autoComplete="email" required />
      </label>
      <label className="block text-sm font-medium">
        Password
        <Input className="mt-1" name="password" type="password" autoComplete="new-password" required minLength={6} />
      </label>
      {error ? <p className="text-sm text-[var(--danger)]" role="alert">{error}</p> : null}
      {message ? <p className="text-sm text-[var(--primary)]" role="status">{message}</p> : null}
      <Button type="submit" className="w-full" disabled={isPending}>{isPending ? "Creating account..." : "Create account"}</Button>
    </form>
  );
}
