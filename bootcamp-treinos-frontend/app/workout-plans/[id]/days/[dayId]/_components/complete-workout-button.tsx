"use client";

import { Loader2 } from "lucide-react";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";

import { completeWorkoutAction } from "../_actions";

interface CompleteWorkoutButtonProps {
  workoutPlanId: string;
  workoutDayId: string;
  sessionId: string;
}

export const CompleteWorkoutButton = ({
  workoutPlanId,
  workoutDayId,
  sessionId,
}: CompleteWorkoutButtonProps) => {
  const [isPending, startTransition] = useTransition();

  const handleComplete = () => {
    startTransition(async () => {
      await completeWorkoutAction(workoutPlanId, workoutDayId, sessionId);
    });
  };

  return (
    <Button
      variant="outline"
      size="lg"
      disabled={isPending}
      onClick={handleComplete}
      className="h-12 w-full rounded-full border-border bg-background text-sm font-semibold shadow-none"
    >
      {isPending && <Loader2 className="size-4 animate-spin" />}
      Marcar como concluído
    </Button>
  );
};
