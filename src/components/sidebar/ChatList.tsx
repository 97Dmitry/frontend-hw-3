import type { Chat } from "../../types";
import { ChatItem } from "./ChatItem";

export interface ChatListProps {
  chats: Chat[];
  activeChatId: string | null;
  onDeleteChat: (chatId: string) => void;
  onRenameChat: (chatId: string, title: string) => void;
  onSelectChat: (chatId: string) => void;
}

export const ChatList = ({
  chats,
  activeChatId,
  onDeleteChat,
  onRenameChat,
  onSelectChat
}: ChatListProps) => {
  if (!chats.length) {
    return (
      <div className="chat-list chat-list--empty">
        Ничего не найдено. Создайте новый чат или измените запрос.
      </div>
    );
  }

  return (
    <div className="chat-list">
      {chats.map((chat) => (
        <ChatItem
          key={chat.id}
          chat={chat}
          isActive={chat.id === activeChatId}
          onDelete={() => onDeleteChat(chat.id)}
          onRename={(title) => onRenameChat(chat.id, title)}
          onSelect={() => onSelectChat(chat.id)}
        />
      ))}
    </div>
  );
};
