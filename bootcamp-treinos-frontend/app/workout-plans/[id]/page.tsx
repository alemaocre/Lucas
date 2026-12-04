import { Dumbbell } from "lucide-react";
import Image from "next/image";
import { notFound } from "next/navigation";

import { BottomNav } from "@/app/_components/bottom-nav";
import { Logo } from "@/app/_components/logo";
import { WorkoutDayCard } from "@/app/_components/workout-day-card";
import { getWorkoutPlan } from "@/app/_lib/api/fetch-generated";
import { ensureUserWithPlan } from "@/app/_lib/server-auth";
import { weekDayOrder } from "@/app/_lib/week-day";

interface WorkoutPlanPageProps {
  params: Promise<{ id: string }>;
}

export const instant = false;

export default async function WorkoutPlanPage({
  params,
}: WorkoutPlanPageProps) {
  const { id } = await params;
  const { requestHeaders } = await ensureUserWithPlan();

  const workoutPlanData = await getWorkoutPlan(id, {
    headers: requestHeaders,
    cache: "no-store",
  });

  if (workoutPlanData.status !== 200) {
    notFound();
  }

  const workoutPlan = workoutPlanData.data;
  const sortedDays = [...workoutPlan.workoutDays].sort(
    (first, second) =>
      weekDayOrder.indexOf(first.weekDay) - weekDayOrder.indexOf(second.weekDay),
  );

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md bg-background">
      <header className="relative h-[296px] w-full overflow-hidden rounded-b-[32px]">
        <Image
          src="/images/plan-header.jpg"
          alt=""
          fill
          priority
          sizes="(max-width: 448px) 100vw, 448px"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/40" />
        <div className="relative z-10 flex h-full flex-col justify-between px-5 pb-6 pt-7">
          <Logo tone="light" />
          <div className="flex flex-col gap-3">
            <span className="inline-flex w-fit max-w-[90%] items-center gap-2 truncate rounded-full bg-primary px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-primary-foreground">
              <Dumbbell className="size-3.5 shrink-0" />
              <span className="truncate">{workoutPlan.name}</span>
            </span>
            <h1 className="text-3xl font-bold text-white">Plano de Treino</h1>
          </div>
        </div>
      </header>

      <section className="flex flex-col gap-3 px-5 pb-32 pt-5">
        {sortedDays.map((workoutDay) => (
          <WorkoutDayCard
            key={workoutDay.id}
            workoutDay={workoutDay}
            variant="plan"
            href={`/workout-plans/${workoutPlan.id}/days/${workoutDay.id}`}
          />
        ))}
      </section>

      <BottomNav active="workout" />
    </main>
  );
}
