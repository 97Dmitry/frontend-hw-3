import type { ChatMessage } from "../../types";
import { Message } from "./Message";
import { TypingIndicator } from "./TypingIndicator";

export interface MessageListProps {
  messages: ChatMessage[];
  isAssistantTyping?: boolean;
}

export const MessageList = ({
  messages,
  isAssistantTyping
}: MessageListProps) => {
  return (
    <div className="message-list">
      {messages.map((message) => (
        <Message
          key={message.id}
          message={message}
          variant={message.author}
        />
      ))}
      {isAssistantTyping && (
        <div className="message-list__typing">
          <TypingIndicator isVisible />
        </div>
      )}
    </div>
  );
};

