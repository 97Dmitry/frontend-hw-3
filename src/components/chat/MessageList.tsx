import { useMemo } from "react";
import { Virtuoso } from "react-virtuoso";
import type { Message as ChatMessage } from "../../types/message";
import { Message } from "./Message";
import { TypingIndicator } from "./TypingIndicator";

const TypingFooter = () => (
  <div className="message-list__typing">
    <TypingIndicator isVisible />
  </div>
);

export interface MessageListProps {
  chatId: string;
  messages: ChatMessage[];
  isLoading: boolean;
}

export const MessageList = ({
  chatId,
  messages,
  isLoading
}: MessageListProps) => {
  const components = useMemo(
    () => (isLoading ? { Footer: TypingFooter } : {}),
    [isLoading]
  );

  return (
    <Virtuoso
      key={chatId}
      className="message-list"
      data={messages}
      components={components}
      followOutput={(isAtBottom) => (isAtBottom ? "smooth" : false)}
      increaseViewportBy={{ top: 400, bottom: 800 }}
      initialTopMostItemIndex={messages.length - 1}
      itemContent={(_index: number, message: ChatMessage) => (
        <div className="message-list__item">
          <Message
            message={message}
            variant={message.role}
          />
        </div>
      )}
      computeItemKey={(_index: number, message: ChatMessage) => message.id}
    />
  );
};

