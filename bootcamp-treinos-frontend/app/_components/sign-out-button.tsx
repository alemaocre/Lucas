"use client";

import { Loader2, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { authClient } from "@/app/_lib/auth-client";
import { Button } from "@/components/ui/button";

export const SignOutButton = () => {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const handleSignOut = async () => {
    setIsPending(true);
    await authClient.signOut();
    router.push("/auth");
    router.refresh();
  };

  return (
    <Button
      variant="ghost"
      className="mx-auto h-11 gap-2 text-sm font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
      onClick={handleSignOut}
      disabled={isPending}
    >
      Sair da conta
      {isPending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <LogOut className="size-4" />
      )}
    </Button>
  );
};
