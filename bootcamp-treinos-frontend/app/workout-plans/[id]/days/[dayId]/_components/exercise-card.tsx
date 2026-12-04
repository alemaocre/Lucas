"use client";

import { HelpCircle, Zap } from "lucide-react";
import { useQueryState } from "nuqs";

import { Card } from "@/components/ui/card";

interface ExerciseCardProps {
  name: string;
  sets: number;
  reps: number;
  restTimeInSeconds: number;
}

export const ExerciseCard = ({
  name,
  sets,
  reps,
  restTimeInSeconds,
}: ExerciseCardProps) => {
  const [, setChatOpen] = useQueryState("chatOpen");
  const [, setInitialMessage] = useQueryState("initialMessage");

  const handleAsk = () => {
    setInitialMessage(`Como executar o exercício ${name} corretamente?`);
    setChatOpen("true");
  };

  return (
    <Card className="gap-2 rounded-2xl px-4 py-3 shadow-none">
      <div className="flex items-start justify-between gap-3">
        <span className="text-lg font-semibold leading-snug">{name}</span>
        <button
          type="button"
          onClick={handleAsk}
          aria-label={`Como executar ${name}`}
          className="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
        >
          <HelpCircle className="size-6" strokeWidth={1.8} />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-[#F2F3F7] px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {sets} séries
        </span>
        <span className="rounded-full bg-[#F2F3F7] px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {reps} reps
        </span>
        <span className="flex items-center gap-1 rounded-full bg-[#F2F3F7] px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <Zap className="size-3.5" />
          {restTimeInSeconds}s
        </span>
      </div>
    </Card>
  );
};
