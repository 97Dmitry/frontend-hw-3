import {
  useEffect,
  useState,
  type ChangeEvent,
  type SyntheticEvent
} from "react";
import type { Chat } from "../../types";

export interface ChatItemProps {
  chat: Chat;
  isActive: boolean;
  onDelete: () => void;
  onRename: (title: string) => void;
  onSelect: () => void;
}

const formatUpdatedAt = (value: string) =>
  new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));

export const ChatItem = ({
  chat,
  isActive,
  onDelete,
  onRename,
  onSelect
}: ChatItemProps) => {
  const [draftTitle, setDraftTitle] = useState(chat.title);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    setDraftTitle(chat.title);
  }, [chat.title]);

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextTitle = draftTitle.trim();
    if (!nextTitle) return;

    onRename(nextTitle);
    setIsEditing(false);
  };

  const handleDelete = () => {
    const isConfirmed = window.confirm(
      `Удалить чат «${chat.title}»? История сообщений будет потеряна.`
    );

    if (isConfirmed) {
      onDelete();
    }
  };

  const handleDraftTitleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDraftTitle(event.target.value);
  };

  const handleCancelEditing = () => {
    setDraftTitle(chat.title);
    setIsEditing(false);
  };

  const handleStartEditing = () => {
    setIsEditing(true);
  };

  return (
    <div className={`chat-item${isActive ? " chat-item--active" : ""}`}>
      {isEditing ? (
        <form className="chat-item__edit-form" onSubmit={handleSubmit}>
          <input
            className="chat-item__edit-input"
            value={draftTitle}
            onChange={handleDraftTitleChange}
            autoFocus
          />
          <div className="chat-item__actions chat-item__actions--visible">
            <button
              type="submit"
              className="chat-item__icon-button"
              aria-label="Сохранить название чата"
            >
              ✓
            </button>
            <button
              type="button"
              className="chat-item__icon-button"
              aria-label="Отменить редактирование"
              onClick={handleCancelEditing}
            >
              ✕
            </button>
          </div>
        </form>
      ) : (
        <>
          <button
            type="button"
            className="chat-item__button"
            onClick={onSelect}
            aria-current={isActive ? "page" : undefined}
          >
            <div className="chat-item__main">
              <div className="chat-item__title" title={chat.title}>
                {chat.title}
              </div>
              <div className="chat-item__preview">
                {chat.lastMessagePreview || "Пока без сообщений"}
              </div>
              <div className="chat-item__date">{formatUpdatedAt(chat.updatedAt)}</div>
            </div>
          </button>
          <div className="chat-item__actions">
            <button
              type="button"
              className="chat-item__icon-button"
              aria-label="Переименовать чат"
              onClick={handleStartEditing}
            >
              ✎
            </button>
            <button
              type="button"
              className="chat-item__icon-button chat-item__icon-button--danger"
              aria-label="Удалить чат"
              onClick={handleDelete}
            >
              🗑
            </button>
          </div>
        </>
      )}
    </div>
  );
};
