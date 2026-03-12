export type AuthorVariant = "user" | "assistant";

export interface Chat {
  id: string;
  title: string;
  lastMessageAt: string;
}

export interface ChatMessage {
  id: string;
  chatId: string;
  author: AuthorVariant;
  content: string;
  createdAt: string;
}

export type ModelId =
  | "GigaChat"
  | "GigaChat-Plus"
  | "GigaChat-Pro"
  | "GigaChat-Max";

export interface ChatSettings {
  model: ModelId;
  temperature: number;
  topP: number;
  maxTokens: number;
  systemPrompt: string;
}

