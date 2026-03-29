import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useChatActions, useChatState } from "../../app/providers/ChatProvider";
import { ChatList } from "./ChatList";
import { SearchInput } from "./SearchInput";

export interface SidebarProps {
  onNavigate?: () => void;
}

export const Sidebar = ({ onNavigate }: SidebarProps) => {
  const [query, setQuery] = useState("");
  const { activeChatId, chats } = useChatState();
  const { createChat, deleteChat, renameChat, selectChat } = useChatActions();
  const navigate = useNavigate();

  const filteredChats = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return chats;

    return chats.filter((chat) => {
      const haystack = `${chat.title} ${chat.lastMessagePreview}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [chats, query]);

  const handleCreateChat = () => {
    const chatId = createChat();
    navigate(`/chat/${chatId}`);
    onNavigate?.();
  };

  const handleSelectChat = (chatId: string) => {
    selectChat(chatId);
    navigate(`/chat/${chatId}`);
    onNavigate?.();
  };

  const handleDeleteChat = (chatId: string) => {
    const isDeletingActiveChat = chatId === activeChatId;
    deleteChat(chatId);

    if (isDeletingActiveChat) {
      navigate("/");
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar__header">
        <button className="sidebar__new-chat" type="button" onClick={handleCreateChat}>
          <span className="sidebar__new-chat-icon">+</span>
          Новый чат
        </button>
      </div>
      <SearchInput value={query} onChange={setQuery} />
      <ChatList
        chats={filteredChats}
        activeChatId={activeChatId}
        onDeleteChat={handleDeleteChat}
        onRenameChat={renameChat}
        onSelectChat={handleSelectChat}
      />
    </aside>
  );
};
