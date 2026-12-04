import { CheckCircle2, Flame, Hourglass, Target } from "lucide-react";
import dayjs from "dayjs";
import Image from "next/image";
import { notFound } from "next/navigation";

import { BottomNav } from "@/app/_components/bottom-nav";
import { Logo } from "@/app/_components/logo";
import { getStats } from "@/app/_lib/api/fetch-generated";
import { ensureUserWithPlan } from "@/app/_lib/server-auth";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import { Heatmap } from "./_components/heatmap";
import { StatCard } from "./_components/stat-card";

const formatTotalTime = (totalTimeInSeconds: number) => {
  const totalMinutes = Math.round(totalTimeInSeconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return hours > 0
    ? `${hours}h${String(minutes).padStart(2, "0")}m`
    : `${minutes}min`;
};

export const instant = false;

export default async function StatsPage() {
  const { requestHeaders } = await ensureUserWithPlan();

  const from = dayjs().subtract(4, "month").format("YYYY-MM-DD");
  const to = dayjs().format("YYYY-MM-DD");

  const statsData = await getStats(
    { from, to },
    { headers: requestHeaders, cache: "no-store" },
  );

  if (statsData.status !== 200) {
    notFound();
  }

  const stats = statsData.data;
  const conclusionRate = Math.round(stats.conclusionRate * 100);
  const hasStreak = stats.workoutStreak > 0;

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md bg-background pb-32">
      <header className="px-5 pt-7">
        <Logo />
      </header>

      <div className="flex flex-col gap-7 px-5 pt-6">
        <section
          className={cn(
            "relative h-[235px] overflow-hidden rounded-3xl bg-black",
            !hasStreak && "grayscale",
          )}
        >
          <Image
            src="/images/stats-gradient.jpg"
            alt=""
            fill
            priority
            sizes="(max-width: 448px) 100vw, 448px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/10" />
          <div className="relative z-10 flex h-full flex-col items-center justify-center gap-3">
            <span className="flex size-16 items-center justify-center rounded-full bg-black/25 ring-1 ring-white/20">
              <Flame
                className={cn(
                  "size-8",
                  hasStreak
                    ? "fill-orange-500 text-orange-500"
                    : "fill-white text-white",
                )}
              />
            </span>
            <span className="text-5xl font-bold leading-none text-white">
              {stats.workoutStreak} dias
            </span>
            <span className="text-lg text-white/60">Sequência Atual</span>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-bold">Consistência</h2>
          <Card className="gap-3 rounded-3xl px-4 py-5 shadow-none">
            <Heatmap
              from={from}
              to={to}
              consistencyByDay={stats.consistencyByDay}
            />
          </Card>
        </section>

        <section className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <StatCard
              icon={CheckCircle2}
              value={String(stats.completedWorkoutsCount)}
              label="Treinos Feitos"
            />
            <StatCard
              icon={Target}
              value={`${conclusionRate}%`}
              label="Taxa de conclusão"
            />
          </div>
          <StatCard
            icon={Hourglass}
            value={formatTotalTime(stats.totalTimeInSeconds)}
            label="Tempo Total"
          />
        </section>
      </div>

      <BottomNav active="stats" />
    </main>
  );
}
