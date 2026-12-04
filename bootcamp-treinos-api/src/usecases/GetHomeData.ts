import dayjs from "dayjs";

import { WeekDay } from "../generated/prisma/enums.js";
import { prisma } from "../lib/db.js";

interface InputDto {
  userId: string;
  date: string;
}

interface TodayWorkoutDay {
  workoutPlanId: string;
  id: string;
  name: string;
  isRest: boolean;
  weekDay: WeekDay;
  estimatedDurationInSeconds: number;
  coverImageUrl?: string | null;
  exercisesCount: number;
}

interface ConsistencyDay {
  workoutDayCompleted: boolean;
  workoutDayStarted: boolean;
}

interface OutputDto {
  activeWorkoutPlanId?: string;
  todayWorkoutDay?: TodayWorkoutDay;
  workoutStreak: number;
  consistencyByDay: Record<string, ConsistencyDay>;
}

const weekDayByDayJsIndex: Record<number, WeekDay> = {
  0: WeekDay.SUNDAY,
  1: WeekDay.MONDAY,
  2: WeekDay.TUESDAY,
  3: WeekDay.WEDNESDAY,
  4: WeekDay.THURSDAY,
  5: WeekDay.FRIDAY,
  6: WeekDay.SATURDAY,
};

const formatDate = (value: Date) => dayjs(value).format("YYYY-MM-DD");

const calculateStreak = (completedDates: Set<string>, today: string) => {
  let cursor = dayjs(today);
  if (!completedDates.has(cursor.format("YYYY-MM-DD"))) {
    cursor = cursor.subtract(1, "day");
  }
  let streak = 0;
  while (completedDates.has(cursor.format("YYYY-MM-DD"))) {
    streak += 1;
    cursor = cursor.subtract(1, "day");
  }
  return streak;
};

export class GetHomeData {
  async execute(dto: InputDto): Promise<OutputDto> {
    const activeWorkoutPlan = await prisma.workoutPlan.findFirst({
      where: {
        userId: dto.userId,
        isActive: true,
      },
      include: {
        workoutDays: {
          include: {
            _count: {
              select: { exercises: true },
            },
          },
        },
      },
    });

    const sessions = await prisma.workoutSession.findMany({
      where: {
        workoutDay: {
          workoutPlan: {
            userId: dto.userId,
          },
        },
      },
      select: {
        startedAt: true,
        completedAt: true,
      },
    });

    const startedDates = new Set<string>();
    const completedDates = new Set<string>();

    sessions.forEach((session) => {
      if (session.startedAt) startedDates.add(formatDate(session.startedAt));
      if (session.completedAt) completedDates.add(formatDate(session.completedAt));
    });

    const today = dayjs(dto.date);
    const weekDay = weekDayByDayJsIndex[today.day()];
    const mondayOffset = (today.day() + 6) % 7;
    const weekStart = today.subtract(mondayOffset, "day");

    const consistencyByDay: Record<string, ConsistencyDay> = {};
    Array.from({ length: 7 }).forEach((_, index) => {
      const day = weekStart.add(index, "day");
      const key = day.format("YYYY-MM-DD");
      consistencyByDay[key] = {
        workoutDayCompleted: completedDates.has(key),
        workoutDayStarted: startedDates.has(key),
      };
    });

    const todayWorkoutDay = activeWorkoutPlan?.workoutDays.find(
      (workoutDay) => workoutDay.weekDay === weekDay,
    );

    return {
      ...(activeWorkoutPlan
        ? { activeWorkoutPlanId: activeWorkoutPlan.id }
        : {}),
      ...(todayWorkoutDay && activeWorkoutPlan
        ? {
            todayWorkoutDay: {
              workoutPlanId: activeWorkoutPlan.id,
              id: todayWorkoutDay.id,
              name: todayWorkoutDay.name,
              isRest: todayWorkoutDay.isRest,
              weekDay: todayWorkoutDay.weekDay,
              estimatedDurationInSeconds:
                todayWorkoutDay.estimatedDurationInSeconds,
              coverImageUrl: todayWorkoutDay.coverImageUrl,
              exercisesCount: todayWorkoutDay._count.exercises,
            },
          }
        : {}),
      workoutStreak: calculateStreak(completedDates, dto.date),
      consistencyByDay,
    };
  }
}
