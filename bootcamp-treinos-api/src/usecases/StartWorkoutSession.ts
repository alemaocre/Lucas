import {
  NotFoundError,
  SessionAlreadyStartedError,
} from "../errors/index.js";
import { prisma } from "../lib/db.js";

interface InputDto {
  userId: string;
  workoutPlanId: string;
  workoutDayId: string;
}

interface OutputDto {
  id: string;
  startedAt: string;
  completedAt?: string | null;
}

export class StartWorkoutSession {
  async execute(dto: InputDto): Promise<OutputDto> {
    const session = await prisma.$transaction(async (tx) => {
      // A segunda transa??o espera pelo mesmo dia antes de consultar as sess?es.
      const [workoutDay] = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT day.id
        FROM "WorkoutDay" AS day
        JOIN "WorkoutPlan" AS plan ON plan.id = day."workoutPlanId"
        WHERE day.id = ${dto.workoutDayId}
          AND plan.id = ${dto.workoutPlanId}
          AND plan."userId" = ${dto.userId}
        FOR NO KEY UPDATE OF day
      `;

      if (!workoutDay) {
        throw new NotFoundError("Workout day not found");
      }

      const inProgressSession = await tx.workoutSession.findFirst({
        where: {
          workoutDayId: workoutDay.id,
          startedAt: { not: null },
          completedAt: null,
        },
      });

      if (inProgressSession) {
        throw new SessionAlreadyStartedError();
      }

      return tx.workoutSession.create({
        data: {
          workoutDayId: workoutDay.id,
          startedAt: new Date(),
        },
      });
    }, { isolationLevel: "ReadCommitted" });

    return {
      id: session.id,
      startedAt: (session.startedAt ?? new Date()).toISOString(),
      completedAt: session.completedAt?.toISOString() ?? null,
    };
  }
}
