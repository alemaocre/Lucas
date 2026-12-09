import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { buildApp } from "../../src/app.js";
import { NotFoundError } from "../../src/errors/index.js";
import { prisma } from "../../src/lib/db.js";
import { GetUserTrainData } from "../../src/usecases/GetUserTrainData.js";
import { UpsertUserTrainData } from "../../src/usecases/UpsertUserTrainData.js";
import {
  cleanFixtures,
  createDay,
  createUser,
  verifyTestDatabase,
} from "../setup/fixtures.js";

let app: Awaited<ReturnType<typeof buildApp>>;

beforeAll(async () => {
  await verifyTestDatabase();
  app = await buildApp({ logger: false });
});

afterAll(async () => {
  try {
    await app?.close();
    await cleanFixtures();
  } finally {
    await prisma.$disconnect();
  }
});

describe("Autenticação", () => {
  it("rejeita ausência de cookie", async () => {
    const response = await app.inject("/home/2026-12-07");
    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("aceita uma sessão persistida e assinada pelo segredo de teste", async () => {
    const { headers } = await createUser();
    const response = await app.inject({ url: "/home/2026-12-07", headers });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ workoutStreak: 0 });
  });

  it("rejeita uma sessão vencida", async () => {
    const { headers } = await createUser(true);
    expect(
      (await app.inject({ url: "/home/2026-12-07", headers })).statusCode,
    ).toBe(401);
  });

  it("encaminha a consulta de sessão pela rota do Better Auth", async () => {
    const { id, headers } = await createUser();
    const response = await app.inject({
      url: "/api/auth/get-session",
      headers,
    });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ user: { id } });
  });
});

describe("Home e estatísticas", () => {
  it("rejeita uma data inválida", async () => {
    expect((await app.inject("/home/2026-02-30")).statusCode).toBe(400);
  });

  it("isola os dados de outro usuário na home", async () => {
    const owner = await createUser();
    const other = await createUser();
    const { day } = await createDay(owner.id);
    const foreign = await createDay(other.id);
    await prisma.workoutSession.create({
      data: {
        workoutDayId: foreign.day.id,
        startedAt: new Date("2026-12-07T15:00:00Z"),
        completedAt: new Date("2026-12-07T15:10:00Z"),
      },
    });
    const response = await app.inject({
      url: "/home/2026-12-07",
      headers: owner.headers,
    });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      todayWorkoutDay: { id: day.id },
      workoutStreak: 0,
      consistencyByDay: {
        "2026-12-07": { workoutDayCompleted: false, workoutDayStarted: false },
      },
    });
  });

  it("inclui os extremos e exclui os dias imediatamente fora do intervalo", async () => {
    const owner = await createUser();
    const { day } = await createDay(owner.id);
    await prisma.workoutSession.createMany({
      data: [6, 7, 8, 9].map((date) => ({
        workoutDayId: day.id,
        startedAt: new Date(`2026-12-0${date}T15:00:00Z`),
        completedAt: new Date(`2026-12-0${date}T15:10:00Z`),
      })),
    });
    const response = await app.inject({
      url: "/stats?from=2026-12-07&to=2026-12-08",
      headers: owner.headers,
    });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      completedWorkoutsCount: 2,
      totalTimeInSeconds: 1200,
      conclusionRate: 1,
    });
    expect(Object.keys(response.json().consistencyByDay)).toEqual([
      "2026-12-07",
      "2026-12-08",
    ]);
  });
});

