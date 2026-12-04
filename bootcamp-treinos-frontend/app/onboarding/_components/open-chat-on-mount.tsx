"use client";

import { useQueryState } from "nuqs";
import { useEffect, useRef } from "react";

interface OpenChatOnMountProps {
  initialMessage?: string;
}

export const OpenChatOnMount = ({ initialMessage }: OpenChatOnMountProps) => {
  const [, setChatOpen] = useQueryState("chatOpen");
  const [, setInitialMessage] = useQueryState("initialMessage");
  const hasOpened = useRef(false);

  useEffect(() => {
    if (hasOpened.current) {
      return;
    }

    hasOpened.current = true;

    if (initialMessage) {
      setInitialMessage(initialMessage);
    }

    setChatOpen("true");
  }, [initialMessage, setChatOpen, setInitialMessage]);

  return null;
};
