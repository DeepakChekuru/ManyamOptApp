import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CustomerRegisterForm } from "@/components/auth/customer-register-form";
import { Card, CardContent } from "@/components/ui/card";
import { getCurrentCustomer } from "@/lib/auth/customer";
import { normalizeAuthRedirectPath } from "@/lib/auth/redirect";

type PageProps = {
  searchParams: Promise<{ next?: string | string[] }>;
};

export const metadata: Metadata = {
  title: "Create Customer Account",
  description: "Create a customer account for faster checkout and order tracking."
};

export const dynamic = "force-dynamic";

export default async function CustomerRegisterPage({ searchParams }: PageProps) {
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
          <h1 className="text-2xl font-semibold">Create customer account</h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">Use your account to save orders, checkout faster and see status updates.</p>
          <CustomerRegisterForm nextPath={nextPath} />
          <p className="mt-5 text-sm text-[var(--muted-foreground)]">
            Already have an account? <Link href={`/account/login?next=${encodeURIComponent(nextPath)}`} className="font-medium text-[var(--primary)]">Sign in</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
