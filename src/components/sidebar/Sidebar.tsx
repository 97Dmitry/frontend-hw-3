import { useMemo, useState } from "react";
import type { Chat } from "../../types";
import { SearchInput } from "./SearchInput";
import { ChatList } from "./ChatList";

export interface SidebarProps {
  chats: Chat[];
  activeChatId: string;
  onSelectChat: (chatId: string) => void;
}

export const Sidebar = ({ chats, activeChatId, onSelectChat }: SidebarProps) => {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return chats;
    return chats.filter((chat) =>
      chat.title.toLowerCase().includes(trimmed)
    );
  }, [chats, query]);

  return (
    <aside className="sidebar">
      <div className="sidebar__header">
        <button className="sidebar__new-chat" type="button">
          <span className="sidebar__new-chat-icon">+</span>
          Новый чат
        </button>
      </div>
      <SearchInput value={query} onChange={setQuery} />
      <ChatList
        chats={filtered}
        activeChatId={activeChatId}
        onSelectChat={onSelectChat}
      />
    </aside>
  );
};

