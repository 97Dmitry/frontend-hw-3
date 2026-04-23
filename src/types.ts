import type { Message } from "./types/message";

export type ChatTitleSource = "auto" | "manual";

export interface ImageAttachment {
  file: File;
  dataUrl: string;
}
export type Theme = "light" | "dark";
export type GigaChatScope =
  | "GIGACHAT_API_PERS"
  | "GIGACHAT_API_B2B"
  | "GIGACHAT_API_CORP";

export interface Chat {
  id: string;
  title: string;
  titleSource: ChatTitleSource;
  createdAt: string;
  updatedAt: string;
  lastMessagePreview: string;
}

export type ModelId = "GigaChat-2" | "GigaChat-2-Pro" | "GigaChat-2-Max";

export interface ChatSettings {
  model: ModelId;
  temperature: number;
  topP: number;
  maxTokens: number;
  systemPrompt: string;
}

export interface ChatAuthState {
  authorizationKey: string;
  scope: GigaChatScope;
  accessToken: string | null;
  tokenExpiresAt: number | null;
}

export interface ChatState {
  chats: Chat[];
  messagesByChatId: Record<string, Message[]>;
  activeChatId: string | null;
  isLoading: boolean;
  error: string | null;
  settings: ChatSettings;
  auth: ChatAuthState;
}

export const CHAT_ACTION_TYPES = {
  hydrateState: "HYDRATE_STATE",
  hydrateImages: "HYDRATE_IMAGES",
  setMessageAttachments: "SET_MESSAGE_ATTACHMENTS",
  setActiveChat: "SET_ACTIVE_CHAT",
  createChat: "CREATE_CHAT",
  renameChat: "RENAME_CHAT",
  deleteChat: "DELETE_CHAT",
  setLoading: "SET_LOADING",
  setError: "SET_ERROR",
  setAuth: "SET_AUTH",
  setAuthToken: "SET_AUTH_TOKEN",
  updateSettings: "UPDATE_SETTINGS",
  addMessage: "ADD_MESSAGE",
  appendMessageChunk: "APPEND_MESSAGE_CHUNK",
  replaceMessageContent: "REPLACE_MESSAGE_CONTENT",
  finalizeMessage: "FINALIZE_MESSAGE",
  removeMessage: "REMOVE_MESSAGE"
} as const;

export type ChatAction =
  | { type: typeof CHAT_ACTION_TYPES.hydrateState; payload: Pick<ChatState, "chats" | "messagesByChatId" | "activeChatId" | "settings"> }
  | { type: typeof CHAT_ACTION_TYPES.hydrateImages; payload: Record<string, string> }
  | { type: typeof CHAT_ACTION_TYPES.setMessageAttachments; payload: { chatId: string; messageId: string; attachments: string[] } }
  | { type: typeof CHAT_ACTION_TYPES.setActiveChat; payload: string | null }
  | { type: typeof CHAT_ACTION_TYPES.createChat; payload: Chat }
  | { type: typeof CHAT_ACTION_TYPES.renameChat; payload: { chatId: string; title: string } }
  | { type: typeof CHAT_ACTION_TYPES.deleteChat; payload: { chatId: string } }
  | { type: typeof CHAT_ACTION_TYPES.setLoading; payload: boolean }
  | { type: typeof CHAT_ACTION_TYPES.setError; payload: string | null }
  | { type: typeof CHAT_ACTION_TYPES.setAuth; payload: ChatAuthState }
  | { type: typeof CHAT_ACTION_TYPES.setAuthToken; payload: { accessToken: string; tokenExpiresAt: number } }
  | { type: typeof CHAT_ACTION_TYPES.updateSettings; payload: ChatSettings }
  | {
      type: typeof CHAT_ACTION_TYPES.addMessage;
      payload: {
        chatId: string;
        message: Message;
        updatedAt: string;
        nextTitle?: string;
      };
    }
  | {
      type: typeof CHAT_ACTION_TYPES.appendMessageChunk;
      payload: {
        chatId: string;
        messageId: string;
        chunk: string;
        updatedAt: string;
      };
    }
  | {
      type: typeof CHAT_ACTION_TYPES.replaceMessageContent;
      payload: {
        chatId: string;
        messageId: string;
        content: string;
        updatedAt: string;
      };
    }
  | {
      type: typeof CHAT_ACTION_TYPES.finalizeMessage;
      payload: {
        chatId: string;
        messageId: string;
      };
    }
  | {
      type: typeof CHAT_ACTION_TYPES.removeMessage;
      payload: {
        chatId: string;
        messageId: string;
      };
    };
