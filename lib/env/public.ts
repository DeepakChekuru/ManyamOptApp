import { z } from "zod";

const placeholderPattern = /^(|your_|your-|replace_|replace-|changeme|todo|example|project-ref|supabase-url|supabase-anon-key)$/i;

function isAcceptedSupabaseUrl(value: string) {
  const url = new URL(value);
  const isHostedProjectUrl = url.protocol === "https:" && url.hostname.endsWith(".supabase.co");
  const isLocalProjectUrl = url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname);

  return isHostedProjectUrl || isLocalProjectUrl;
}

function isNotPlaceholderSupabaseUrl(value: string) {
  const url = new URL(value);
  return !/(^|[.-])(your[_-]?project[_-]?ref|project[_-]?ref)([.-]|$)/i.test(url.hostname);
}

const supabaseProjectUrlSchema = z.preprocess(
  (value) => (typeof value === "string" ? value.trim() : value),
  z
    .string()
    .min(1, "NEXT_PUBLIC_SUPABASE_URL is required")
    .refine((value) => !placeholderPattern.test(value), "NEXT_PUBLIC_SUPABASE_URL contains a placeholder value")
    .url("NEXT_PUBLIC_SUPABASE_URL must be a valid URL")
    .refine(isNotPlaceholderSupabaseUrl, "NEXT_PUBLIC_SUPABASE_URL contains a placeholder project ref")
    .refine(isAcceptedSupabaseUrl, "NEXT_PUBLIC_SUPABASE_URL must be an HTTPS Supabase project URL or a local Supabase URL")
);

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: supabaseProjectUrlSchema,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.preprocess(
    (value) => (typeof value === "string" ? value.trim() : value),
    z
      .string()
      .min(1, "NEXT_PUBLIC_SUPABASE_ANON_KEY is required")
      .refine((value) => !placeholderPattern.test(value), "NEXT_PUBLIC_SUPABASE_ANON_KEY contains a placeholder value")
      .min(20, "NEXT_PUBLIC_SUPABASE_ANON_KEY is too short")
  ),
  NEXT_PUBLIC_SITE_URL: z.preprocess(
    (value) => (typeof value === "string" && value.trim() ? value.trim() : "http://localhost:3000"),
    z.string().url("NEXT_PUBLIC_SITE_URL must be a valid URL")
  ),
  NEXT_PUBLIC_BUSINESS_ADDRESS: z.preprocess((value) => (typeof value === "string" ? value.trim() : value), z.string().optional()),
  NEXT_PUBLIC_BUSINESS_PHONE: z.preprocess((value) => (typeof value === "string" ? value.trim() : value), z.string().optional()),
  NEXT_PUBLIC_BUSINESS_EMAIL: z.preprocess((value) => (typeof value === "string" ? value.trim() : value), z.string().optional()),
  NEXT_PUBLIC_BUSINESS_WHATSAPP: z.preprocess((value) => (typeof value === "string" ? value.trim() : value), z.string().optional()),
  NEXT_PUBLIC_BUSINESS_OPENING_HOURS: z.preprocess((value) => (typeof value === "string" ? value.trim() : value), z.string().optional())
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

export class ConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigurationError";
  }
}

export function getPublicEnv(): PublicEnv {
  const parsed = publicEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_BUSINESS_ADDRESS: process.env.NEXT_PUBLIC_BUSINESS_ADDRESS,
    NEXT_PUBLIC_BUSINESS_PHONE: process.env.NEXT_PUBLIC_BUSINESS_PHONE,
    NEXT_PUBLIC_BUSINESS_EMAIL: process.env.NEXT_PUBLIC_BUSINESS_EMAIL,
    NEXT_PUBLIC_BUSINESS_WHATSAPP: process.env.NEXT_PUBLIC_BUSINESS_WHATSAPP,
    NEXT_PUBLIC_BUSINESS_OPENING_HOURS: process.env.NEXT_PUBLIC_BUSINESS_OPENING_HOURS
  });
  if (!parsed.success) {
    const message = parsed.error.issues.map((issue) => issue.message).join("; ");
    throw new ConfigurationError(message);
  }

  return parsed.data;
}
