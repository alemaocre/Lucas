import dayjs from "dayjs";

import { prisma } from "../lib/db.js";

interface InputDto {
  userId: string;
  from: string;
  to: string;
}

interface ConsistencyDay {
  workoutDayCompleted: boolean;
  workoutDayStarted: boolean;
}

interface OutputDto {
  workoutStreak: number;
  consistencyByDay: Record<string, ConsistencyDay>;
  completedWorkoutsCount: number;
  conclusionRate: number;
  totalTimeInSeconds: number;
}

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

export class GetStats {
  async execute(dto: InputDto): Promise<OutputDto> {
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

    const completedDates = new Set<string>();
    sessions.forEach((session) => {
      if (session.completedAt) {
        completedDates.add(formatDate(session.completedAt));
      }
    });

    const from = dayjs(dto.from);
    const to = dayjs(dto.to);
    const isWithinRange = (value: Date) => {
      const date = dayjs(value);
      return (
        (date.isAfter(from, "day") || date.isSame(from, "day")) &&
        (date.isBefore(to, "day") || date.isSame(to, "day"))
      );
    };

    const sessionsInRange = sessions.filter((session) => {
      const reference = session.completedAt ?? session.startedAt;
      return reference ? isWithinRange(reference) : false;
    });

    const startedDates = new Set<string>();
    const completedDatesInRange = new Set<string>();
    sessionsInRange.forEach((session) => {
      if (session.startedAt) startedDates.add(formatDate(session.startedAt));
      if (session.completedAt) {
        completedDatesInRange.add(formatDate(session.completedAt));
      }
    });

    const consistencyByDay: Record<string, ConsistencyDay> = {};
    let cursor = from;
    while (cursor.isBefore(to, "day") || cursor.isSame(to, "day")) {
      const key = cursor.format("YYYY-MM-DD");
      consistencyByDay[key] = {
        workoutDayCompleted: completedDatesInRange.has(key),
        workoutDayStarted: startedDates.has(key),
      };
      cursor = cursor.add(1, "day");
    }

    const completedSessions = sessionsInRange.filter(
      (session) => session.completedAt,
    );
    const startedSessions = sessionsInRange.filter(
      (session) => session.startedAt,
    );

    const completedWorkoutsCount = completedSessions.length;
    const conclusionRate =
      startedSessions.length === 0
        ? 0
        : Math.min(completedWorkoutsCount / startedSessions.length, 1);

    const totalTimeInSeconds = completedSessions.reduce((total, session) => {
      if (!session.startedAt || !session.completedAt) return total;
      const duration =
        (session.completedAt.getTime() - session.startedAt.getTime()) / 1000;
      return total + Math.max(duration, 0);
    }, 0);

    return {
      workoutStreak: calculateStreak(
        completedDates,
        dayjs().format("YYYY-MM-DD"),
      ),
      consistencyByDay,
      completedWorkoutsCount,
      conclusionRate,
      totalTimeInSeconds: Math.round(totalTimeInSeconds),
    };
  }
}
