import { Logo } from "@/app/_components/logo";
import { requireUser } from "@/app/_lib/server-auth";

import { OpenChatOnMount } from "./_components/open-chat-on-mount";

export const instant = false;

export default async function OnboardingPage() {
  await requireUser();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md items-center justify-center bg-background">
      <Logo className="text-3xl text-muted-foreground/30" />
      <OpenChatOnMount />
    </main>
  );
}
