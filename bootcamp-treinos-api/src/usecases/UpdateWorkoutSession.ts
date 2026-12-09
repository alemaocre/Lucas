import { NotFoundError } from "../errors/index.js";
import { prisma } from "../lib/db.js";

interface InputDto {
  userId: string;
  workoutPlanId: string;
  workoutDayId: string;
  sessionId: string;
  completedAt?: string;
}

interface OutputDto {
  id: string;
  startedAt?: string | null;
  completedAt?: string | null;
}

export class UpdateWorkoutSession {
  async execute(dto: InputDto): Promise<OutputDto> {
    const where = {
      id: dto.sessionId,
      workoutDayId: dto.workoutDayId,
      workoutDay: {
        workoutPlanId: dto.workoutPlanId,
        workoutPlan: {
          userId: dto.userId,
        },
      },
    };

    // O predicado impede que dois PATCH concorrentes gravem a conclus?o.
    const [updatedSession] = dto.completedAt
      ? await prisma.workoutSession.updateManyAndReturn({
          where: { ...where, completedAt: null },
          data: { completedAt: new Date(dto.completedAt) },
        })
      : [];
    const session =
      updatedSession ?? (await prisma.workoutSession.findFirst({ where }));

    if (!session) {
      throw new NotFoundError("Workout session not found");
    }

    return {
      id: session.id,
      startedAt: session.startedAt?.toISOString() ?? null,
      completedAt: session.completedAt?.toISOString() ?? null,
    };
  }
}