describe("Sessões de treino", () => {
  it("persiste a abertura, recusa duplicata e permite concluir", async () => {
    const { id, headers } = await createUser();
    const { path } = await createDay(id);
    const started = await app.inject({ method: "POST", url: path, headers });
    expect(started.statusCode).toBe(201);
    const sessionId = started.json().id;
    expect(
      await prisma.workoutSession.findUnique({ where: { id: sessionId } }),
    ).toMatchObject({ startedAt: expect.any(Date), completedAt: null });
    const duplicate = await app.inject({ method: "POST", url: path, headers });
    expect(duplicate.statusCode).toBe(409);
    const url = `${path}/${sessionId}`;
    const invalid = await app.inject({
      method: "PATCH",
      url,
      headers,
      payload: { completedAt: "x" },
    });
    expect(invalid.statusCode).toBe(400);
    const completedAt = new Date().toISOString();
    const completed = await app.inject({
      method: "PATCH",
      url,
      headers,
      payload: { completedAt },
    });
    expect(completed.statusCode).toBe(200);
    expect(completed.json()).toMatchObject({ id: sessionId, completedAt });
    expect(
      await prisma.workoutSession.findUnique({ where: { id: sessionId } }),
    ).toMatchObject({ completedAt: new Date(completedAt) });
    const restarted = await app.inject({ method: "POST", url: path, headers });
    expect(restarted.statusCode).toBe(201);
    expect(restarted.json().id).not.toBe(sessionId);
  });

  it("não permite iniciar treino de outro usuário", async () => {
    const owner = await createUser();
    const visitor = await createUser();
    const { path } = await createDay(owner.id);
    const response = await app.inject({
      method: "POST",
      url: path,
      headers: visitor.headers,
    });
    expect(response.statusCode).toBe(404);
  });
});

