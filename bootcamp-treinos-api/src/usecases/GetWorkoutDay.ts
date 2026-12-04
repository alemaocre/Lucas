import { NotFoundError } from "../errors/index.js";
import { WeekDay } from "../generated/prisma/enums.js";
import { prisma } from "../lib/db.js";

interface InputDto {
  userId: string;
  workoutPlanId: string;
  workoutDayId: string;
}

interface Exercise {
  id: string;
  order: number;
  name: string;
  sets: number;
  reps: number;
  restTimeInSeconds: number;
}

interface WorkoutSession {
  id: string;
  startedAt?: string | null;
  completedAt?: string | null;
}

interface OutputDto {
  id: string;
  workoutPlanId: string;
  name: string;
  weekDay: WeekDay;
  isRest: boolean;
  estimatedDurationInSeconds: number;
  coverImageUrl?: string | null;
  exercises: Exercise[];
  sessions: WorkoutSession[];
}

export class GetWorkoutDay {
  async execute(dto: InputDto): Promise<OutputDto> {
    const workoutDay = await prisma.workoutDay.findFirst({
      where: {
        id: dto.workoutDayId,
        workoutPlanId: dto.workoutPlanId,
        workoutPlan: {
          userId: dto.userId,
        },
      },
      include: {
        exercises: {
          orderBy: { order: "asc" },
        },
        workoutSessions: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!workoutDay) {
      throw new NotFoundError("Workout day not found");
    }

    return {
      id: workoutDay.id,
      workoutPlanId: workoutDay.workoutPlanId,
      name: workoutDay.name,
      weekDay: workoutDay.weekDay,
      isRest: workoutDay.isRest,
      estimatedDurationInSeconds: workoutDay.estimatedDurationInSeconds,
      coverImageUrl: workoutDay.coverImageUrl,
      exercises: workoutDay.exercises.map((exercise) => ({
        id: exercise.id,
        order: exercise.order,
        name: exercise.name,
        sets: exercise.sets,
        reps: exercise.reps,
        restTimeInSeconds: exercise.restTimeInSeconds,
      })),
      sessions: workoutDay.workoutSessions.map((session) => ({
        id: session.id,
        startedAt: session.startedAt?.toISOString() ?? null,
        completedAt: session.completedAt?.toISOString() ?? null,
      })),
    };
  }
}
