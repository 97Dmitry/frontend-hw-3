import { useState } from "react";
import type { ChatSettings, ModelId } from "../../types";

const MODELS: ModelId[] = [
  "GigaChat",
  "GigaChat-Plus",
  "GigaChat-Pro",
  "GigaChat-Max"
];

export interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsPanel = ({ isOpen, onClose }: SettingsPanelProps) => {
  const [settings, setSettings] = useState<ChatSettings>({
    model: "GigaChat",
    temperature: 1,
    topP: 1,
    maxTokens: 1024,
    systemPrompt: "Ты дружелюбный и полезный ассистент GigaChat."
  });

  const handleFieldChange = <K extends keyof ChatSettings>(
    key: K,
    value: ChatSettings[K]
  ) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  const handleReset = () => {
    setSettings({
      model: "GigaChat",
      temperature: 1,
      topP: 1,
      maxTokens: 1024,
      systemPrompt: "Ты дружелюбный и полезный ассистент GigaChat."
    });
  };

  if (!isOpen) return null;

  return (
    <div className="settings-overlay" onClick={onClose}>
      <div
        className="settings-panel"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="settings-panel__header">
          <h2 className="settings-panel__title">Настройки чата</h2>
          <button
            type="button"
            className="settings-panel__close"
            onClick={onClose}
          >
            ✕
          </button>
        </header>

        <div className="settings-panel__body">
          <label className="settings-panel__field">
            <span className="settings-panel__label">Модель</span>
            <select
              className="settings-panel__select"
              value={settings.model}
              onChange={(event) =>
                handleFieldChange("model", event.target.value as ModelId)
              }
            >
              {MODELS.map((model) => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </select>
          </label>

          <label className="settings-panel__field">
            <span className="settings-panel__label">
              Temperature ({settings.temperature.toFixed(2)})
            </span>
            <input
              type="range"
              min={0}
              max={2}
              step={0.01}
              value={settings.temperature}
              onChange={(event) =>
                handleFieldChange("temperature", Number(event.target.value))
              }
            />
          </label>

          <label className="settings-panel__field">
            <span className="settings-panel__label">
              Top-P ({settings.topP.toFixed(2)})
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={settings.topP}
              onChange={(event) =>
                handleFieldChange("topP", Number(event.target.value))
              }
            />
          </label>

          <label className="settings-panel__field">
            <span className="settings-panel__label">Max Tokens</span>
            <input
              className="settings-panel__input"
              type="number"
              min={1}
              max={4096}
              value={settings.maxTokens}
              onChange={(event) =>
                handleFieldChange("maxTokens", Number(event.target.value))
              }
            />
          </label>

          <label className="settings-panel__field">
            <span className="settings-panel__label">System Prompt</span>
            <textarea
              className="settings-panel__textarea"
              rows={4}
              value={settings.systemPrompt}
              onChange={(event) =>
                handleFieldChange("systemPrompt", event.target.value)
              }
            />
          </label>
        </div>

        <footer className="settings-panel__footer">
          <button
            type="button"
            className="settings-panel__secondary"
            onClick={handleReset}
          >
            Сбросить
          </button>
          <button
            type="button"
            className="settings-panel__primary"
            onClick={onClose}
          >
            Сохранить
          </button>
        </footer>
      </div>
    </div>
  );
};

