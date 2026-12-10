import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { parseEnv } from "node:util";

import { chromium } from "../../dist/e2e-runtime/node_modules/playwright-core/index.mjs";
import { validateTestDatabaseUrl } from "../../src/lib/test-database.ts";

const apiRoot = resolve(import.meta.dirname, "../..");
const webRoot = resolve(apiRoot, "../bootcamp-treinos-frontend");
const webUrl = "http://localhost:3000";
const webEnvPath = join(webRoot, ".env");
const evidence = join(apiRoot, "docs/qualidade/evidencias/entrega");
const externalKeys = [
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "GOOGLE_GENERATIVE_AI_API_KEY",
  "OPENAI_API_KEY",
];

async function waitForFrontend(receivedSessionRequest) {
  for (let attempt = 0; attempt < 30; attempt++) {
    try {
      const response = await fetch(webUrl, {
        redirect: "manual",
        signal: AbortSignal.timeout(1500),
      });
      if (response.status === 307 && receivedSessionRequest()) return;
    } catch {
      // O servidor ainda pode estar inicializando.
    }
    await delay(500);
  }
  throw new Error("O frontend local não consultou a API E2E. Confira se pnpm dev está ativo na porta 3000.");
}

test("E2E-01 | inicia, recarrega e conclui um treino na interface", { timeout: 240_000 }, async () => {
  const localTestConfig = parseEnv(await readFile(join(apiRoot, ".env.test"), "utf8"));
  process.env.NODE_ENV = "test";
  process.env.DATABASE_URL = validateTestDatabaseUrl(localTestConfig.DATABASE_URL);
  process.env.BETTER_AUTH_SECRET = randomBytes(32).toString("hex");
  process.env.API_BASE_URL = "http://127.0.0.1:18080";
  process.env.WEB_APP_BASE_URL = webUrl;
  process.env.PORT = "18080";
  for (const name of externalKeys) delete process.env[name];

  const { prisma } = await import("../../src/lib/db.ts");
  const { cleanFixtures, createDay, createUser, verifyTestDatabase } =
    await import("../setup/fixtures.ts");
  let api;
  let browser;
  let originalWebEnv;
  let e2eWebEnv;
  try {
    await verifyTestDatabase();
    console.log("Banco confirmado: bootcamp_treinos_test.");
    const { buildApp } = await import("../../src/app.ts");
    api = await buildApp({ logger: false });
    let receivedSessionRequest = false;
    api.addHook("onRequest", async (request) => {
      if (request.url.startsWith("/api/auth/get-session")) receivedSessionRequest = true;
    });
    const apiUrl = await api.listen({ host: "127.0.0.1", port: 18080 });
    const { id, headers } = await createUser();
    const { day } = await createDay(id);
    const weekday = new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(new Date());
    await prisma.user.update({ where: { id }, data: { weightInGrams: 70000 } });
    await prisma.workoutDay.update({
      where: { id: day.id },
      data: {
        weekDay: weekday.toUpperCase(),
        name: "Treino E2E",
        exercises: { create: { name: "Agachamento", order: 1, sets: 3, reps: 12, restTimeInSeconds: 60 } },
      },
    });

    originalWebEnv = await readFile(webEnvPath);
    const text = originalWebEnv.toString("utf8");
    const apiSetting = /^NEXT_PUBLIC_API_URL=http:\/\/localhost:8080(?=\r?$)/gm;
    assert.equal([...text.matchAll(apiSetting)].length, 1, "A configuração local do frontend precisa apontar para a porta 8080.");
    e2eWebEnv = Buffer.from(text.replace(apiSetting, `NEXT_PUBLIC_API_URL=${apiUrl}`));
    await writeFile(webEnvPath, e2eWebEnv);
    await waitForFrontend(() => receivedSessionRequest);
    console.log("Frontend confirmado na API E2E da porta 18080.");

    browser = await chromium.launch({ channel: "msedge" });
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await context.route("**/*", (route) => {
      const origin = new URL(route.request().url()).origin;
      return [webUrl, apiUrl].includes(origin) ? route.continue() : route.abort();
    });
    const page = await context.newPage();
    await page.goto(webUrl);
    await page.waitForURL(`${webUrl}/auth`);
    await page.getByRole("button", { name: "Fazer login com Google" }).waitFor();

    const separator = headers.cookie.indexOf("=");
    await context.addCookies([{
      name: headers.cookie.slice(0, separator),
      value: headers.cookie.slice(separator + 1),
      url: webUrl,
      httpOnly: true,
      sameSite: "Lax",
    }]);
    await page.goto(webUrl);
    await page.getByRole("link", { name: "Bora!" }).click();
    await page.getByRole("button", { name: "Iniciar Treino" }).click();
    const complete = page.getByRole("button", { name: "Marcar como concluído" });
    await complete.waitFor();
    await page.reload();
    await complete.waitFor();
    await complete.click();
    const badge = page.getByText("Concluído", { exact: true });
    await badge.waitFor();
    await page.reload();
    await badge.waitFor();

    const sessions = await prisma.workoutSession.findMany({ where: { workoutDayId: day.id } });
    assert.equal(sessions.length, 1);
    assert.ok(sessions[0].startedAt && sessions[0].completedAt);
    assert.ok(sessions[0].completedAt >= sessions[0].startedAt);
    await mkdir(evidence, { recursive: true });
    await page.screenshot({ path: join(evidence, "EV-05_01_treino-concluido.png") });
    await page.goto(webUrl);
    await page.getByRole("link", { name: "Ver histórico" }).click();
    await page.waitForURL(`${webUrl}/stats`);
    await page.getByRole("heading", { name: "Consistência" }).waitFor();
    await page.screenshot({ path: join(evidence, "EV-05_02_historico.png") });
    console.log("Edge: login exigido sem sessão; treino iniciou, persistiu após recarga e foi concluído; uma sessão concluída no banco; histórico acessível.");
  } finally {
    try {
      await browser?.close();
    } finally {
      try {
        await api?.close();
      } finally {
        try {
          if (e2eWebEnv) {
            const current = await readFile(webEnvPath);
            if (current.equals(e2eWebEnv)) {
              await writeFile(webEnvPath, originalWebEnv);
            } else {
              assert.ok(current.equals(originalWebEnv), "O .env foi editado durante o teste. A edição foi preservada.");
            }
          }
        } finally {
          try {
            await cleanFixtures();
          } finally {
            await prisma.$disconnect();
          }
        }
      }
    }
  }
});
