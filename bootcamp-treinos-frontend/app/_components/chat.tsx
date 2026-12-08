"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { ArrowUp, Loader2, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useQueryState } from "nuqs";
import { useEffect, useMemo, useRef } from "react";
import { useForm } from "react-hook-form";
import { Streamdown } from "streamdown";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import { AiIcon } from "./ai-icon";

const chatInputSchema = z.object({
  message: z.string().min(1, "Digite uma mensagem"),
});

const suggestions = [
  "Alterar plano de treino",
  "Mudar objetivo",
  "Atualizar medidas",
];

const onboardingWelcome = [
  "Bem-vindo ao FIT.AI! 🎉",
  "O app que vai transformar a forma como você treina. Aqui você monta seu plano de treino personalizado, acompanha sua evolução com estatísticas detalhadas e conta com uma IA disponível 24h para te guiar em cada exercício.",
  "Tudo pensado para você alcançar seus objetivos de forma inteligente e consistente.",
  "Vamos configurar seu perfil?",
];

const getMessageText = (message: UIMessage) =>
  message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("");

export const Chat = () => {
  const pathname = usePathname();
  const router = useRouter();
  const isOnboarding = pathname === "/onboarding";
  const [chatOpen, setChatOpen] = useQueryState("chatOpen");
  const [initialMessage, setInitialMessage] = useQueryState("initialMessage");

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: `${process.env.NEXT_PUBLIC_API_URL}/ai`,
        credentials: "include",
        body: initialMessage ? { initialMessage } : {},
      }),
    [initialMessage],
  );

  const { messages, sendMessage, status, error } = useChat({ transport });

  const form = useForm<z.infer<typeof chatInputSchema>>({
    resolver: zodResolver(chatInputSchema),
    defaultValues: { message: "" },
  });

  const lastSentInitialMessage = useRef<string | null>(null);
  const hasCreatedPlan = messages.some((message) =>
    message.parts.some(
      (part) =>
        part.type === "tool-createWorkoutPlan" &&
        part.state === "output-available",
    ),
  );

  useEffect(() => {
    if (!isOnboarding || !hasCreatedPlan) {
      return;
    }

    if (status === "submitted" || status === "streaming") {
      return;
    }

    window.location.replace("/");
  }, [hasCreatedPlan, isOnboarding, status]);

  useEffect(() => {
    if (chatOpen !== "true" || !initialMessage) {
      return;
    }

    if (lastSentInitialMessage.current === initialMessage) {
      return;
    }

    if (status === "submitted" || status === "streaming") {
      return;
    }

    lastSentInitialMessage.current = initialMessage;
    sendMessage({ text: initialMessage });
  }, [chatOpen, initialMessage, sendMessage, status]);

  const handleClose = () => {
    setInitialMessage(null);
    setChatOpen(null);

    if (isOnboarding) {
      router.push("/");
    }
  };

  const handleSubmit = form.handleSubmit(({ message }) => {
    sendMessage({ text: message });
    form.reset();
  });

  if (chatOpen !== "true") {
    return null;
  }

  const isLoading = status === "submitted" || status === "streaming";

  return (
    <>
      {!isOnboarding && (
        <button
          type="button"
          aria-label="Fechar chat"
          onClick={handleClose}
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[2px]"
        />
      )}

      <div
        className={cn(
          "fixed z-50 mx-auto flex w-full flex-col bg-background",
          isOnboarding
            ? "inset-0 h-dvh max-w-md"
            : "inset-x-4 bottom-4 h-[82dvh] max-w-md overflow-hidden rounded-[32px] shadow-2xl",
        )}
      >
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-full bg-[#EEF3FF] text-primary">
              <AiIcon className="size-6" />
            </span>
            <div className="flex flex-col gap-1">
              <span className="text-lg font-bold leading-none">Coach AI</span>
              <span className="flex items-center gap-1.5 text-sm text-primary">
                <span className="size-2 rounded-full bg-green-500" />
                Online
              </span>
            </div>
          </div>
          {!isOnboarding && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              aria-label="Fechar chat"
            >
              <X className="size-6 text-muted-foreground" />
            </Button>
          )}
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-5">
          {messages.length === 0 && isOnboarding && (
            <>
              {onboardingWelcome.map((text) => (
                <div
                  key={text}
                  className="mr-auto max-w-[88%] rounded-2xl bg-[#F2F3F7] px-4 py-3 text-[15px] leading-relaxed text-foreground"
                >
                  {text}
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  sendMessage({
                    text: "Quero começar a melhorar minha saúde",
                  })
                }
                className="ml-auto block rounded-2xl bg-primary px-5 py-3 text-[15px] font-medium text-primary-foreground"
              >
                Começar!
              </button>
            </>
          )}

          {messages.length === 0 && !isOnboarding && (
            <div className="mr-auto max-w-[88%] rounded-2xl bg-[#F2F3F7] px-4 py-3 text-[15px] leading-relaxed text-foreground">
              Olá! Sou sua IA pessoal. Como posso ajudar com seu treino hoje?
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={
                message.role === "user"
                  ? "ml-auto max-w-[85%] rounded-2xl bg-primary px-4 py-3 text-[15px] leading-relaxed text-primary-foreground"
                  : "mr-auto max-w-[88%] rounded-2xl bg-[#F2F3F7] px-4 py-3 text-[15px] leading-relaxed text-foreground"
              }
            >
              {message.role === "user" ? (
                <p className="whitespace-pre-wrap">
                  {getMessageText(message)}
                </p>
              ) : (
                <Streamdown className="text-[15px] leading-relaxed">
                  {getMessageText(message)}
                </Streamdown>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="mr-auto flex items-center gap-2 rounded-2xl bg-[#F2F3F7] px-4 py-3 text-[15px] text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Pensando...
            </div>
          )}

          {error && (
            <p className="text-sm text-destructive">
              Nǜo foi poss��vel falar com o Coach AI. Tente novamente.
            </p>
          )}
        </div>

        {!isOnboarding && (
          <div className="flex gap-2 overflow-x-auto border-t px-5 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => sendMessage({ text: suggestion })}
                className="shrink-0 rounded-full bg-[#EEF3FF] px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-[#E0E8FF]"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        <Form {...form}>
          <form onSubmit={handleSubmit} className="border-t px-5 py-4">
            <div className="flex items-center gap-3">
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormControl>
                      <Input
                        placeholder="Digite sua mensagem"
                        autoComplete="off"
                        className="h-12 rounded-full border-0 bg-[#F2F3F7] px-5 text-base shadow-none focus-visible:ring-0"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                size="icon"
                disabled={isLoading}
                aria-label="Enviar mensagem"
                className="size-12 shrink-0 rounded-full"
              >
                {isLoading ? (
                  <Loader2 className="size-5 animate-spin" />
                ) : (
                  <ArrowUp className="size-5" />
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </>
  );
};
