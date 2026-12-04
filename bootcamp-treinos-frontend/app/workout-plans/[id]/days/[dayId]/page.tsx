import dayjs from "dayjs";
import { notFound } from "next/navigation";

import { BottomNav } from "@/app/_components/bottom-nav";
import { WorkoutDayCard } from "@/app/_components/workout-day-card";
import { getWorkoutDay } from "@/app/_lib/api/fetch-generated";
import { ensureUserWithPlan } from "@/app/_lib/server-auth";
import { weekDayLabel } from "@/app/_lib/week-day";

import { BackButton } from "./_components/back-button";
import { CompleteWorkoutButton } from "./_components/complete-workout-button";
import { ExerciseCard } from "./_components/exercise-card";
import { StartWorkoutButton } from "./_components/start-workout-button";

interface WorkoutDayPageProps {
  params: Promise<{ id: string; dayId: string }>;
}

const weekDayByDayJsIndex = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

export const instant = false;

export default async function WorkoutDayPage({ params }: WorkoutDayPageProps) {
  const { id: workoutPlanId, dayId } = await params;
  const { requestHeaders } = await ensureUserWithPlan();

  const workoutDayData = await getWorkoutDay(workoutPlanId, dayId, {
    headers: requestHeaders,
    cache: "no-store",
  });

  if (workoutDayData.status !== 200) {
    notFound();
  }

  const workoutDay = workoutDayData.data;
  const isToday = weekDayByDayJsIndex[dayjs().day()] === workoutDay.weekDay;
  const pageTitle = isToday
    ? "Treino de Hoje"
    : weekDayLabel[workoutDay.weekDay];

  const inProgressSession = workoutDay.sessions.find(
    (session) => session.startedAt && !session.completedAt,
  );
  const completedSession = workoutDay.sessions.find(
    (session) => session.completedAt,
  );

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md bg-background pb-28">
      <header className="flex items-center justify-between px-5 pb-4 pt-4">
        <BackButton />
        <h1 className="text-lg font-semibold">{pageTitle}</h1>
        <div className="size-9" />
      </header>

      <div className="px-5">
        <WorkoutDayCard
          workoutDay={{
            ...workoutDay,
            name: workoutDay.name.replace(/^Treino [A-Z] - /i, ""),
            exercisesCount: workoutDay.exercises.length,
          }}
          variant="day"
        >
          {!workoutDay.isRest &&
            !inProgressSession &&
            !completedSession && (
              <StartWorkoutButton
                workoutPlanId={workoutPlanId}
                workoutDayId={dayId}
              />
            )}
          {completedSession && (
            <span className="shrink-0 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm">
              Concluído
            </span>
          )}
        </WorkoutDayCard>
      </div>

      <section className="flex flex-col gap-5 px-5 pt-5">
        {workoutDay.isRest ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Hoje é dia de descanso. Aproveite para recuperar!
          </p>
        ) : (
          workoutDay.exercises.map((exercise) => (
            <ExerciseCard
              key={exercise.id}
              name={exercise.name}
              sets={exercise.sets}
              reps={exercise.reps}
              restTimeInSeconds={exercise.restTimeInSeconds}
            />
          ))
        )}
        {!workoutDay.isRest && workoutDay.exercises.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Este dia não possui exercícios cadastrados.
          </p>
        )}
      </section>

      {inProgressSession && (
        <div className="fixed inset-x-0 bottom-[92px] z-30 mx-auto w-full max-w-md px-5">
          <CompleteWorkoutButton
            workoutPlanId={workoutPlanId}
            workoutDayId={dayId}
            sessionId={inProgressSession.id}
          />
        </div>
      )}

      <BottomNav active="workout" />
    </main>
  );
}
