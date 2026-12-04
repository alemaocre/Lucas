import { HeartPulse, Ruler, User, Weight } from "lucide-react";

import { BottomNav } from "@/app/_components/bottom-nav";
import { Logo } from "@/app/_components/logo";
import { SignOutButton } from "@/app/_components/sign-out-button";
import { ensureUserWithPlan } from "@/app/_lib/server-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { ProfileStat } from "./_components/profile-stat";

export const instant = false;

export default async function ProfilePage() {
  const { user, trainData } = await ensureUserWithPlan();
  const initials = user.name
    .split(" ")
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const weight =
    trainData.weightInGrams != null
      ? (trainData.weightInGrams / 1000).toFixed(1)
      : "—";
  const height = trainData.heightInCm != null ? String(trainData.heightInCm) : "—";
  const bodyFat =
    trainData.bodyFatPercentage != null
      ? `${Math.round(trainData.bodyFatPercentage)}%`
      : "—";
  const age = trainData.age != null ? String(trainData.age) : "—";

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md bg-background pb-32">
      <header className="px-5 pt-7">
        <Logo />
      </header>

      <div className="flex flex-col gap-7 px-5 pt-6">
        <div className="flex items-center gap-4">
          <Avatar className="size-16">
            <AvatarImage src={user.image ?? undefined} alt={user.name} />
            <AvatarFallback className="text-lg font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold">{user.name}</h1>
            <p className="text-sm text-muted-foreground">Plano Básico</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <ProfileStat icon={Weight} value={weight} label="kg" />
          <ProfileStat icon={Ruler} value={height} label="cm" />
          <ProfileStat icon={HeartPulse} value={bodyFat} label="GC" />
          <ProfileStat icon={User} value={age} label="anos" />
        </div>

        <SignOutButton />
      </div>

      <BottomNav active="profile" />
    </main>
  );
}
