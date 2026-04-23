export type MessageRole = "system" | "user" | "assistant";

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  status?: "streaming" | "done";
  attachments?: string[];
  imageDataUrl?: string;
}
