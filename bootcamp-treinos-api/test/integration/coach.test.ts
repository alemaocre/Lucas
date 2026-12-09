import { beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  streamText: vi.fn(),
  google: vi.fn(() => "google-mock"),
  openai: vi.fn(() => "openai-mock"),
  upsert: vi.fn(),
  getData: vi.fn(),
  list: vi.fn(),
  create: vi.fn(),
  env: { GOOGLE_GENERATIVE_AI_API_KEY: undefined as string | undefined },
}));

vi.mock("../../src/lib/db.js", () => ({ prisma: {} }));
vi.mock("../../src/lib/auth.js", () => ({ auth: { api: { getSession: mocks.getSession } } }));
vi.mock("../../src/lib/env.js", () => ({ env: mocks.env }));
vi.mock("@ai-sdk/google", () => ({ google: mocks.google }));
vi.mock("@ai-sdk/openai", () => ({ openai: mocks.openai }));
vi.mock("ai", async (importOriginal) => ({
  ...await importOriginal<typeof import("ai")>(),
  streamText: mocks.streamText,
}));
vi.mock("../../src/usecases/UpsertUserTrainData.js", () => ({
  UpsertUserTrainData: class { execute = mocks.upsert; },
}));
vi.mock("../../src/usecases/GetUserTrainData.js", () => ({
  GetUserTrainData: class { execute = mocks.getData; },
}));
vi.mock("../../src/usecases/ListWorkoutPlans.js", () => ({
  ListWorkoutPlans: class { execute = mocks.list; },
}));
vi.mock("../../src/usecases/CreateWorkoutPlan.js", () => ({
  CreateWorkoutPlan: class { execute = mocks.create; },
}));

import { afterAll, beforeAll } from "vitest";

import { buildApp } from "../../src/app.js";

let app: Awaited<ReturnType<typeof buildApp>>;
const userId = "coach-user";
const callCoach = (payload: object) => app.inject({ method: "POST", url: "/ai", payload });

beforeAll(async () => { app = await buildApp({ logger: false }); });
afterAll(async () => { await app?.close(); });
beforeEach(() => {
  vi.clearAllMocks();
  mocks.env.GOOGLE_GENERATIVE_AI_API_KEY = undefined;
  mocks.getSession.mockResolvedValue({ user: { id: userId } });
  mocks.streamText.mockReturnValue({
    toUIMessageStreamResponse: () => new Response("data: [DONE]\n\n", {
      headers: { "content-type": "text/event-stream" },
    }),
  });
});

it("rejeita acesso sem sessão antes de acionar a IA", async () => {
  mocks.getSession.mockResolvedValue(null);
  expect((await callCoach({ messages: [] })).statusCode).toBe(401);
  expect(mocks.streamText).not.toHaveBeenCalled();
});

it("rejeita corpo inválido antes de acionar a IA", async () => {
  expect((await callCoach({ messages: "invalid" })).statusCode).toBe(400);
  expect(mocks.streamText).not.toHaveBeenCalled();
});

it("envia mensagem inicial ao mock OpenAI e encaminha o stream", async () => {
  const response = await callCoach({ messages: [], initialMessage: "Quero treinar" });
  expect(response.statusCode).toBe(200);
  expect(response.headers["content-type"]).toContain("text/event-stream");
  expect(response.body).toBe("data: [DONE]\n\n");
  expect(mocks.openai).toHaveBeenCalledWith("gpt-4o-mini");
  expect(mocks.google).not.toHaveBeenCalled();
  expect(mocks.streamText).toHaveBeenCalledWith(expect.objectContaining({
    model: "openai-mock",
    messages: [{ role: "user", content: [{ type: "text", text: "Quero treinar" }] }],
  }));
});

it("envia o histórico existente ao mock Google", async () => {
  mocks.env.GOOGLE_GENERATIVE_AI_API_KEY = "mock-marker";
  const response = await callCoach({
    initialMessage: "Texto ignorado",
    messages: [{ id: "m1", role: "user", parts: [{ type: "text", text: "Meu histórico" }] }],
  });
  expect(response.statusCode).toBe(200);
  expect(mocks.google).toHaveBeenCalledWith("gemini-3.5-flash-lite");
  expect(mocks.openai).not.toHaveBeenCalled();
  expect(mocks.streamText).toHaveBeenCalledWith(expect.objectContaining({
    model: "google-mock",
    messages: [{ role: "user", content: [{ type: "text", text: "Meu histórico" }] }],
  }));
});

it("encaminha resposta do SDK sem corpo", async () => {
  mocks.streamText.mockReturnValueOnce({
    toUIMessageStreamResponse: () => new Response(null, { status: 204 }),
  });
  const response = await callCoach({ messages: [] });
  expect(response.statusCode).toBe(204);
  expect(response.body).toBe("");
});

it("retorna erro interno quando o SDK falha", async () => {
  mocks.streamText.mockImplementationOnce(() => { throw new Error("falha simulada"); });
  const response = await callCoach({ messages: [] });
  expect(response.statusCode).toBe(500);
  expect(response.json()).toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
});

it("executa ferramentas com o usuário autenticado e trata ausência de dados", async () => {
  mocks.getData.mockRejectedValueOnce(new Error("dados ausentes"));
  await callCoach({ messages: [] });
  const [{ tools }] = mocks.streamText.mock.calls[0];
  await expect(tools.getUserTrainData.execute()).resolves.toMatchObject({ message: expect.any(String) });
  await tools.getUserTrainData.execute();
  await tools.updateUserTrainData.execute({ weightInGrams: 70000 });
  await tools.getWorkoutPlans.execute();
  await tools.createWorkoutPlan.execute({ name: "Plano", workoutDays: [] });
  expect(mocks.getData).toHaveBeenCalledWith({ userId });
  expect(mocks.upsert).toHaveBeenCalledWith({ userId, weightInGrams: 70000 });
  expect(mocks.list).toHaveBeenCalledWith({ userId });
  expect(mocks.create).toHaveBeenCalledWith({ userId, name: "Plano", workoutDays: [] });
});
