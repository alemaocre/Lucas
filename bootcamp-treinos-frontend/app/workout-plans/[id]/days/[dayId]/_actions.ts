"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import {
  startWorkoutSession,
  updateWorkoutSession,
} from "@/app/_lib/api/fetch-generated";

export const startWorkoutAction = async (
  workoutPlanId: string,
  workoutDayId: string,
) => {
  await startWorkoutSession(workoutPlanId, workoutDayId, {
    headers: await headers(),
    cache: "no-store",
  });

  revalidatePath(`/workout-plans/${workoutPlanId}/days/${workoutDayId}`);
  revalidatePath("/");
};

export const completeWorkoutAction = async (
  workoutPlanId: string,
  workoutDayId: string,
  sessionId: string,
) => {
  await updateWorkoutSession(
    workoutPlanId,
    workoutDayId,
    sessionId,
    { completedAt: new Date().toISOString() },
    {
      headers: await headers(),
      cache: "no-store",
    },
  );

  revalidatePath(`/workout-plans/${workoutPlanId}/days/${workoutDayId}`);
  revalidatePath("/");
  revalidatePath("/stats");
};
