import { beforeEach, expect, it, vi } from "vitest";

const prisma = vi.hoisted(() => ({
  workoutPlan: { findFirst: vi.fn() },
  workoutSession: { findMany: vi.fn() },
}));

vi.mock("../../src/lib/db.js", () => ({ prisma }));

import { GetHomeData } from "../../src/usecases/GetHomeData.js";

const date = "2026-12-07";
const userId = "test-user";

beforeEach(() => {
  vi.resetAllMocks();
  prisma.workoutPlan.findFirst.mockResolvedValue(null);
  prisma.workoutSession.findMany.mockResolvedValue([]);
});

it("retorna uma semana vazia de segunda a domingo sem histórico", async () => {
  const result = await new GetHomeData().execute({ date, userId });
  expect(result.workoutStreak).toBe(0);
  expect(result.activeWorkoutPlanId).toBeUndefined();
  expect(result.todayWorkoutDay).toBeUndefined();
  expect(Object.keys(result.consistencyByDay)).toEqual(
    ["07", "08", "09", "10", "11", "12", "13"].map((day) => `2026-12-${day}`),
  );
  expect(Object.values(result.consistencyByDay)).toEqual(
    Array.from({ length: 7 }, () => ({ workoutDayCompleted: false, workoutDayStarted: false })),
  );
});

it.each([
  { days: [7, 6, 5], expected: 3 },
  { days: [6, 5], expected: 2 },
  { days: [7, 5], expected: 1 },
  { days: [5], expected: 0 },
])("calcula sequência $expected para conclusões em $days", async ({ days, expected }) => {
  prisma.workoutSession.findMany.mockResolvedValue(days.map((day) => ({
    startedAt: new Date(2026, 11, day, 12),
    completedAt: new Date(2026, 11, day, 13),
  })));
  const result = await new GetHomeData().execute({ date, userId });
  expect(result.workoutStreak).toBe(expected);
});

it("distingue sessão iniciada sem conclusão e plano sem treino do dia", async () => {
  prisma.workoutPlan.findFirst.mockResolvedValue({ id: "plan", workoutDays: [
    { weekDay: "TUESDAY" },
  ] });
  prisma.workoutSession.findMany.mockResolvedValue([
    { startedAt: new Date(2026, 11, 7, 12), completedAt: null },
    { startedAt: null, completedAt: null },
  ]);
  const result = await new GetHomeData().execute({ date, userId });
  expect(result.activeWorkoutPlanId).toBe("plan");
  expect(result.todayWorkoutDay).toBeUndefined();
  expect(result.consistencyByDay[date]).toEqual({
    workoutDayStarted: true, workoutDayCompleted: false,
  });
});
