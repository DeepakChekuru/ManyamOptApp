# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: security.spec.ts >> invalid repair credentials use a generic error
- Location: tests/e2e/security.spec.ts:27:5

# Error details

```
Error: expect(received).toContain(expected) // indexOf

Expected value: 500
Received array: [400, 404]
```

# Test source

```ts
  1  | import { expect, test } from "@playwright/test";
  2  | 
  3  | const hasBaseUrl = Boolean(process.env.E2E_BASE_URL);
  4  | 
  5  | test.skip(!hasBaseUrl, "Set E2E_BASE_URL to run request-level checks against a running Next server.");
  6  | 
  7  | test("anonymous admin request redirects to login", async ({ request }) => {
  8  |   const response = await request.get("/admin", { maxRedirects: 0 });
  9  |   expect([307, 308]).toContain(response.status());
  10 |   expect(response.headers().location).toContain("/auth/login");
  11 | });
  12 | 
  13 | test("homepage loads without business placeholder tokens", async ({ request }) => {
  14 |   const response = await request.get("/");
  15 |   expect(response.ok()).toBe(true);
  16 |   const body = await response.text();
  17 |   expect(body).not.toContain("ADDRESS_TO_BE_ADDED");
  18 |   expect(body).not.toContain("PHONE_TO_BE_ADDED");
  19 |   expect(body).not.toContain("OPENING_HOURS_TO_BE_ADDED");
  20 | });
  21 | 
  22 | test("unsupported category returns 404", async ({ request }) => {
  23 |   const response = await request.get("/shop/not-a-category");
  24 |   expect(response.status()).toBe(404);
  25 | });
  26 | 
  27 | test("invalid repair credentials use a generic error", async ({ request }) => {
  28 |   const response = await request.post("/api/repairs/track", {
  29 |     data: { trackingCode: "NOPE", phoneVerification: "0000" }
  30 |   });
> 31 |   expect([400, 404]).toContain(response.status());
     |                      ^ Error: expect(received).toContain(expected) // indexOf
  32 |   const body = (await response.json()) as { message: string };
  33 |   expect(body.message).toBe("We could not find a repair matching those details.");
  34 | });
  35 | 
```