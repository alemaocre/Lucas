"use client";

import { Loader2 } from "lucide-react";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";

import { startWorkoutAction } from "../_actions";

interface StartWorkoutButtonProps {
  workoutPlanId: string;
  workoutDayId: string;
}

export const StartWorkoutButton = ({
  workoutPlanId,
  workoutDayId,
}: StartWorkoutButtonProps) => {
  const [isPending, startTransition] = useTransition();

  const handleStart = () => {
    startTransition(async () => {
      await startWorkoutAction(workoutPlanId, workoutDayId);
    });
  };

  return (
    <Button
      size="lg"
      disabled={isPending}
      onClick={handleStart}
      className="h-12 shrink-0 rounded-full px-6 text-sm font-semibold"
    >
      {isPending && <Loader2 className="size-4 animate-spin" />}
      Iniciar Treino
    </Button>
  );
};
