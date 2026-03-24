import type { Chat, ChatSettings } from "../../types";
import type { Message } from "../../types/message";
import { MessageList } from "./MessageList";
import { InputArea } from "./InputArea";
import { EmptyState } from "./EmptyState";
import { SettingsPanel } from "../settings/SettingsPanel";
import { useEffect, useRef, useState } from "react";

export interface ChatWindowProps {
  chat: Chat;
  initialMessages: Message[];
  settings: ChatSettings;
}

export const ChatWindow = ({
  chat,
  initialMessages,
  settings
}: ChatWindowProps) => {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setMessages(initialMessages);
    setIsLoading(false);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, [chat.id, initialMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const mockReplies = [
    "Отличный вопрос. Могу предложить следующий шаг: разложить задачу на небольшие компоненты и проверить каждый отдельно.",
    "Принял. Для начала стоит проверить типы и поток данных между `InputArea`, `ChatWindow` и `MessageList`.",
    "Сделано. Если нужно, могу сразу добавить следующий этап: обработку ошибок и реальный API-вызов."
  ];

  const formatTime = () =>
    new Date().toLocaleTimeString("ru-RU", {
      hour: "2-digit",
      minute: "2-digit"
    });

  const handleSend = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: formatTime()
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    const delay = 1000 + Math.floor(Math.random() * 1000);
    timeoutRef.current = setTimeout(() => {
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: mockReplies[Math.floor(Math.random() * mockReplies.length)],
        timestamp: formatTime()
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setIsLoading(false);
      timeoutRef.current = null;
    }, delay);
  };

  return (
    <div className="chat-window">
      <div className="chat-window__header">
        <div className="chat-window__title-group">
          <div className="chat-window__title">{chat.title}</div>
          <div className="chat-window__subtitle">
            Модель: {settings.model} · Temperature: {settings.temperature}
          </div>
        </div>
        <button
          type="button"
          className="chat-window__settings-button"
          onClick={() => setIsSettingsOpen(true)}
        >
          ⚙
        </button>
      </div>

      <div className="chat-window__body">
        {messages.length === 0 ? (
          <EmptyState />
        ) : (
          <MessageList messages={messages} isLoading={isLoading} />
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-window__footer">
        <InputArea onSend={handleSend} isLoading={isLoading} />
      </div>

      <SettingsPanel
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
};

