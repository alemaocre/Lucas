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
    const session = await prisma.workoutSession.findFirst({
      where: {
        id: dto.sessionId,
        workoutDayId: dto.workoutDayId,
        workoutDay: {
          workoutPlanId: dto.workoutPlanId,
          workoutPlan: {
            userId: dto.userId,
          },
        },
      },
    });

    if (!session) {
      throw new NotFoundError("Workout session not found");
    }

    const updatedSession = await prisma.workoutSession.update({
      where: { id: session.id },
      data: {
        ...(dto.completedAt
          ? { completedAt: new Date(dto.completedAt) }
          : {}),
      },
    });

    return {
      id: updatedSession.id,
      startedAt: updatedSession.startedAt?.toISOString() ?? null,
      completedAt: updatedSession.completedAt?.toISOString() ?? null,
    };
  }
}
