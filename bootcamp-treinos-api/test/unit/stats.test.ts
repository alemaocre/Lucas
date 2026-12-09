import { afterEach, expect, it, vi } from "vitest";

const findMany = vi.hoisted(() => vi.fn());

vi.mock("../../src/lib/db.js", () => ({
  prisma: { workoutSession: { findMany } },
}));

import { GetStats } from "../../src/usecases/GetStats.js";

const createDate = (day: number, hour = 12) => new Date(2026, 11, day, hour);
const range = { userId: "test-user", from: "2026-12-07", to: "2026-12-07" };

afterEach(() => vi.useRealTimers());

it("retorna taxa zero e inclui o dia quando início e fim coincidem", async () => {
  findMany.mockResolvedValueOnce([{ startedAt: null, completedAt: null }]);
  const stats = await new GetStats().execute(range);
  expect(stats).toEqual({
    completedWorkoutsCount: 0,
    conclusionRate: 0,
    totalTimeInSeconds: 0,
    workoutStreak: 0,
    consistencyByDay: {
      "2026-12-07": { workoutDayStarted: false, workoutDayCompleted: false },
    },
  });
});

it("agrega sessões abertas e concluídas, preservando o tratamento de dados legados", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(createDate(7));
  findMany.mockResolvedValueOnce([
    { startedAt: createDate(7), completedAt: null },
    { startedAt: createDate(7, 11), completedAt: createDate(7) },
    { startedAt: createDate(7, 13), completedAt: createDate(7) },
    { startedAt: null, completedAt: createDate(7) },
    { startedAt: null, completedAt: createDate(6) },
  ]);
  const stats = await new GetStats().execute(range);
  expect(stats).toMatchObject({
    completedWorkoutsCount: 3,
    conclusionRate: 1,
    totalTimeInSeconds: 3600,
    workoutStreak: 2,
    consistencyByDay: {
      "2026-12-07": { workoutDayStarted: true, workoutDayCompleted: true },
    },
  });
});
