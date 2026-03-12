export interface TypingIndicatorProps {
  isVisible?: boolean;
}

export const TypingIndicator = ({ isVisible = true }: TypingIndicatorProps) => {
  if (!isVisible) return null;

  return (
    <div className="typing-indicator">
      <div className="typing-indicator__dot" />
      <div className="typing-indicator__dot" />
      <div className="typing-indicator__dot" />
    </div>
  );
};

