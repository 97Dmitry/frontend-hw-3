import { useEffect, useState, type ChangeEvent, type MouseEvent } from "react";
import type { ChatSettings, ModelId } from "../../types";

const MODELS: ModelId[] = ["GigaChat-2", "GigaChat-2-Pro", "GigaChat-2-Max"];

export interface SettingsPanelProps {
  isOpen: boolean;
  settings: ChatSettings;
  onClose: () => void;
  onReset: () => void;
  onSave: (settings: ChatSettings) => void;
}

export const SettingsPanel = ({
  isOpen,
  settings,
  onClose,
  onReset,
  onSave
}: SettingsPanelProps) => {
  const [draftSettings, setDraftSettings] = useState<ChatSettings>(settings);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  const handleFieldChange = <K extends keyof ChatSettings>(
    key: K,
    value: ChatSettings[K]
  ) => {
    setDraftSettings((currentSettings) => ({
      ...currentSettings,
      [key]: value
    }));
  };

  const handleReset = () => {
    onReset();
  };

  const handleSave = () => {
    onSave(draftSettings);
    onClose();
  };

  const handlePanelClick = (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
  };

  const handleModelChange = (event: ChangeEvent<HTMLSelectElement>) => {
    handleFieldChange("model", event.target.value as ModelId);
  };

  const handleTemperatureChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleFieldChange("temperature", Number(event.target.value));
  };

  const handleTopPChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleFieldChange("topP", Number(event.target.value));
  };

  const handleMaxTokensChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleFieldChange("maxTokens", Number(event.target.value));
  };

  const handleSystemPromptChange = (
    event: ChangeEvent<HTMLTextAreaElement>
  ) => {
    handleFieldChange("systemPrompt", event.target.value);
  };

  if (!isOpen) return null;

  return (
    <div className="settings-overlay" onClick={onClose}>
      <div className="settings-panel" onClick={handlePanelClick}>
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
              value={draftSettings.model}
              onChange={handleModelChange}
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
              Temperature ({draftSettings.temperature.toFixed(2)})
            </span>
            <input
              type="range"
              min={0}
              max={2}
              step={0.01}
              value={draftSettings.temperature}
              onChange={handleTemperatureChange}
            />
          </label>

          <label className="settings-panel__field">
            <span className="settings-panel__label">
              Top-P ({draftSettings.topP.toFixed(2)})
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={draftSettings.topP}
              onChange={handleTopPChange}
            />
          </label>

          <label className="settings-panel__field">
            <span className="settings-panel__label">Max Tokens</span>
            <input
              className="settings-panel__input"
              type="number"
              min={1}
              max={8192}
              value={draftSettings.maxTokens}
              onChange={handleMaxTokensChange}
            />
          </label>

          <label className="settings-panel__field">
            <span className="settings-panel__label">System Prompt</span>
            <textarea
              className="settings-panel__textarea"
              rows={4}
              value={draftSettings.systemPrompt}
              onChange={handleSystemPromptChange}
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
            onClick={handleSave}
          >
            Сохранить
          </button>
        </footer>
      </div>
    </div>
  );
};
