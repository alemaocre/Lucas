import { afterEach, beforeEach, expect, it, vi } from "vitest";

const env = vi.hoisted(() => ({
  API_BASE_URL: "http://localhost:8080",
  WEB_APP_BASE_URL: "http://localhost:3000",
  GOOGLE_CLIENT_ID: undefined as string | undefined,
  GOOGLE_CLIENT_SECRET: undefined as string | undefined,
}));

vi.mock("../../src/lib/env.js", () => ({ env }));
vi.mock("../../src/lib/db.js", () => ({ prisma: {} }));

beforeEach(() => {
  vi.stubEnv("BETTER_AUTH_SECRET", "fit-ai-local-vitest-fixture-secret-2026");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

it.each([
  { id: undefined, secret: undefined },
  { id: "fixture-id", secret: undefined },
  { id: undefined, secret: "fixture-secret" },
])(
  "desabilita o provedor Google com configuração incompleta (%#)",
  async ({ id, secret }) => {
    env.GOOGLE_CLIENT_ID = id;
    env.GOOGLE_CLIENT_SECRET = secret;
    const { auth } = await import("../../src/lib/auth.js");
    expect(auth.options.socialProviders?.google).toBeUndefined();
  },
);

it("configura Google com ambas as credenciais sintéticas, sem iniciar OAuth", async () => {
  env.GOOGLE_CLIENT_ID = "fixture-id";
  env.GOOGLE_CLIENT_SECRET = "fixture-secret";
  const { auth } = await import("../../src/lib/auth.js");
  expect(auth.options.socialProviders?.google).toEqual({
    clientId: "fixture-id",
    clientSecret: "fixture-secret",
    prompt: "select_account",
  });
  expect(auth.options.trustedOrigins).toEqual([env.WEB_APP_BASE_URL]);
});
