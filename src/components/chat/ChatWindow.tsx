import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useChatActions, useChatState } from "../../app/providers/ChatProvider";
import { ErrorMessage } from "../ui/ErrorMessage";
import { EmptyState } from "./EmptyState";
import { InputArea } from "./InputArea";
import { MessageList } from "./MessageList";
import { SettingsPanel } from "../settings/SettingsPanel";

export const ChatWindow = () => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { activeChatId, chats, error, isLoading, messagesByChatId, settings } =
    useChatState();
  const {
    clearError,
    createChat,
    resetSettings,
    sendMessage,
    stopGeneration,
    updateSettings
  } = useChatActions();
  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const currentChat = chats.find((chat) => chat.id === activeChatId) ?? null;
  const currentMessages = currentChat
    ? messagesByChatId[currentChat.id] ?? []
    : [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentMessages, isLoading]);

  const handleSend = async (content: string) => {
    clearError();

    const chatId = currentChat?.id ?? createChat();
    if (!currentChat) {
      navigate(`/chat/${chatId}`);
    }

    await sendMessage(chatId, content);
  };

  const handleStop = () => {
    stopGeneration();
  };

  const handleOpenSettings = () => {
    setIsSettingsOpen(true);
  };

  const handleCloseSettings = () => {
    setIsSettingsOpen(false);
  };

  return (
    <div className="chat-window">
      <div className="chat-window__header">
        <div className="chat-window__title-group">
          <div className="chat-window__title">
            {currentChat?.title ?? "Новый чат"}
          </div>
          <div className="chat-window__subtitle">
            Модель: {settings.model} · Temperature: {settings.temperature}
          </div>
        </div>
        <button
          type="button"
          className="chat-window__settings-button"
          onClick={handleOpenSettings}
        >
          ⚙
        </button>
      </div>

      <div className="chat-window__body">
        {error && <ErrorMessage>{error}</ErrorMessage>}

        {currentMessages.length === 0 ? (
          <EmptyState />
        ) : (
          <MessageList messages={currentMessages} isLoading={isLoading} />
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-window__footer">
        <InputArea
          isLoading={isLoading}
          onSend={handleSend}
          onStop={handleStop}
        />
      </div>

      <SettingsPanel
        isOpen={isSettingsOpen}
        settings={settings}
        onClose={handleCloseSettings}
        onReset={resetSettings}
        onSave={updateSettings}
      />
    </div>
  );
};
