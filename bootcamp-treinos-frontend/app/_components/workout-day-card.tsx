import type { ReactNode } from "react";
import { CalendarDays, Clock, Dumbbell, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { getWorkoutCover } from "@/app/_lib/workout-cover";
import { weekDayLabel } from "@/app/_lib/week-day";
import { cn } from "@/lib/utils";

interface WorkoutDayCardDay {
  id: string;
  name: string;
  isRest: boolean;
  weekDay: string;
  estimatedDurationInSeconds: number;
  exercisesCount: number;
  coverImageUrl?: string | null;
}

interface WorkoutDayCardProps {
  workoutDay: WorkoutDayCardDay;
  href?: string;
  variant?: "home" | "plan" | "day";
  children?: ReactNode;
  className?: string;
}

const heightByVariant = {
  home: "h-[200px]",
  plan: "h-[200px]",
  day: "h-[200px]",
};

const titleByVariant = {
  home: "text-2xl",
  plan: "text-2xl",
  day: "text-3xl",
};

export const WorkoutDayCard = ({
  workoutDay,
  href,
  variant = "plan",
  children,
  className,
}: WorkoutDayCardProps) => {
  const durationInMinutes = Math.round(
    workoutDay.estimatedDurationInSeconds / 60,
  );
  const coverImage = getWorkoutCover(workoutDay);

  const content = workoutDay.isRest ? (
    <article
      className={cn(
        "flex flex-col justify-between rounded-3xl bg-[#F3F4F6] p-5",
        variant === "home" ? "h-40" : "h-28",
        className,
      )}
    >
      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-foreground">
        <CalendarDays className="size-3.5" />
        {weekDayLabel[workoutDay.weekDay]}
      </span>
      <div className="flex items-center gap-2">
        <Zap className="size-6 fill-primary text-primary" />
        <span
          className={cn(
            "font-bold leading-none text-foreground",
            variant === "home" ? "text-3xl" : "text-2xl",
          )}
        >
          Descanso
        </span>
      </div>
    </article>
  ) : (
    <article
      className={cn(
        "relative w-full overflow-hidden rounded-3xl bg-black",
        heightByVariant[variant],
        className,
      )}
    >
      {coverImage && (
        <Image
          src={coverImage}
          alt={workoutDay.name}
          fill
          sizes="(max-width: 768px) 100vw, 448px"
          className="object-cover"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/5" />
      <div className="relative z-10 flex h-full flex-col justify-between p-5">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-black/35 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
          <CalendarDays className="size-3.5" />
          {weekDayLabel[workoutDay.weekDay]}
        </span>

        <div className="flex flex-col gap-2">
          <h3
            className={cn(
              "line-clamp-2 font-bold leading-tight text-white",
              titleByVariant[variant],
            )}
          >
            {workoutDay.name}
          </h3>
          <div className="flex items-end justify-between gap-3">
            <div className="flex items-center gap-3 text-sm text-white/80">
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <Clock className="size-4" />
                {durationInMinutes}min
              </span>
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <Dumbbell className="size-4" />
                {workoutDay.exercisesCount} exercícios
              </span>
            </div>
            {children}
          </div>
        </div>
      </div>
    </article>
  );

  if (!href) {
    return content;
  }

  return (
    <Link
      href={href}
      className="block"
      aria-label={`Abrir treino ${workoutDay.name}`}
    >
      {content}
    </Link>
  );
};
