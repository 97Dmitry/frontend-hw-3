import type { Message as ChatMessage } from "../../types/message";
import { Message } from "./Message";
import { TypingIndicator } from "./TypingIndicator";

export interface MessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
}

export const MessageList = ({
  messages,
  isLoading
}: MessageListProps) => {
  return (
    <div className="message-list">
      {messages.map((message) => (
        <Message
          key={message.id}
          message={message}
          variant={message.role}
        />
      ))}
      {isLoading && (
        <div className="message-list__typing">
          <TypingIndicator isVisible={isLoading} />
        </div>
      )}
    </div>
  );
};

