import { useState } from "react";
import type { Chat, ChatSettings } from "../../types";
import type { Message } from "../../types/message";
import { Sidebar } from "../sidebar/Sidebar";
import { ChatWindow } from "../chat/ChatWindow";

export interface AppLayoutProps {
  chats: Chat[];
  currentChat: Chat;
  initialMessages: Message[];
  settings: ChatSettings;
  theme: "light" | "dark";
  onSelectChat: (chatId: string) => void;
  onSettingsSave: (settings: ChatSettings) => void;
  onSettingsReset: () => void;
  onToggleTheme: () => void;
}

export const AppLayout = ({
  chats,
  currentChat,
  initialMessages,
  settings,
  theme,
  onSelectChat,
  onSettingsSave,
  onSettingsReset,
  onToggleTheme
}: AppLayoutProps) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleChatClick = (id: string) => {
    onSelectChat(id);
    setIsSidebarOpen(false);
  };

  return (
    <div className="app-layout">
      <div className="app-layout__sidebar-desktop">
        <Sidebar
          chats={chats}
          activeChatId={currentChat.id}
          onSelectChat={handleChatClick}
        />
      </div>

      <div className="app-layout__main">
        <header className="app-layout__header">
          <button
            className="app-layout__burger"
            type="button"
            aria-label="Открыть список чатов"
            onClick={() => setIsSidebarOpen(true)}
          >
            <span />
            <span />
            <span />
          </button>
          <div className="app-layout__title">
            <span className="app-layout__logo">GigaChat</span>
            <span className="app-layout__subtitle">
              Статичная оболочка чат-приложения
            </span>
          </div>
          <button
            type="button"
            className="app-layout__theme-toggle"
            onClick={onToggleTheme}
          >
            {theme === "dark" ? "Светлая тема" : "Тёмная тема"}
          </button>
        </header>

        <ChatWindow
          chat={currentChat}
          initialMessages={initialMessages}
          settings={settings}
        />
      </div>

      {isSidebarOpen && (
        <div
          className="app-layout__sidebar-overlay"
          onClick={() => setIsSidebarOpen(false)}
        >
          <div
            className="app-layout__sidebar-sheet"
            onClick={(event) => event.stopPropagation()}
          >
            <Sidebar
              chats={chats}
              activeChatId={currentChat.id}
              onSelectChat={handleChatClick}
            />
          </div>
        </div>
      )}
    </div>
  );
};

