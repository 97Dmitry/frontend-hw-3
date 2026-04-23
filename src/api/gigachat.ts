import type { ChatSettings, GigaChatScope } from "../types";
import type { Message, MessageRole } from "../types/message";

const AUTH_BASE_URL =
  import.meta.env.VITE_GIGACHAT_AUTH_BASE_URL ??
  (import.meta.env.DEV
    ? "/api/gigachat-auth"
    : "https://ngw.devices.sberbank.ru:9443");

const API_BASE_URL =
  import.meta.env.VITE_GIGACHAT_API_BASE_URL ??
  (import.meta.env.DEV
    ? "/api/gigachat"
    : "https://gigachat.devices.sberbank.ru");

export interface AccessTokenResponse {
  accessToken: string;
  tokenExpiresAt: number;
}

export type RequestMessage = Pick<Message, "role" | "content"> & { attachments?: string[] };

export interface CompletionRequestParams {
  accessToken: string;
  messages: RequestMessage[];
  settings: ChatSettings;
  signal?: AbortSignal;
}

export interface StreamCompletionParams extends CompletionRequestParams {
  onChunk: (chunk: string) => void;
}

interface GigaChatCompletionResponse {
  choices?: Array<{
    message?: {
      role?: MessageRole;
      content?: string;
    };
    delta?: {
      role?: MessageRole;
      content?: string;
    };
    finish_reason?: string | null;
  }>;
}

const getErrorMessage = async (response: Response) => {
  try {
    const payload = (await response.json()) as {
      message?: string;
      detail?: string;
      error_description?: string;
    };

    return (
      payload.message ||
      payload.detail ||
      payload.error_description ||
      `Ошибка API: ${response.status}`
    );
  } catch {
    return `Ошибка API: ${response.status}`;
  }
};

const normalizeExpiry = (expiresAt: number) =>
  expiresAt < 1_000_000_000_000 ? expiresAt * 1000 : expiresAt;

const extractAssistantContent = (payload: GigaChatCompletionResponse) =>
  payload.choices?.[0]?.message?.content ??
  payload.choices?.[0]?.delta?.content ??
  "";

const createCompletionBody = (
  messages: RequestMessage[],
  settings: ChatSettings,
  stream: boolean
) =>
  JSON.stringify({
    model: settings.model,
    messages: messages.map(({ role, content, attachments }) => {
      const msg: Record<string, unknown> = { role, content };
      if (attachments && attachments.length > 0) {
        msg.attachments = attachments;
      }
      return msg;
    }),
    temperature: settings.temperature,
    top_p: settings.topP,
    max_tokens: settings.maxTokens,
    stream
  });

export const uploadFile = async (
  accessToken: string,
  file: File,
  signal?: AbortSignal
): Promise<string> => {
  const body = new FormData();
  body.append("file", file, file.name);
  body.append("purpose", "general");

  const response = await fetch(`${API_BASE_URL}/api/v1/files`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json"
    },
    body,
    signal
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  const payload = (await response.json()) as { id?: string };
  if (!payload.id) {
    throw new Error("GigaChat не вернул ID загруженного файла.");
  }

  return payload.id;
};

export const requestAccessToken = async ({
  authorizationKey,
  scope
}: {
  authorizationKey: string;
  scope: GigaChatScope;
}): Promise<AccessTokenResponse> => {
  const response = await fetch(`${AUTH_BASE_URL}/api/v2/oauth`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${authorizationKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
      RqUID: crypto.randomUUID()
    },
    body: new URLSearchParams({ scope })
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  const payload = (await response.json()) as {
    access_token?: string;
    expires_at?: number | string;
  };

  const expiresAt = Number(payload.expires_at);

  if (!payload.access_token || Number.isNaN(expiresAt)) {
    throw new Error("GigaChat не вернул access token.");
  }

  return {
    accessToken: payload.access_token,
    tokenExpiresAt: normalizeExpiry(expiresAt)
  };
};

export const createChatCompletion = async ({
  accessToken,
  messages,
  settings,
  signal
}: CompletionRequestParams) => {
  const response = await fetch(`${API_BASE_URL}/api/v1/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: createCompletionBody(messages, settings, false),
    signal
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  const payload = (await response.json()) as GigaChatCompletionResponse;
  return extractAssistantContent(payload);
};

export const streamChatCompletion = async ({
  accessToken,
  messages,
  settings,
  signal,
  onChunk
}: StreamCompletionParams) => {
  const response = await fetch(`${API_BASE_URL}/api/v1/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      Accept: "text/event-stream"
    },
    body: createCompletionBody(messages, settings, true),
    signal
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    const payload = (await response.json()) as GigaChatCompletionResponse;
    const content = extractAssistantContent(payload);
    if (content) {
      onChunk(content);
    }
    return;
  }

  if (!response.body) {
    throw new Error("Streaming недоступен: пустой response body.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split(/\r?\n\r?\n/);
    buffer = events.pop() ?? "";

    for (const rawEvent of events) {
      const event = rawEvent.trim();
      if (!event || !event.startsWith("data:")) continue;

      const payload = event.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;

      const chunkData = JSON.parse(payload) as GigaChatCompletionResponse;
      const chunk = extractAssistantContent(chunkData);
      if (chunk) {
        onChunk(chunk);
      }
    }
  }
};
