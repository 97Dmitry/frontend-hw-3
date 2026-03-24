import ReactMarkdown from "react-markdown";
import type { Message as ChatMessage, MessageRole } from "../../types/message";

export interface MessageProps {
  message: ChatMessage;
  variant: MessageRole;
}

export const Message = ({ message, variant }: MessageProps) => {
  const isUser = variant === "user";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
    } catch {
      // no-op: clipboard may be unavailable
    }
  };

  return (
    <div
      className={`message message--${variant}`}
      aria-label={isUser ? "Сообщение пользователя" : "Сообщение ассистента"}
    >
      {!isUser && (
        <div className="message__avatar" aria-hidden="true">
          G
        </div>
      )}
      <div className="message__bubble">
        <div className="message__meta">
          <span className="message__author">
            {isUser ? "Вы" : "GigaChat"}
          </span>
          <span className="message__time">{message.timestamp}</span>
        </div>
        <div className="message__content">
          <ReactMarkdown>{message.content}</ReactMarkdown>
        </div>
        <button
          type="button"
          className="message__copy"
          onClick={handleCopy}
        >
          Копировать
        </button>
      </div>
    </div>
  );
};

