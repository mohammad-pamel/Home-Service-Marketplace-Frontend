"use client";

import {
  ArrowRight,
  Bot,
  Clock,
  Loader2,
  MapPin,
  MessageCircle,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSendChatMessage } from "@/hooks/public.hook";
import type { ChatProvider } from "@/types";

const MAX_MESSAGE_LENGTH = 1000;

const QUICK_PROMPTS = [
  "Washing Machine Repair",
  "Refrigerator Repair",
  "Drain Cleaning",
];

type ChatMessage =
  | { id: string; role: "user"; content: string }
  | {
      id: string;
      role: "assistant";
      content: string;
      providers: ChatProvider[];
    };

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm your Home Service Assistant. Tell me what service you need or where you are, and I'll help you find matching providers.",
  providers: [],
};

function isChatEnabledRoute(pathname: string): boolean {
  return (
    pathname === "/" ||
    pathname === "/services" ||
    pathname.startsWith("/services/")
  );
}

function getChatErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null) {
    if ("name" in error && error.name === "TimeoutError") {
      return "The assistant is taking longer than expected. Please try again.";
    }

    if ("status" in error && typeof error.status === "number") {
      const status = error.status;

      if (status >= 400 && status < 500) {
        if (
          "data" in error &&
          typeof error.data === "object" &&
          error.data !== null &&
          "message" in error.data &&
          typeof error.data.message === "string" &&
          error.data.message.trim().length > 0
        ) {
          return error.data.message;
        }

        return "Please check your message and try again.";
      }

      if (status >= 500) {
        return "The assistant is temporarily unavailable right now. Please try again in a moment.";
      }
    }
  }

  return "Unable to reach the assistant. Please check your connection and try again.";
}

