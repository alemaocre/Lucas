"use client";

import { useQueryState } from "nuqs";

import { AiIcon } from "./ai-icon";

export const ChatOpenButton = () => {
  const [, setChatOpen] = useQueryState("chatOpen");
  const [, setInitialMessage] = useQueryState("initialMessage");

  const handleOpen = () => {
    setInitialMessage(null);
    setChatOpen("true");
  };

  return (
    <button
      type="button"
      onClick={handleOpen}
      aria-label="Abrir Coach AI"
      className="flex size-16 -translate-y-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition-transform hover:scale-105 active:scale-95"
    >
      <AiIcon className="size-8" />
    </button>
  );
};
