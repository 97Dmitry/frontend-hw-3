import { FormEvent, KeyboardEvent, useRef, useState } from "react";

export interface InputAreaProps {
  isLoading: boolean;
  onSend: (value: string) => void;
}

export const InputArea = ({ isLoading, onSend }: InputAreaProps) => {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setValue("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      const trimmed = value.trim();
      if (!trimmed || isLoading) return;
      onSend(trimmed);
      setValue("");
    }
  };

  const handleChange = (next: string) => {
    setValue(next);
    const el = textareaRef.current;
    if (el) {
      el.style.height = "0px";
      const maxHeight = 5 * 24;
      const nextHeight = Math.min(el.scrollHeight, maxHeight);
      el.style.height = `${nextHeight}px`;
    }
  };

  const isSendDisabled = !value.trim() || isLoading;

  return (
    <form className="input-area" onSubmit={handleSubmit}>
      <button
        type="button"
        className="input-area__icon-button"
        aria-label="Прикрепить изображение"
        disabled={isLoading}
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
        disabled={isLoading}
      />
      <div className="input-area__actions">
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

