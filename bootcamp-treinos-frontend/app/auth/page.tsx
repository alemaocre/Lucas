import Image from "next/image";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { authClient } from "@/app/_lib/auth-client";

import { LoginButton } from "./_components/login-button";

export const instant = false;

export default async function AuthPage() {
  const session = await authClient.getSession({
    fetchOptions: { headers: await headers() },
  });

  if (session?.data?.user) {
    redirect("/");
  }

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-black">
      <Image
        src="/images/login-hero.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-[35%_center]"
      />
      <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-black via-black/40 to-transparent" />

      <div className="relative z-10 flex min-h-dvh flex-col">
        <div className="flex justify-center pt-12">
          <span className="text-4xl font-black tracking-tighter text-white">
            FIT.AI
          </span>
        </div>

        <section className="mt-auto rounded-t-[32px] bg-primary px-5 pb-9 pt-12 text-center text-primary-foreground">
          <h1 className="mx-auto max-w-[350px] text-[32px] font-semibold leading-[1.15]">
            O app que vai transformar a forma como você treina.
          </h1>

          <div className="mt-6 flex justify-center">
            <LoginButton />
          </div>

          <p className="mt-16 text-sm text-white/60">
            ©2026 Copyright FIT.AI, Todos os direitos reservados
          </p>
        </section>
      </div>
    </main>
  );
}
