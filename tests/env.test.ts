import { describe, expect, it } from "vitest";
import { ConfigurationError, getPublicEnv } from "@/lib/env/public";

const managedKeys = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_BUSINESS_ADDRESS",
  "NEXT_PUBLIC_BUSINESS_PHONE",
  "NEXT_PUBLIC_BUSINESS_EMAIL",
  "NEXT_PUBLIC_BUSINESS_WHATSAPP",
  "NEXT_PUBLIC_BUSINESS_OPENING_HOURS"
] as const;

function withEnv<T>(env: Partial<Record<(typeof managedKeys)[number], string>>, action: () => T): T {
  const previous = new Map<(typeof managedKeys)[number], string | undefined>();
  for (const key of managedKeys) {
    previous.set(key, process.env[key]);
    if (env[key] === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = env[key];
    }
  }

  try {
    return action();
  } finally {
    for (const key of managedKeys) {
      const value = previous.get(key);
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  }
}

describe("public environment parsing", () => {
  it("accepts Supabase project credentials", () => {
    const env = withEnv(
      {
        NEXT_PUBLIC_SUPABASE_URL: " https://manyam-test.supabase.co ",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key-with-enough-length",
        NEXT_PUBLIC_SITE_URL: "http://localhost:3000"
      },
      () => getPublicEnv()
    );

    expect(env.NEXT_PUBLIC_SUPABASE_URL).toBe("https://manyam-test.supabase.co");
  });

  it("accepts local Supabase credentials", () => {
    const env = withEnv(
      {
        NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key-with-enough-length",
        NEXT_PUBLIC_SITE_URL: "http://localhost:3000"
      },
      () => getPublicEnv()
    );

    expect(env.NEXT_PUBLIC_SUPABASE_URL).toBe("http://127.0.0.1:54321");
  });

  it("rejects dashboard URLs and placeholder credentials", () => {
    expect(() =>
      withEnv(
        {
          NEXT_PUBLIC_SUPABASE_URL: "https://supabase.com/dashboard/project/project-ref",
          NEXT_PUBLIC_SUPABASE_ANON_KEY: "supabase-anon-key",
          NEXT_PUBLIC_SITE_URL: "http://localhost:3000"
        },
        () => getPublicEnv()
      )
    ).toThrow(ConfigurationError);
  });

  it("rejects placeholder Supabase project refs", () => {
    expect(() =>
      withEnv(
        {
          NEXT_PUBLIC_SUPABASE_URL: "https://your_project_ref.supabase.co",
          NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key-with-enough-length",
          NEXT_PUBLIC_SITE_URL: "http://localhost:3000"
        },
        () => getPublicEnv()
      )
    ).toThrow(ConfigurationError);
  });
});
