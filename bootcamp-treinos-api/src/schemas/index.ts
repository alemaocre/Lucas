import { z } from "zod/v4";

import { WeekDay } from "../generated/prisma/enums.js";

export const ErrorSchema = z.object({
  error: z.string(),
  code: z.string(),
});

export const WorkoutExerciseSchema = z.object({
  order: z.number().int(),
  name: z.string(),
  sets: z.number().int(),
  reps: z.number().int(),
  restTimeInSeconds: z.number().int(),
});

export const WorkoutPlanSchema = z.object({
  id: z.string(),
  name: z.string(),
  workoutDays: z.array(
    z.object({
      name: z.string(),
      weekDay: z.enum(WeekDay),
      isRest: z.boolean(),
      estimatedDurationInSeconds: z.number(),
      exercises: z.array(WorkoutExerciseSchema),
    }),
  ),
});

export const WorkoutDaySummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  weekDay: z.enum(WeekDay),
  isRest: z.boolean(),
  estimatedDurationInSeconds: z.number().int(),
  coverImageUrl: z.string().nullable().optional(),
  exercisesCount: z.number().int(),
});

export const GetWorkoutPlanSchema = z.object({
  id: z.string(),
  name: z.string(),
  workoutDays: z.array(WorkoutDaySummarySchema),
});

export const WorkoutPlanListItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  isActive: z.boolean(),
  workoutDays: z.array(WorkoutDaySummarySchema),
});

export const ListWorkoutPlansSchema = z.array(WorkoutPlanListItemSchema);

export const WorkoutSessionSchema = z.object({
  id: z.string(),
  startedAt: z.iso.datetime().nullable().optional(),
  completedAt: z.iso.datetime().nullable().optional(),
});

export const GetWorkoutDaySchema = z.object({
  id: z.string(),
  workoutPlanId: z.string(),
  name: z.string(),
  weekDay: z.enum(WeekDay),
  isRest: z.boolean(),
  estimatedDurationInSeconds: z.number().int(),
  coverImageUrl: z.string().nullable().optional(),
  exercises: z.array(
    z.object({
      id: z.string(),
      order: z.number().int(),
      name: z.string(),
      sets: z.number().int(),
      reps: z.number().int(),
      restTimeInSeconds: z.number().int(),
    }),
  ),
  sessions: z.array(WorkoutSessionSchema),
});

export const HomeWorkoutDaySchema = z.object({
  workoutPlanId: z.string(),
  id: z.string(),
  name: z.string(),
  isRest: z.boolean(),
  weekDay: z.enum(WeekDay),
  estimatedDurationInSeconds: z.number().int(),
  coverImageUrl: z.string().nullable().optional(),
  exercisesCount: z.number().int(),
});

export const ConsistencyByDaySchema = z.record(
  z.string(),
  z.object({
    workoutDayCompleted: z.boolean(),
    workoutDayStarted: z.boolean(),
  }),
);

export const HomeDataSchema = z.object({
  activeWorkoutPlanId: z.string().optional(),
  todayWorkoutDay: HomeWorkoutDaySchema.optional(),
  workoutStreak: z.number().int(),
  consistencyByDay: ConsistencyByDaySchema,
});

export const StatsSchema = z.object({
  workoutStreak: z.number().int(),
  consistencyByDay: ConsistencyByDaySchema,
  completedWorkoutsCount: z.number().int(),
  conclusionRate: z.number(),
  totalTimeInSeconds: z.number().int(),
});

export const UserTrainDataSchema = z.object({
  weightInGrams: z.number().int().nullable().optional(),
  heightInCm: z.number().int().nullable().optional(),
  age: z.number().int().nullable().optional(),
  bodyFatPercentage: z.number().nullable().optional(),
});

export const UpsertUserTrainDataSchema = z.object({
  weightInGrams: z.number().int().optional(),
  heightInCm: z.number().int().optional(),
  age: z.number().int().optional(),
  bodyFatPercentage: z.number().optional(),
});

export const HomeParamsSchema = z.object({
  date: z.iso.date(),
});

export const StatsQuerySchema = z
  .object({
    from: z.iso.date(),
    to: z.iso.date(),
  })
  .refine(({ from, to }) => from <= to, {
    path: ["to"],
    message: "The end date must be on or after the start date",
  });

export const WorkoutPlanParamsSchema = z.object({
  workoutPlanId: z.string(),
});

export const WorkoutDayParamsSchema = z.object({
  workoutPlanId: z.string(),
  workoutDayId: z.string(),
});

export const WorkoutSessionParamsSchema = z.object({
  workoutPlanId: z.string(),
  workoutDayId: z.string(),
  sessionId: z.string(),
});

export const UpdateWorkoutSessionSchema = z.object({
  completedAt: z.iso.datetime().optional(),
});

export const AiBodySchema = z.object({
  messages: z.array(z.record(z.string(), z.unknown())),
  initialMessage: z.string().optional(),
});