function renderInlineFormatting(text: string) {
  const nodes = [];
  const boldPattern = /\*\*([^*]+)\*\*/g;
  let lastIndex = 0;
  let match = boldPattern.exec(text);

  while (match !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    nodes.push(
      <strong
        key={`bold-${match.index}`}
        className="font-semibold text-gray-900 dark:text-foreground"
      >
        {match[1]}
      </strong>,
    );

    lastIndex = match.index + match[0].length;
    match = boldPattern.exec(text);
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

type AnswerBlock = {
  key: string;
  kind: "bullet" | "ordered" | "text";
  text: string;
  marker: string;
  depth: number;
};

function FormattedAnswer({ content }: { content: string }) {
  const blocks = useMemo<AnswerBlock[]>(() => {
    const result: AnswerBlock[] = [];
    let offset = 0;

    for (const rawLine of content.split("\n")) {
      const line = rawLine.trimEnd();
      const trimmed = line.trim();
      const key = `line-${offset}`;
      offset += rawLine.length + 1;

      if (!trimmed) {
        continue;
      }

      const bulletMatch = /^(\s*)[-*]\s+(.*)$/.exec(line);
      if (bulletMatch) {
        result.push({
          key,
          kind: "bullet",
          text: bulletMatch[2],
          marker: "",
          depth: Math.min(Math.floor(bulletMatch[1].length / 2), 3),
        });
        continue;
      }

      const orderedMatch = /^(\s*)(\d+\.)\s+(.*)$/.exec(line);
      if (orderedMatch) {
        result.push({
          key,
          kind: "ordered",
          text: orderedMatch[3],
          marker: orderedMatch[2],
          depth: Math.min(Math.floor(orderedMatch[1].length / 2), 3),
        });
        continue;
      }

      result.push({
        key,
        kind: "text",
        text: trimmed,
        marker: "",
        depth: 0,
      });
    }

    return result;
  }, [content]);

  return (
    <div className="space-y-1.5">
      {blocks.map((block) => {
        if (block.kind === "text") {
          return (
            <p key={block.key} className="break-words leading-relaxed">
              {renderInlineFormatting(block.text)}
            </p>
          );
        }

        const indentStyle =
          block.depth > 0
            ? { paddingLeft: `${block.depth * 12}px` }
            : undefined;

        return (
          <div
            key={block.key}
            style={indentStyle}
            className="flex items-start gap-2 leading-relaxed"
          >
            {block.kind === "bullet" ? (
              <span
                className="mt-2 size-1.5 shrink-0 rounded-full bg-green-600"
                aria-hidden="true"
              />
            ) : (
              <span className="shrink-0 font-semibold text-green-700 dark:text-green-400">
                {block.marker}
              </span>
            )}
            <span className="min-w-0 flex-1 break-words">
              {renderInlineFormatting(block.text)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function ProviderCard({ provider }: { provider: ChatProvider }) {
  const trimmedName =
    typeof provider.name === "string" ? provider.name.trim() : "";
  const name = trimmedName || "Service Provider";
  const initial = name.charAt(0).toUpperCase();
  const experienceYears = Number.isFinite(provider.experienceYears)
    ? provider.experienceYears
    : 0;
  const serviceArea =
    typeof provider.serviceArea === "string" ? provider.serviceArea.trim() : "";
  const availability = Array.isArray(provider.todaysAvailability)
    ? provider.todaysAvailability.filter(Boolean)
    : [];
  const services = Array.isArray(provider.services)
    ? Array.from(new Set(provider.services.filter(Boolean)))
    : [];
  const visibleServices = services.slice(0, 4);
  const hiddenCount = services.length - visibleServices.length;

  return (
    <div className="w-full rounded-xl border border-green-100 dark:border-green-900/50 bg-white dark:bg-card p-3 shadow-xs">
      <div className="flex items-center gap-2.5">
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-green-100 dark:bg-green-500/20 text-sm font-semibold text-green-700 dark:text-green-400"
          aria-hidden="true"
        >
          {initial}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-gray-900 dark:text-foreground">{name}</p>
          <p className="text-xs text-gray-500 dark:text-muted-foreground">
            {experienceYears} {experienceYears === 1 ? "year" : "years"}{" "}
            experience
          </p>
        </div>
      </div>

      <div className="mt-2.5 space-y-1.5 text-xs text-gray-600 dark:text-muted-foreground">
        {serviceArea && (
          <p className="flex items-start gap-1.5">
            <MapPin
              className="mt-0.5 size-3.5 shrink-0 text-green-600 dark:text-green-400"
              aria-hidden="true"
            />
            <span className="break-words">{serviceArea}</span>
          </p>
        )}
        <p className="flex items-start gap-1.5">
          <Clock
            className="mt-0.5 size-3.5 shrink-0 text-green-600 dark:text-green-400"
            aria-hidden="true"
          />
          <span className="break-words">
            {availability.length > 0
              ? `Today: ${availability.join(", ")}`
              : "No open slots listed today"}
          </span>
        </p>
      </div>

      {visibleServices.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1">
          {visibleServices.map((service) => (
            <span
              key={service}
              className="rounded-full bg-green-50 dark:bg-green-500/15 px-2 py-0.5 text-[11px] font-medium text-green-700 dark:text-green-400"
            >
              {service}
            </span>
          ))}
          {hiddenCount > 0 && (
            <span className="rounded-full bg-gray-100 dark:bg-muted px-2 py-0.5 text-[11px] font-medium text-gray-600 dark:text-muted-foreground">
              +{hiddenCount} more
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function ChatSession() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { mutateAsync, isPending } = useSendChatMessage();
  const messageCounterRef = useRef(0);
  const sendingRef = useRef(false);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      textareaRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const messageCount = messages.length;

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!isOpen || !container) {
      return;
    }

    if (messageCount > 0 || isPending || errorMessage !== null) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messageCount, isPending, errorMessage, isOpen]);

  const closePanel = (restoreFocus: boolean) => {
    setIsOpen(false);
    if (restoreFocus) {
      launcherRef.current?.focus();
    }
  };

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (
      !text ||
      text.length > MAX_MESSAGE_LENGTH ||
      isPending ||
      sendingRef.current
    ) {
      return;
    }

    sendingRef.current = true;
    const userMessageId = `user-${++messageCounterRef.current}`;

    setMessages((prev) => [
      ...prev,
      { id: userMessageId, role: "user", content: text },
    ]);
    setInput("");
    setErrorMessage(null);

    try {
      const response = await mutateAsync({
        message: text,
        ...(sessionId ? { sessionId } : {}),
      });

      const reply = response.data;
      setSessionId(reply.sessionId);
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${++messageCounterRef.current}`,
          role: "assistant",
          content: reply.answer,
          providers: Array.isArray(reply.providers) ? reply.providers : [],
        },
      ]);
    } catch (error) {
      setMessages((prev) =>
        prev.filter((message) => message.id !== userMessageId),
      );
      setInput(text);
      setErrorMessage(getChatErrorMessage(error));
    } finally {
      sendingRef.current = false;
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      void sendMessage(input);
    }
  };

  const handleNewChat = () => {
    if (isPending || sendingRef.current) {
      return;
    }

    setMessages([WELCOME_MESSAGE]);
    setSessionId(null);
    setInput("");
    setErrorMessage(null);
    textareaRef.current?.focus();
  };

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end sm:right-6 sm:bottom-6">
      {isOpen && (
        <section
          id="chat-widget-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="chat-widget-title"
          className="mb-3 flex max-h-[calc(100dvh-7rem)] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-green-100 dark:border-green-900/50 bg-white dark:bg-card shadow-2xl sm:w-96"
        >
          <div className="flex items-center justify-between gap-3 bg-green-600 px-4 py-3 text-white">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15">
                <Bot className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2
                  id="chat-widget-title"
                  className="truncate text-sm font-semibold"
                >
                  Home Service Assistant
                </h2>
                <p className="truncate text-xs text-green-50">
                  Find services &amp; providers
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={handleNewChat}
                disabled={isPending}
                aria-label="Start a new chat"
                className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                New chat
              </button>
              <button
                type="button"
                onClick={() => closePanel(true)}
                aria-label="Close chat panel"
                className="flex size-8 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            ref={messagesContainerRef}
            className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-green-50/40 p-4"
          >
            {messages.map((message) =>
              message.role === "user" ? (
                <div key={message.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-green-600 px-3.5 py-2.5 text-sm whitespace-pre-wrap break-words text-white shadow-xs">
                    {message.content}
                  </div>
                </div>
              ) : (
                <div
                  key={message.id}
                  className="flex flex-col items-start gap-2"
                >
                  <div className="w-full rounded-2xl rounded-tl-sm border border-green-100 dark:border-green-900/50 bg-white dark:bg-card px-3.5 py-2.5 text-sm text-gray-800 dark:text-foreground shadow-xs">
                    <FormattedAnswer content={message.content} />
                  </div>

                  {message.providers.length > 0 && (
                    <div className="w-full space-y-2">
                      {message.providers.map((provider) => (
                        <ProviderCard key={provider.id} provider={provider} />
                      ))}
                    </div>
                  )}

                  {message.id === "welcome" ? (
                    <div className="flex w-full flex-wrap gap-1.5">
                      {QUICK_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => void sendMessage(prompt)}
                          disabled={isPending}
                          className="rounded-full border border-green-200 dark:border-green-800 bg-white dark:bg-card px-3 py-1.5 text-left text-xs font-medium text-green-700 dark:text-green-400 transition-colors hover:bg-green-50 dark:hover:bg-green-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-3 px-1 text-xs font-medium">
                      <Link
                        href="/services"
                        onClick={() => closePanel(false)}
                        className="inline-flex items-center gap-1 text-green-700 dark:text-green-400 hover:underline"
                      >
                        Browse Services
                        <ArrowRight className="size-3" aria-hidden="true" />
                      </Link>
                      {message.providers.length > 0 && (
                        <Link
                          href="/customer/create-request"
                          onClick={() => closePanel(false)}
                          className="inline-flex items-center gap-1 text-green-700 dark:text-green-400 hover:underline"
                        >
                          Create Request
                          <ArrowRight className="size-3" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              ),
            )}

            {isPending && (
              <div className="flex items-start">
                <div className="flex max-w-[85%] items-center gap-2 rounded-2xl rounded-tl-sm border border-green-100 dark:border-green-900/50 bg-white dark:bg-card px-3.5 py-2.5 text-sm text-gray-600 dark:text-muted-foreground shadow-xs">
                  <Loader2
                    className="size-4 animate-spin text-green-600 dark:text-green-400"
                    aria-hidden="true"
                  />
                  <span aria-live="polite">Assistant is typing…</span>
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="shrink-0 border-t border-gray-100 dark:border-border bg-white dark:bg-card p-3"
          >
            {errorMessage && (
              <div
                role="alert"
                className="mb-2 flex items-start justify-between gap-2 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 px-3 py-2 text-xs text-red-700 dark:text-red-400"
              >
                <span className="break-words">{errorMessage}</span>
                <button
                  type="button"
                  onClick={() => setErrorMessage(null)}
                  aria-label="Dismiss error"
                  className="shrink-0 rounded p-0.5 text-red-500 hover:bg-red-100 dark:hover:bg-red-500/25 hover:text-red-700 dark:hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <label htmlFor="chat-widget-input" className="sr-only">
                  Message the home service assistant
                </label>
                <textarea
                  ref={textareaRef}
                  id="chat-widget-input"
                  rows={2}
                  maxLength={MAX_MESSAGE_LENGTH}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Describe the service you need..."
                  disabled={isPending}
                  className="max-h-32 w-full resize-none rounded-xl border border-gray-200 dark:border-border bg-gray-50 dark:bg-muted/30 px-3 py-2 text-sm text-gray-900 dark:text-foreground placeholder:text-gray-400 dark:placeholder:text-muted-foreground/70 focus:border-green-500 focus:bg-white dark:focus:bg-card focus:ring-2 focus:ring-green-500/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>
              <button
                type="submit"
                disabled={isPending || input.trim().length === 0}
                aria-label="Send message"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-green-600 text-white transition-colors hover:bg-green-700 focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isPending ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-gray-400 dark:text-muted-foreground/70">
              <span>Enter to send · Shift+Enter for a new line</span>
              {input.length >= 800 && (
                <span>
                  {input.length}/{MAX_MESSAGE_LENGTH}
                </span>
              )}
            </div>
          </form>
        </section>
      )}

      <button
        ref={launcherRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close chat" : "Open chat"}
        aria-expanded={isOpen}
        aria-controls="chat-widget-panel"
        className="flex size-14 items-center justify-center rounded-full bg-green-600 text-white shadow-lg transition-colors hover:bg-green-700 focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        {isOpen ? (
          <X className="size-6" aria-hidden="true" />
        ) : (
          <MessageCircle className="size-6" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

export default function ChatWidget() {
  const pathname = usePathname();

  if (!isChatEnabledRoute(pathname)) {
    return null;
  }

  return <ChatSession />;
}
