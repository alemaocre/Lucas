import { readFileSync } from "node:fs";

import { parse } from "dotenv";

import { validateTestDatabaseUrl } from "../../src/lib/test-database.js";

const config = parse(readFileSync(new URL("../../.env.test", import.meta.url)));
process.env.NODE_ENV = "test";
process.env.DATABASE_URL = validateTestDatabaseUrl(config.DATABASE_URL);
process.env.BETTER_AUTH_SECRET = "fit-ai-local-vitest-fixture-secret-2026";
process.env.API_BASE_URL = "http://localhost:8080";
process.env.WEB_APP_BASE_URL = "http://localhost:3000";
delete process.env.GOOGLE_CLIENT_ID;
delete process.env.GOOGLE_CLIENT_SECRET;
delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
delete process.env.OPENAI_API_KEY;
