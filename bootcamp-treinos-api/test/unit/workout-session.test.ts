import { beforeEach, expect, it, vi } from "vitest";

import {
  NotFoundError,
  SessionAlreadyStartedError,
} from "../../src/errors/index.js";

const mocks = vi.hoisted(() => ({
  query: vi.fn(),
  findFirst: vi.fn(),
  create: vi.fn(),
  updateManyAndReturn: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock("../../src/lib/db.js", () => ({
  prisma: {
    $transaction: mocks.transaction,
    workoutSession: {
      findFirst: mocks.findFirst,
      updateManyAndReturn: mocks.updateManyAndReturn,
    },
  },
}));

import { StartWorkoutSession } from "../../src/usecases/StartWorkoutSession.js";
import { UpdateWorkoutSession } from "../../src/usecases/UpdateWorkoutSession.js";

const input = { userId: "owner", workoutPlanId: "plan", workoutDayId: "day" };
const startedAt = new Date("2026-12-07T15:00:00Z");
const sessionId = "session";

beforeEach(() => {
  vi.resetAllMocks();
  mocks.transaction.mockImplementation((run) =>
    run({
      $queryRaw: mocks.query,
      workoutSession: { findFirst: mocks.findFirst, create: mocks.create },
    }),
  );
});

it("não procura nem cria sessão quando o dia autorizado está ausente", async () => {
  mocks.query.mockResolvedValue([]);
  await expect(new StartWorkoutSession().execute(input)).rejects.toBeInstanceOf(
    NotFoundError,
  );
  expect(mocks.findFirst).not.toHaveBeenCalled();
  expect(mocks.create).not.toHaveBeenCalled();
});

it("não grava quando já há uma sessão aberta para o dia", async () => {
  mocks.query.mockResolvedValue([{ id: input.workoutDayId }]);
  mocks.findFirst.mockResolvedValue({ id: sessionId });
  await expect(new StartWorkoutSession().execute(input)).rejects.toBeInstanceOf(
    SessionAlreadyStartedError,
  );
  expect(mocks.create).not.toHaveBeenCalled();
});

it("mapeia uma sessão iniciada para o DTO com data ISO", async () => {
  mocks.query.mockResolvedValue([{ id: input.workoutDayId }]);
  mocks.findFirst.mockResolvedValue(null);
  mocks.create.mockResolvedValue({
    id: sessionId,
    startedAt,
    completedAt: null,
  });
  const result = await new StartWorkoutSession().execute(input);
  expect(mocks.create).toHaveBeenCalledWith({
    data: { workoutDayId: input.workoutDayId, startedAt: expect.any(Date) },
  });
  expect(result).toEqual({
    id: sessionId,
    startedAt: startedAt.toISOString(),
    completedAt: null,
  });
});

it("não atualiza uma sessão ausente no escopo do usuário", async () => {
  mocks.findFirst.mockResolvedValue(null);
  await expect(
    new UpdateWorkoutSession().execute({ ...input, sessionId }),
  ).rejects.toBeInstanceOf(NotFoundError);
  expect(mocks.updateManyAndReturn).not.toHaveBeenCalled();
});

it("preserva as datas ao receber atualização sem campos", async () => {
  const session = { id: sessionId, startedAt, completedAt: null };
  mocks.findFirst.mockResolvedValue(session);

  const result = await new UpdateWorkoutSession().execute({
    ...input,
    sessionId,
  });
  expect(mocks.updateManyAndReturn).not.toHaveBeenCalled();
  expect(result).toEqual({
    id: sessionId,
    startedAt: startedAt.toISOString(),
    completedAt: null,
  });
});
