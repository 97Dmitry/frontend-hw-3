import type { Chat } from "../../types";
import { ChatItem } from "./ChatItem";

export interface ChatListProps {
  chats: Chat[];
  activeChatId: string;
  onSelectChat: (chatId: string) => void;
}

export const ChatList = ({ chats, activeChatId, onSelectChat }: ChatListProps) => {
  if (!chats.length) {
    return (
      <div className="chat-list chat-list--empty">
        Нет чатов. Создайте новый диалог.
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
          onClick={() => onSelectChat(chat.id)}
        />
      ))}
    </div>
  );
};

