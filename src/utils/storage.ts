import type { Chat, ChatSettings, Theme } from "../types";
import type { Message } from "../types/message";
import { saveImages } from "./imageDb";

const CHAT_STORAGE_KEY = "gigachat-chat-state:v2";
const THEME_STORAGE_KEY = "gigachat-theme:v1";

interface PersistedChatState {
  chats: Chat[];
  messagesByChatId: Record<string, Message[]>;
  activeChatId: string | null;
  settings: ChatSettings;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export const loadChatState = (): PersistedChatState | null => {
  try {
    const raw = window.localStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed)) return null;
    if (!Array.isArray(parsed.chats)) return null;
    if (!isObject(parsed.messagesByChatId)) return null;
    if (!isObject(parsed.settings)) return null;

    return {
      chats: parsed.chats as Chat[],
      messagesByChatId: parsed.messagesByChatId as Record<string, Message[]>,
      activeChatId:
        typeof parsed.activeChatId === "string" ? parsed.activeChatId : null,
      settings: parsed.settings as unknown as ChatSettings
    };
  } catch {
    return null;
  }
};

export const saveChatState = (state: PersistedChatState): void => {
  const imageEntries: Array<[string, string]> = [];
  const strippedMessagesByChatId: Record<string, Message[]> = {};

  for (const [chatId, messages] of Object.entries(state.messagesByChatId)) {
    strippedMessagesByChatId[chatId] = messages.map((msg) => {
      if (msg.imageDataUrl) {
        imageEntries.push([msg.id, msg.imageDataUrl]);
        return { ...msg, imageDataUrl: undefined };
      }
      return msg;
    });
  }

  window.localStorage.setItem(
    CHAT_STORAGE_KEY,
    JSON.stringify({ ...state, messagesByChatId: strippedMessagesByChatId })
  );

  void saveImages(imageEntries).catch(() => {
    // IndexedDB недоступен — изображения не переживут перезагрузку
  });
};

export const loadTheme = (): Theme => {
  const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  return storedTheme === "light" ? "light" : "dark";
};

export const saveTheme = (theme: Theme) => {
  window.localStorage.setItem(THEME_STORAGE_KEY, theme);
};
