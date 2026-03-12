import { FormEvent, KeyboardEvent, useRef } from "react";

export interface InputAreaProps {
  value: string;
  isSending?: boolean;
  onChange: (value: string) => void;
  onSend: (value: string) => void;
  onStop: () => void;
}

export const InputArea = ({
  value,
  isSending,
  onChange,
  onSend,
  onStop
}: InputAreaProps) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onSend(trimmed);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      const trimmed = value.trim();
      if (!trimmed) return;
      onSend(trimmed);
    }
  };

  const handleChange = (next: string) => {
    onChange(next);
    const el = textareaRef.current;
    if (el) {
      el.style.height = "0px";
      const maxHeight = 5 * 24;
      const nextHeight = Math.min(el.scrollHeight, maxHeight);
      el.style.height = `${nextHeight}px`;
    }
  };

  const isSendDisabled = !value.trim();

  return (
    <form className="input-area" onSubmit={handleSubmit}>
      <button
        type="button"
        className="input-area__icon-button"
        aria-label="Прикрепить изображение"
      >
        📎
      </button>
      <textarea
        ref={textareaRef}
        className="input-area__textarea"
        rows={1}
        placeholder="Спросите GigaChat о чём угодно..."
        value={value}
        onKeyDown={handleKeyDown}
        onChange={(event) => handleChange(event.target.value)}
      />
      <div className="input-area__actions">
        <button
          type="button"
          className="input-area__secondary"
          onClick={onStop}
          disabled={!isSending}
        >
          Стоп
        </button>
        <button
          type="submit"
          className="input-area__primary"
          disabled={isSendDisabled}
        >
          Отправить
        </button>
      </div>
    </form>
  );
};

