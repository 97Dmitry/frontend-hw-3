import type { Chat } from "../../types";

export interface ChatItemProps {
  chat: Chat;
  isActive: boolean;
  onClick: () => void;
}

export const ChatItem = ({ chat, isActive, onClick }: ChatItemProps) => {
  return (
    <button
      type="button"
      className={`chat-item${isActive ? " chat-item--active" : ""}`}
      onClick={onClick}
    >
      <div className="chat-item__main">
        <div className="chat-item__title" title={chat.title}>
          {chat.title}
        </div>
        <div className="chat-item__date">{chat.lastMessageAt}</div>
      </div>
      <div className="chat-item__actions">
        <button
          type="button"
          className="chat-item__icon-button"
          aria-label="Переименовать чат"
        >
          ✎
        </button>
        <button
          type="button"
          className="chat-item__icon-button chat-item__icon-button--danger"
          aria-label="Удалить чат"
        >
          🗑
        </button>
      </div>
    </button>
  );
};

