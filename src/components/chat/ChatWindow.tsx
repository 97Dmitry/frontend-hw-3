import type { Chat, ChatMessage, ChatSettings } from "../../types";
import { MessageList } from "./MessageList";
import { InputArea } from "./InputArea";
import { EmptyState } from "./EmptyState";
import { SettingsPanel } from "../settings/SettingsPanel";
import { useState } from "react";

export interface ChatWindowProps {
  chat: Chat;
  messages: ChatMessage[];
  settings: ChatSettings;
  isAssistantTyping?: boolean;
  onSendMessage: (text: string) => void;
}

export const ChatWindow = ({
  chat,
  messages,
  settings,
  isAssistantTyping,
  onSendMessage
}: ChatWindowProps) => {
  const [inputValue, setInputValue] = useState("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const handleSend = (text: string) => {
    onSendMessage(text);
    setInputValue("");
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
          <MessageList
            messages={messages}
            isAssistantTyping={isAssistantTyping}
          />
        )}
      </div>

      <div className="chat-window__footer">
        <InputArea
          value={inputValue}
          onChange={setInputValue}
          onSend={handleSend}
          onStop={() => undefined}
          isSending={false}
        />
      </div>

      <SettingsPanel
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
};

