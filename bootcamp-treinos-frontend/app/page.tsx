import Image from "next/image";
import Link from "next/link";

import { BottomNav } from "@/app/_components/bottom-nav";
import { ConsistencyTracker } from "@/app/_components/consistency-tracker";
import { Logo } from "@/app/_components/logo";
import { WorkoutDayCard } from "@/app/_components/workout-day-card";
import { ensureUserWithPlan } from "@/app/_lib/server-auth";
import { Button } from "@/components/ui/button";

export const instant = false;

export default async function HomePage() {
  const { user, homeData } = await ensureUserWithPlan();
  const firstName = user.name.split(" ")[0];
  const todayWorkoutDay = homeData.todayWorkoutDay;
  const boraHref = todayWorkoutDay
    ? `/workout-plans/${todayWorkoutDay.workoutPlanId}/days/${todayWorkoutDay.id}`
    : homeData.activeWorkoutPlanId
      ? `/workout-plans/${homeData.activeWorkoutPlanId}`
      : "/onboarding";

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md bg-background">
      <header className="relative h-[360px] w-full overflow-hidden rounded-b-[32px]">
        <Image
          src="/images/hero-home.jpg"
          alt=""
          fill
          priority
          sizes="(max-width: 448px) 100vw, 448px"
          className="object-cover object-[center_22%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30" />
        <div className="relative z-10 flex h-full flex-col justify-between px-5 pb-6 pt-7">
          <Logo tone="light" />
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="truncate text-3xl font-bold text-white">
                Olá, {firstName}
              </h1>
              <p className="mt-1 text-base text-white/70">
                Bora treinar hoje?
              </p>
            </div>
            <Button
              asChild
              className="h-11 shrink-0 rounded-full px-5 text-sm font-semibold"
            >
              <Link href={boraHref}>Bora!</Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-7 px-5 pb-32 pt-6">
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Consistência</h2>
            <Link
              href="/stats"
              className="text-sm font-medium text-primary hover:underline"
            >
              Ver histórico
            </Link>
          </div>
          <ConsistencyTracker
            consistencyByDay={homeData.consistencyByDay}
            workoutStreak={homeData.workoutStreak}
          />
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Treino de Hoje</h2>
            {homeData.activeWorkoutPlanId && (
              <Link
                href={`/workout-plans/${homeData.activeWorkoutPlanId}`}
                className="text-sm font-medium text-primary hover:underline"
              >
                Ver treinos
              </Link>
            )}
          </div>
          {todayWorkoutDay ? (
            <WorkoutDayCard
              workoutDay={todayWorkoutDay}
              variant="home"
              href={`/workout-plans/${todayWorkoutDay.workoutPlanId}/days/${todayWorkoutDay.id}`}
            />
          ) : (
            <div className="flex h-40 items-center justify-center rounded-3xl bg-[#F3F4F6] px-6 text-center text-sm text-muted-foreground">
              Nenhum treino programado para hoje.
            </div>
          )}
        </section>
      </div>

      <BottomNav active="home" />
    </main>
  );
}
