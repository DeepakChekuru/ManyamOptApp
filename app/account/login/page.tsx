import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CustomerLoginForm } from "@/components/auth/customer-login-form";
import { Card, CardContent } from "@/components/ui/card";
import { getCurrentCustomer } from "@/lib/auth/customer";
import { normalizeAuthRedirectPath } from "@/lib/auth/redirect";

type PageProps = {
  searchParams: Promise<{ next?: string | string[] }>;
};

export const metadata: Metadata = {
  title: "Customer Sign In",
  description: "Sign in to view your order history and checkout faster."
};

export const dynamic = "force-dynamic";

export default async function CustomerLoginPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const requestedNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const nextPath = normalizeAuthRedirectPath(requestedNext, "/account");
  const customer = await getCurrentCustomer();

  if (customer) {
    redirect(nextPath);
  }

  return (
    <div className="page-container flex min-h-[70vh] items-center justify-center py-10">
      <Card className="w-full max-w-md">
        <CardContent>
          <h1 className="text-2xl font-semibold">Customer sign in</h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">Save checkout details and track order status from your account.</p>
          <CustomerLoginForm nextPath={nextPath} />
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
            <Link href={`/account/register?next=${encodeURIComponent(nextPath)}`} className="font-medium text-[var(--primary)]">Create customer account</Link>
            <Link href="/auth/login" className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]">Staff login</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
