import dayjs from "dayjs";
import { Flame } from "lucide-react";

import { cn } from "@/lib/utils";

interface ConsistencyDay {
  workoutDayCompleted: boolean;
  workoutDayStarted: boolean;
}

interface ConsistencyTrackerProps {
  consistencyByDay: Record<string, ConsistencyDay>;
  workoutStreak: number;
}

const weekDayLabels = ["S", "T", "Q", "Q", "S", "S", "D"];

export const ConsistencyTracker = ({
  consistencyByDay,
  workoutStreak,
}: ConsistencyTrackerProps) => {
  const today = dayjs();
  const mondayOffset = (today.day() + 6) % 7;
  const weekStart = today.subtract(mondayOffset, "day");

  return (
    <div className="flex items-stretch gap-3">
      <div className="flex flex-1 items-center justify-between rounded-2xl border bg-background px-4 py-4">
        {Array.from({ length: 7 }).map((_, index) => {
          const day = weekStart.add(index, "day");
          const key = day.format("YYYY-MM-DD");
          const dayData = consistencyByDay[key];
          const isCompleted = dayData?.workoutDayCompleted ?? false;
          const isStarted = dayData?.workoutDayStarted ?? false;
          const isToday = day.isSame(today, "day");

          return (
            <div
              key={key}
              className="flex flex-col items-center gap-2"
              title={day.format("DD/MM/YYYY")}
            >
              <div
                className={cn(
                  "size-7 rounded-[9px] border",
                  isCompleted
                    ? "border-primary bg-primary"
                    : isStarted
                      ? "border-primary/30 bg-primary/25"
                      : isToday
                        ? "border-primary bg-background"
                        : "border-border bg-background",
                )}
              />
              <span className="text-xs font-medium text-muted-foreground">
                {weekDayLabels[index]}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex w-20 flex-row items-center justify-center gap-1.5 rounded-2xl bg-[#FFF4EC]">
        <Flame className="size-7 fill-orange-500 text-orange-500" />
        <span className="text-2xl font-bold leading-none">{workoutStreak}</span>
      </div>
    </div>
  );
};
