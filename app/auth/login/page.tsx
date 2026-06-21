import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Staff Login",
  description: "Staff and admin authentication."
};

export default function LoginPage() {
  return (
    <div className="page-container py-16">
      <Card className="mx-auto max-w-md">
        <CardContent>
          <h1 className="text-2xl font-semibold">Staff login</h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Sign in with a staff or admin account. Invalid credentials return a generic error.
          </p>
          <LoginForm />
        </CardContent>
      </Card>
    </div>
  );
}
