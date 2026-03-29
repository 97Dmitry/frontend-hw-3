import {
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type SyntheticEvent
} from "react";

export interface InputAreaProps {
  isLoading: boolean;
  onSend: (value: string) => void;
  onStop: () => void;
}

export const InputArea = ({
  isLoading,
  onSend,
  onStop
}: InputAreaProps) => {
  const [value, setValue] = useState("");

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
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

  const handleValueChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setValue(event.target.value);
  };

  const isSendDisabled = !value.trim();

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
        className="input-area__textarea"
        rows={1}
        placeholder="Спросите GigaChat о чём угодно..."
        value={value}
        onKeyDown={handleKeyDown}
        onChange={handleValueChange}
        disabled={isLoading}
      />
      <div className="input-area__actions">
        {isLoading ? (
          <button
            type="button"
            className="input-area__secondary"
            onClick={onStop}
          >
            Стоп
          </button>
        ) : (
          <button
            type="submit"
            className="input-area__primary"
            disabled={isSendDisabled}
          >
            Отправить
          </button>
        )}
      </div>
    </form>
  );
};

