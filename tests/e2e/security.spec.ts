import { expect, test } from "@playwright/test";

const hasBaseUrl = Boolean(process.env.E2E_BASE_URL);

test.skip(!hasBaseUrl, "Set E2E_BASE_URL to run request-level checks against a running Next server.");

test("anonymous admin request redirects to login", async ({ request }) => {
  const response = await request.get("/admin", { maxRedirects: 0 });
  expect([307, 308]).toContain(response.status());
  expect(response.headers().location).toContain("/auth/login");
});

test("homepage loads without business placeholder tokens", async ({ request }) => {
  const response = await request.get("/");
  expect(response.ok()).toBe(true);
  const body = await response.text();
  expect(body).not.toContain("ADDRESS_TO_BE_ADDED");
  expect(body).not.toContain("PHONE_TO_BE_ADDED");
  expect(body).not.toContain("OPENING_HOURS_TO_BE_ADDED");
});

test("unsupported category returns 404", async ({ request }) => {
  const response = await request.get("/shop/not-a-category");
  expect(response.status()).toBe(404);
});

test("invalid repair credentials use a generic error", async ({ request }) => {
  const response = await request.post("/api/repairs/track", {
    data: { trackingCode: "NOPE", phoneVerification: "0000" }
  });
  expect([400, 404]).toContain(response.status());
  const body = (await response.json()) as { message: string };
  expect(body.message).toBe("We could not find a repair matching those details.");
});
