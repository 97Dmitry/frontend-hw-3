import { useMemo, useState } from "react";
import { AppLayout } from "./components/layout/AppLayout";
import { AuthForm } from "./components/auth/AuthForm";
import type { Chat, ChatMessage, ChatSettings, ModelId } from "./types";

const MOCK_CHATS: Chat[] = [
  {
    id: "1",
    title: "GigaChat: изучаем React и TS",
    lastMessageAt: "Сегодня, 10:24"
  },
  {
    id: "2",
    title: "Помощь с алгоритмами",
    lastMessageAt: "Вчера, 22:11"
  },
  {
    id: "3",
    title: "Идеи для pet-проекта",
    lastMessageAt: "Вчера, 18:02"
  },
  {
    id: "4",
    title: "Интервью по фронтенду",
    lastMessageAt: "12.03.2026"
  },
  {
    id: "5",
    title: "Перевод текста на английский",
    lastMessageAt: "11.03.2026"
  }
];

const MOCK_MESSAGES: ChatMessage[] = [
  {
    id: "m1",
    chatId: "1",
    author: "user",
    createdAt: "10:20",
    content:
      "Привет! Помоги, пожалуйста, **разобраться с React и TypeScript**.\n\nМне нужно сделать оболочку для чат-приложения."
  },
  {
    id: "m2",
    chatId: "1",
    author: "assistant",
    createdAt: "10:21",
    content:
      "Привет! С удовольствием помогу 🙂\n\nМы можем разбить задачу на несколько шагов:\n\n1. Макет приложения (layout)\n2. Боковая панель с чатами\n3. Окно чата с сообщениями\n4. Поле ввода и настройки\n\nНачнём с **структуры компонентов**."
  },
  {
    id: "m3",
    chatId: "1",
    author: "user",
    createdAt: "10:22",
    content:
      "Хочу ещё иметь поддержку markdown: *курсив*, **жирный**, списки и `inline`-код.\n\nИ отдельный блок кода:\n\n```ts\nconst sum = (a: number, b: number) => a + b;\n```"
  },
  {
    id: "m4",
    chatId: "1",
    author: "assistant",
    createdAt: "10:22",
    content:
      "Отлично, для этого идеально подойдёт библиотека `react-markdown`.\n\nДостаточно передать ей строку с markdown — компонент сам отрендерит **форматированный текст**."
  },
  {
    id: "m5",
    chatId: "1",
    author: "user",
    createdAt: "10:23",
    content:
      "Ещё хочу сделать тёмную и светлую темы, плюс адаптив от 320 до 1440 пикселей."
  },
  {
    id: "m6",
    chatId: "1",
    author: "assistant",
    createdAt: "10:24",
    content:
      "Супер! Тогда настроим CSS-переменные (`--color-bg`, `--color-text` и т.д.) и будем переключать темы через `data-theme` на корневом элементе.\n\nАдаптивность обеспечим с помощью **flex** и `@media`-запросов."
  }
];

const DEFAULT_SETTINGS: ChatSettings = {
  model: "GigaChat",
  temperature: 1,
  topP: 1,
  maxTokens: 1024,
  systemPrompt: "Ты дружелюбный и полезный ассистент GigaChat."
};

type Theme = "light" | "dark";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [theme, setTheme] = useState<Theme>("dark");
  const [chats] = useState<Chat[]>(MOCK_CHATS);
  const [messages, setMessages] = useState<ChatMessage[]>(MOCK_MESSAGES);
  const [selectedChatId, setSelectedChatId] = useState<string>("1");
  const [settings, setSettings] = useState<ChatSettings>(DEFAULT_SETTINGS);
  const [isAssistantTyping, setIsAssistantTyping] = useState<boolean>(true);

  const currentChat = useMemo(
    () => chats.find((chat) => chat.id === selectedChatId) ?? chats[0],
    [chats, selectedChatId]
  );

  const currentMessages = useMemo(
    () => messages.filter((m) => m.chatId === currentChat.id),
    [messages, currentChat.id]
  );

  const handleSendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const newMessage: ChatMessage = {
      id: `m-${Date.now()}`,
      chatId: currentChat.id,
      author: "user",
      content: trimmed,
      createdAt: new Date().toLocaleTimeString("ru-RU", {
        hour: "2-digit",
        minute: "2-digit"
      })
    };

    setMessages((prev) => [...prev, newMessage]);
    setIsAssistantTyping(true);
  };

  const handleSelectChat = (chatId: string) => {
    setSelectedChatId(chatId);
  };

  const handleSettingsSave = (next: ChatSettings) => {
    setSettings(next);
  };

  const handleSettingsReset = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  return (
    <div className="app-shell" data-theme={theme}>
      {isAuthenticated ? (
        <AppLayout
          chats={chats}
          currentChat={currentChat}
          messages={currentMessages}
          onSelectChat={handleSelectChat}
          onSendMessage={handleSendMessage}
          onSettingsSave={handleSettingsSave}
          onSettingsReset={handleSettingsReset}
          settings={settings}
          onToggleTheme={handleToggleTheme}
          theme={theme}
          isAssistantTyping={isAssistantTyping}
        />
      ) : (
        <AuthForm onLogin={handleLogin} />
      )}
    </div>
  );
}

export default App;

