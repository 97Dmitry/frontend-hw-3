import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import type { Message as ChatMessage, MessageRole } from "../../types/message";
import { hljs } from "../../utils/highlight";

export interface MessageProps {
  message: ChatMessage;
  variant: MessageRole;
}

export const Message = ({ message, variant }: MessageProps) => {
  const [isCopied, setIsCopied] = useState(false);
  const copyResetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const isUser = variant === "user";
  const isAssistant = variant === "assistant";

  useEffect(() => {
    return () => {
      if (copyResetTimeoutRef.current) {
        clearTimeout(copyResetTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (message.status === "streaming") {
      return;
    }

    const codeBlocks = contentRef.current?.querySelectorAll("pre code");
    codeBlocks?.forEach((block) => {
      const element = block as HTMLElement & { dataset: DOMStringMap };
      if (element.dataset.highlighted === "yes") {
        return;
      }

      hljs.highlightElement(element);
    });
  }, [message.content, message.status]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setIsCopied(true);

      if (copyResetTimeoutRef.current) {
        clearTimeout(copyResetTimeoutRef.current);
      }

      copyResetTimeoutRef.current = setTimeout(() => {
        setIsCopied(false);
        copyResetTimeoutRef.current = null;
      }, 2000);
    } catch {
      // no-op: clipboard may be unavailable
    }
  };

  return (
    <div
      className={`message message--${variant}`}
      aria-label={isUser ? "Сообщение пользователя" : "Сообщение ассистента"}
    >
      {isAssistant && (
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
        <div className="message__content" ref={contentRef}>
          {message.imageDataUrl && (
            <img
              className="message__image"
              src={message.imageDataUrl}
              alt="Прикреплённое изображение"
            />
          )}
          {message.content && <ReactMarkdown>{message.content}</ReactMarkdown>}
        </div>
        {isAssistant && (
          <button
            type="button"
            className={`message__copy${isCopied ? " message__copy--copied" : ""}`}
            onClick={handleCopy}
            aria-label={isCopied ? "Сообщение скопировано" : "Копировать сообщение"}
          >
            {isCopied ? "Скопировано" : "Копировать"}
          </button>
        )}
      </div>
    </div>
  );
};

