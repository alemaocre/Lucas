import dayjs from "dayjs";

import { cn } from "@/lib/utils";

interface ConsistencyDay {
  workoutDayCompleted: boolean;
  workoutDayStarted: boolean;
}

interface HeatmapProps {
  from: string;
  to: string;
  consistencyByDay: Record<string, ConsistencyDay>;
}

const monthNames = [
  "Jan",
  "Fev",
  "Mar",
  "Abril",
  "Maio",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];

export const Heatmap = ({ from, to, consistencyByDay }: HeatmapProps) => {
  const fromDate = dayjs(from);
  const toDate = dayjs(to);
  const startOffset = (fromDate.day() + 6) % 7;
  const start = fromDate.subtract(startOffset, "day");
  const totalDays = toDate.diff(start, "day") + 1;
  const weekCount = Math.ceil(totalDays / 7);

  const weeks = Array.from({ length: weekCount }).map((_, weekIndex) =>
    Array.from({ length: 7 }).map((_, dayIndex) =>
      start.add(weekIndex * 7 + dayIndex, "day"),
    ),
  );

  const isWithinRange = (day: dayjs.Dayjs) =>
    (day.isAfter(fromDate, "day") || day.isSame(fromDate, "day")) &&
    (day.isBefore(toDate, "day") || day.isSame(toDate, "day"));

  const monthLabels: { label: string; column: number }[] = [];
  const seenMonths = new Set<number>();

  weeks.forEach((week, weekIndex) => {
    week.forEach((day) => {
      if (!isWithinRange(day)) {
        return;
      }

      const month = day.month();

      if (!seenMonths.has(month)) {
        seenMonths.add(month);
        monthLabels.push({ label: monthNames[month], column: weekIndex });
      }
    });
  });

  return (
    <div className="flex w-full flex-col">
      <div className="relative mb-3 h-5 w-full">
        {monthLabels.map(({ label, column }) => (
          <span
            key={`${label}-${column}`}
            className="absolute text-sm text-muted-foreground"
            style={{ left: `${(column / weekCount) * 100}%` }}
          >
            {label}
          </span>
        ))}
      </div>

      <div className="flex w-full gap-0.5">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="flex flex-1 flex-col gap-0.5">
            {week.map((day) => {
              const key = day.format("YYYY-MM-DD");
              const dayData = consistencyByDay[key];
              const isCompleted = dayData?.workoutDayCompleted ?? false;
              const isStarted = dayData?.workoutDayStarted ?? false;
              const inRange = isWithinRange(day);

              return (
                <div
                  key={key}
                  title={day.format("DD/MM/YYYY")}
                  className={cn(
                    "aspect-square w-full rounded-[4px] border",
                    isCompleted
                      ? "border-primary bg-primary"
                      : isStarted
                        ? "border-primary/20 bg-primary/30"
                        : "border-border bg-background",
                    !inRange && "invisible",
                  )}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