describe("Regressões investigadas", () => {
  it("rejeita intervalo de datas invertido", async () => {
    const { headers } = await createUser();
    const response = await app.inject({
      url: "/stats?from=2026-12-08&to=2026-12-07",
      headers,
    });
    expect(response.statusCode).toBe(400);
  });

  it("serializa dois in?cios enquanto o dia do treino est? bloqueado", async () => {
    const { id, headers } = await createUser();
    const { day, path } = await createDay(id);
    const start = () => app.inject({ method: "POST", url: path, headers });
    const requests: Array<ReturnType<typeof start>> = [];
    try {
      await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT id FROM "WorkoutDay" WHERE id = ${day.id} FOR UPDATE`;
        requests.push(start(), start());
        const deadline = Date.now() + 1500;
        let waiting = 0;
        while (Date.now() < deadline && waiting < requests.length) {
          const [result] = await prisma.$queryRaw<Array<{ waiting: number }>>`
            SELECT count(*)::int AS waiting
            FROM pg_stat_activity
            WHERE datname = current_database()
              AND wait_event_type = 'Lock'
              AND pid <> pg_backend_pid()
              AND (
                query LIKE '%FOR NO KEY UPDATE OF day%'
                OR (query LIKE '%INSERT INTO%' AND query LIKE '%WorkoutSession%')
              )
          `;
          waiting = result.waiting;
          if (waiting < requests.length) {
            await new Promise((resolve) => setTimeout(resolve, 10));
          }
        }
        expect(waiting).toBe(2);
      });
    } finally {
      await Promise.allSettled(requests);
    }
    const responses = await Promise.all(requests);
    expect(responses.map((response) => response.statusCode).sort()).toEqual([
      201, 409,
    ]);
    expect(
      await prisma.workoutSession.count({
        where: { workoutDayId: day.id, completedAt: null },
      }),
    ).toBe(1);
  });
});
describe("Rotas usadas pelos fluxos de treino", () => {
  it("cria um plano, substitui o ativo e retorna o dia com exercícios ordenados", async () => {
    const { id, headers } = await createUser();
    const { day } = await createDay(id);
    const exercise = {
      name: "Agachamento",
      sets: 3,
      reps: 10,
      restTimeInSeconds: 60,
    };
    const created = await app.inject({
      method: "POST",
      url: "/workout-plans",
      headers,
      payload: {
        name: "Novo plano",
        workoutDays: [
          {
            name: "Segunda",
            weekDay: "MONDAY",
            isRest: false,
            estimatedDurationInSeconds: 600,
            exercises: [
              { ...exercise, order: 2 },
              { ...exercise, order: 1 },
            ],
          },
        ],
      },
    });
    expect(created.statusCode).toBe(201);
    const planId = created.json().id;
    const list = await app.inject({ url: "/workout-plans", headers });
    expect(list.json()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: planId, isActive: true }),
        expect.objectContaining({ id: day.workoutPlanId, isActive: false }),
      ]),
    );
    const detail = await app.inject({
      url: `/workout-plans/${planId}`,
      headers,
    });
    expect(detail.statusCode).toBe(200);
    const [listedDay] = detail.json().workoutDays;
    expect(listedDay.exercisesCount).toBe(2);
    const dayUrl = `/workout-plans/${planId}/days/${listedDay.id}`;
    const started = await app.inject({
      method: "POST",
      url: `${dayUrl}/sessions`,
      headers,
    });
    const dayDetail = await app.inject({ url: dayUrl, headers });
    expect(dayDetail.statusCode).toBe(200);
    expect(
      dayDetail.json().exercises.map((item: { order: number }) => item.order),
    ).toEqual([1, 2]);
    expect(dayDetail.json().sessions).toEqual([
      expect.objectContaining({ id: started.json().id, completedAt: null }),
    ]);
    const visitor = await createUser();
    expect(
      (await app.inject({ url: dayUrl, headers: visitor.headers })).statusCode,
    ).toBe(404);
    expect(
      (
        await app.inject({
          url: `/workout-plans/${planId}`,
          headers: visitor.headers,
        })
      ).statusCode,
    ).toBe(404);
  });

  it("atualiza o perfil parcialmente e preserva os campos anteriores", async () => {
    const { headers } = await createUser();
    const read = () => app.inject({ url: "/me", headers });
    expect((await read()).statusCode).toBe(404);
    const write = (payload: object) =>
      app.inject({ method: "PUT", url: "/me", headers, payload });
    expect((await write({ weightInGrams: 70000, age: 25 })).statusCode).toBe(
      200,
    );
    expect(
      (await write({ heightInCm: 175, bodyFatPercentage: 18.5 })).statusCode,
    ).toBe(200);
    expect((await read()).json()).toEqual({
      weightInGrams: 70000,
      heightInCm: 175,
      age: 25,
      bodyFatPercentage: 18.5,
    });
  });

  it.each([
    { method: "GET", url: "/me" },
    { method: "PUT", url: "/me", payload: {} },
    { method: "GET", url: "/stats?from=2026-12-07&to=2026-12-07" },
    { method: "GET", url: "/workout-plans" },
    {
      method: "POST",
      url: "/workout-plans",
      payload: { name: "Plano", workoutDays: [] },
    },
    { method: "GET", url: "/workout-plans/p" },
    { method: "GET", url: "/workout-plans/p/days/d" },
    { method: "POST", url: "/workout-plans/p/days/d/sessions" },
    { method: "PATCH", url: "/workout-plans/p/days/d/sessions/s", payload: {} },
  ] as const)("protege $method $url", async (request) => {
    expect((await app.inject(request)).statusCode).toBe(401);
  });

  it("publica o OpenAPI da aplicação", async () => {
    const response = await app.inject("/swagger.json");
    expect(response.statusCode).toBe(200);
    expect(Object.entries(response.json().paths)).toEqual(
      expect.arrayContaining([
        [
          expect.stringMatching(/^\/stats\/?$/),
          expect.objectContaining({
            get: expect.objectContaining({ operationId: "getStats" }),
          }),
        ],
      ]),
    );
  });
});

describe("Primeira conclusão da sessão", () => {
  it("retorna a sessão existente sem gravar a segunda data", async () => {
    const { id, headers } = await createUser();
    const { path } = await createDay(id);
    const started = await app.inject({ method: "POST", url: path, headers });
    expect(started.statusCode).toBe(201);
    const { id: sessionId, startedAt } = started.json();
    const url = `${path}/${sessionId}`;
    const submit = (completedAt: string) =>
      app.inject({ method: "PATCH", url, headers, payload: { completedAt } });
    const original = new Date(Date.parse(startedAt) + 60_000).toISOString();
    const later = new Date(Date.parse(startedAt) + 120_000).toISOString();

    const first = await submit(original);
    const repeated = await submit(later);
    expect(first.statusCode).toBe(200);
    expect(repeated.statusCode).toBe(200);
    expect(repeated.json()).toEqual({
      id: sessionId,
      startedAt,
      completedAt: original,
    });
    expect(
      await prisma.workoutSession.findUnique({ where: { id: sessionId } }),
    ).toMatchObject({ completedAt: new Date(original) });
  });

  it("retorna a mesma data persistida em dois PATCH concorrentes", async () => {
    const { id, headers } = await createUser();
    const { path } = await createDay(id);
    const started = await app.inject({ method: "POST", url: path, headers });
    expect(started.statusCode).toBe(201);
    const { id: sessionId, startedAt } = started.json();
    const dates = [60_000, 120_000].map((add) =>
      new Date(Date.parse(startedAt) + add).toISOString(),
    );
    const responses = await Promise.all(
      dates.map((completedAt) =>
        app.inject({
          method: "PATCH",
          url: `${path}/${sessionId}`,
          headers,
          payload: { completedAt },
        }),
      ),
    );
    expect(responses.map((response) => response.statusCode)).toEqual([
      200, 200,
    ]);
    const actual = responses[0].json().completedAt;
    expect(dates).toContain(actual);
    expect(responses[1].json()).toEqual(responses[0].json());
    expect(
      await prisma.workoutSession.findUnique({ where: { id: sessionId } }),
    ).toMatchObject({ completedAt: new Date(actual) });
  });

  it("mantém 404 ao concluir sessão de outro usuário", async () => {
    const owner = await createUser();
    const visitor = await createUser();
    const { path } = await createDay(owner.id);
    const started = await app.inject({
      method: "POST",
      url: path,
      headers: owner.headers,
    });
    expect(started.statusCode).toBe(201);
    const { id: sessionId, startedAt } = started.json();
    const response = await app.inject({
      method: "PATCH",
      url: `${path}/${sessionId}`,
      headers: visitor.headers,
      payload: {
        completedAt: new Date(Date.parse(startedAt) + 60_000).toISOString(),
      },
    });
    expect(response.statusCode).toBe(404);
    expect(
      await prisma.workoutSession.findUnique({ where: { id: sessionId } }),
    ).toMatchObject({ completedAt: null });
  });
});

it("preserva a rota raiz e permite criar o primeiro plano ativo", async () => {
  const root = await app.inject("/");
  expect(root.statusCode).toBe(200);
  expect(root.json()).toEqual({ message: "Hello World" });

  const { id, headers } = await createUser();
  const response = await app.inject({
    method: "POST",
    url: "/workout-plans",
    headers,
    payload: { name: "Primeiro plano", workoutDays: [] },
  });
  expect(response.statusCode).toBe(201);
  expect(
    await prisma.workoutPlan.findUnique({ where: { id: response.json().id } }),
  ).toMatchObject({ userId: id, name: "Primeiro plano", isActive: true });
});

it("encerra a sessão pelo Better Auth e recusa o cookie antigo", async () => {
  const { headers } = await createUser();
  const signedOut = await app.inject({
    method: "POST",
    url: "/api/auth/sign-out",
    headers: { ...headers, origin: "http://localhost:3000" },
    payload: {},
  });
  expect(signedOut.statusCode).toBe(200);
  expect(signedOut.headers["set-cookie"]).toBeDefined();
  expect(
    (await app.inject({ url: "/home/2026-12-07", headers })).statusCode,
  ).toBe(401);
});

it("mantém o contrato de erros do perfil em caso de indisponibilidade ou usuário ausente", async () => {
  const { headers } = await createUser();
  const read = vi
    .spyOn(GetUserTrainData.prototype, "execute")
    .mockRejectedValueOnce(new Error("indisponibilidade simulada"));
  const update = vi
    .spyOn(UpsertUserTrainData.prototype, "execute")
    .mockRejectedValueOnce(new NotFoundError("User not found"))
    .mockRejectedValueOnce(new Error("indisponibilidade simulada"));

  try {
    const get = await app.inject({ url: "/me", headers });
    expect(get.statusCode).toBe(500);
    expect(get.json()).toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
    const put = () =>
      app.inject({ method: "PUT", url: "/me", headers, payload: {} });
    const missing = await put();
    expect(missing.statusCode).toBe(404);
    expect(missing.json()).toMatchObject({ code: "NOT_FOUND_ERROR" });
    const unavailable = await put();
    expect(unavailable.statusCode).toBe(500);
    expect(unavailable.json()).toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
  } finally {
    read.mockRestore();
    update.mockRestore();
  }
});
