import {
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type SyntheticEvent
} from "react";
import type { ImageAttachment } from "../../types";

export type { ImageAttachment };

export interface InputAreaProps {
  isLoading: boolean;
  onSend: (value: string, attachment?: ImageAttachment) => void;
  onStop: () => void;
}

export const InputArea = ({
  isLoading,
  onSend,
  onStop
}: InputAreaProps) => {
  const [value, setValue] = useState("");
  const [attachment, setAttachment] = useState<ImageAttachment | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = value.trim();
    if ((!trimmed && !attachment) || isLoading) return;
    onSend(trimmed, attachment ?? undefined);
    setValue("");
    setAttachment(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      const trimmed = value.trim();
      if ((!trimmed && !attachment) || isLoading) return;
      onSend(trimmed, attachment ?? undefined);
      setValue("");
      setAttachment(null);
    }
  };

  const handleValueChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setValue(event.target.value);
  };

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setAttachment({ file, dataUrl: reader.result as string });
    };
    reader.readAsDataURL(file);

    event.target.value = "";
  };

  const handleRemoveAttachment = () => {
    setAttachment(null);
  };

  const isSendDisabled = !value.trim() && !attachment;

  return (
    <form className="input-area" onSubmit={handleSubmit}>
      {attachment && (
        <div className="input-area__preview">
          <img
            className="input-area__preview-image"
            src={attachment.dataUrl}
            alt={attachment.file.name}
          />
          <button
            type="button"
            className="input-area__preview-remove"
            aria-label="Убрать изображение"
            onClick={handleRemoveAttachment}
          >
            ✕
          </button>
        </div>
      )}
      <div className="input-area__row">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="input-area__file-input"
          onChange={handleFileChange}
          aria-hidden="true"
          tabIndex={-1}
        />
        <button
          type="button"
          className="input-area__icon-button"
          aria-label="Прикрепить изображение"
          onClick={handleAttachClick}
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
      </div>
    </form>
  );
};
