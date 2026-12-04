import { BarChart3, CalendarDays, House, User } from "lucide-react";
import dayjs from "dayjs";

import { getHomeData } from "@/app/_lib/api/fetch-generated";
import { getApiHeaders } from "@/app/_lib/server-auth";

import { ChatOpenButton } from "./chat-open-button";
import { NavItem } from "./nav-item";

type NavSection = "home" | "workout" | "stats" | "profile";

interface BottomNavProps {
  active?: NavSection;
}

export const BottomNav = async ({ active }: BottomNavProps) => {
  const homeData = await getHomeData(dayjs().format("YYYY-MM-DD"), {
    headers: await getApiHeaders(),
    cache: "no-store",
  });

  const workoutPlanId =
    homeData.status === 200 ? homeData.data.activeWorkoutPlanId : undefined;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40">
      <div className="mx-auto flex max-w-md items-end justify-between rounded-t-[28px] border-t border-black/5 bg-background px-3 pb-[calc(env(safe-area-inset-bottom)+10px)] pt-3 shadow-[0_-10px_40px_rgba(15,23,42,0.08)]">
        <NavItem
          href="/"
          icon={House}
          label="Início"
          active={active === "home"}
        />
        <NavItem
          href={workoutPlanId ? `/workout-plans/${workoutPlanId}` : undefined}
          icon={CalendarDays}
          label="Treinos"
          active={active === "workout"}
        />
        <div className="flex w-16 shrink-0 justify-center">
          <ChatOpenButton />
        </div>
        <NavItem
          href="/stats"
          icon={BarChart3}
          label="Evolução"
          active={active === "stats"}
        />
        <NavItem
          href="/profile"
          icon={User}
          label="Perfil"
          active={active === "profile"}
        />
      </div>
    </nav>
  );
};
