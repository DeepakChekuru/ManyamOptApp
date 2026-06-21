import "server-only";

import { z } from "zod";
import { ConfigurationError, getPublicEnv } from "@/lib/env/public";

const placeholderPattern = /^(|your_|your-|replace_|replace-|changeme|todo|example|service-role-key|supabase-service-role-key)$/i;

const serviceRoleKeySchema = z.preprocess(
  (value) => (typeof value === "string" ? value.trim() : value),
  z
    .string()
    .min(20, "SUPABASE_SERVICE_ROLE_KEY is required")
    .refine((value) => !placeholderPattern.test(value), "SUPABASE_SERVICE_ROLE_KEY contains a placeholder value")
);

export type ServerEnv = ReturnType<typeof getServerEnv>;

export function getServerEnv() {
  const publicEnv = getPublicEnv();
  return {
    ...publicEnv,
    SUPABASE_SERVICE_ROLE_KEY: getRequiredServiceRoleKey()
  };
}

export function getRequiredServiceRoleKey(): string {
  const parsed = serviceRoleKeySchema.safeParse(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!parsed.success) {
    throw new ConfigurationError(parsed.error.issues.map((issue) => issue.message).join("; "));
  }

  return parsed.data;
}
