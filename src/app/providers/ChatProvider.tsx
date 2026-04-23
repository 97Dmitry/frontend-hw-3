import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef
} from "react";
import {
  createChatCompletion,
  requestAccessToken,
  streamChatCompletion,
  uploadFile,
  type RequestMessage
} from "../../api/gigachat";
import type { ImageAttachment } from "../../types";
import { deleteImages, loadImages } from "../../utils/imageDb";
import {
  CHAT_ACTION_TYPES,
  type Chat,
  type ChatAction,
  type ChatAuthState,
  type ChatSettings,
  type ChatState,
  type GigaChatScope
} from "../../types";
import type { Message } from "../../types/message";
import { loadChatState, saveChatState } from "../../utils/storage";

const DATE_TIME_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  hour: "2-digit",
  minute: "2-digit"
};
const SEED_CHAT_IDS = {
  architecture: "chat-1",
  storage: "chat-2",
  empty: "chat-3"
} as const;
const SEED_MESSAGE_IDS = {
  architectureUser: "seed-m1",
  architectureAssistant: "seed-m2",
  storageUser: "seed-m3",
  storageAssistant: "seed-m4"
} as const;
const DEFAULT_ACTIVE_CHAT_ID = SEED_CHAT_IDS.architecture;

const DEFAULT_SETTINGS: ChatSettings = {
  model: "GigaChat-2",
  temperature: 0.7,
  topP: 0.9,
  maxTokens: 1024,
  systemPrompt: "Ты дружелюбный и полезный ассистент GigaChat."
};

const StateContext = createContext<ChatState | null>(null);

interface ChatActions {
  authenticate: (authorizationKey: string, scope: GigaChatScope) => void;
  clearError: () => void;
  createChat: () => string;
  deleteChat: (chatId: string) => void;
  renameChat: (chatId: string, title: string) => void;
  resetSettings: () => void;
  selectChat: (chatId: string | null) => void;
  sendMessage: (chatId: string, content: string, attachment?: ImageAttachment) => Promise<void>;
  stopGeneration: () => void;
  updateSettings: (settings: ChatSettings) => void;
}

const ActionsContext = createContext<ChatActions | null>(null);
const MISSING_CREDENTIALS_ERROR =
  "Введите credentials GigaChat перед отправкой сообщения.";
const GIGACHAT_REQUEST_ERROR = "Не удалось получить ответ от GigaChat.";
const CHAT_STATE_CONTEXT_ERROR =
  "useChatState must be used within ChatProvider.";
const CHAT_ACTIONS_CONTEXT_ERROR =
  "useChatActions must be used within ChatProvider.";

const getInitialAuthState = (): ChatAuthState => ({
  authorizationKey: import.meta.env.VITE_GIGACHAT_AUTH_KEY ?? "",
  scope:
    (import.meta.env.VITE_GIGACHAT_SCOPE as GigaChatScope | undefined) ??
    "GIGACHAT_API_PERS",
  accessToken: null,
  tokenExpiresAt: null
});

const formatMessageTime = (isoString: string) =>
  new Intl.DateTimeFormat("ru-RU", DATE_TIME_FORMAT_OPTIONS).format(
    new Date(isoString)
  );

const normalizeText = (value: string) =>
  value.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();

const truncateText = (value: string, maxLength: number) => {
  const normalized = normalizeText(value);
  if (!normalized) return "";
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 1).trimEnd()}…`;
};

const generateChatTitle = (value: string, nextIndex: number) => {
  const normalized = normalizeText(value);
  if (normalized.length >= 4) {
    return truncateText(normalized, 38);
  }

  return nextIndex === 1 ? "Новый чат" : `Диалог ${nextIndex}`;
};

const getLastPreview = (messages: Message[]) => {
  const previewSource = [...messages]
    .reverse()
    .find((message) => normalizeText(message.content).length > 0);

  return truncateText(previewSource?.content ?? "", 54);
};

const sortChats = (chats: Chat[]) =>
  [...chats].sort(
    (left, right) =>
      new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime()
  );

const SEED_MESSAGES: Record<string, Message[]> = {
  [SEED_CHAT_IDS.architecture]: [
    {
      id: SEED_MESSAGE_IDS.architectureUser,
      role: "user",
      content:
        "Привет! Помоги разобрать архитектуру чат-приложения на React и TypeScript.",
      timestamp: "10:20",
      status: "done"
    },
    {
      id: SEED_MESSAGE_IDS.architectureAssistant,
      role: "assistant",
      content:
        "Начни с разбиения на слои: глобальный стор, роутинг, API-клиент и изолированные UI-компоненты.",
      timestamp: "10:21",
      status: "done"
    }
  ],
  [SEED_CHAT_IDS.storage]: [
    {
      id: SEED_MESSAGE_IDS.storageUser,
      role: "user",
      content: "Как лучше организовать сохранение чатов в localStorage?",
      timestamp: "09:48",
      status: "done"
    },
    {
      id: SEED_MESSAGE_IDS.storageAssistant,
      role: "assistant",
      content:
        "Сохраняй только сериализуемую часть состояния и обязательно оборачивай JSON.parse в try/catch.",
      timestamp: "09:49",
      status: "done"
    }
  ],
  [SEED_CHAT_IDS.empty]: []
};

const SEED_CHATS: Chat[] = [
  {
    id: SEED_CHAT_IDS.architecture,
    title: "Архитектура React-чата",
    titleSource: "manual",
    createdAt: "2026-03-13T10:20:00.000Z",
    updatedAt: "2026-03-13T10:21:00.000Z",
    lastMessagePreview: getLastPreview(SEED_MESSAGES[SEED_CHAT_IDS.architecture])
  },
  {
    id: SEED_CHAT_IDS.storage,
    title: "LocalStorage и hydration",
    titleSource: "manual",
    createdAt: "2026-03-13T09:48:00.000Z",
    updatedAt: "2026-03-13T09:49:00.000Z",
    lastMessagePreview: getLastPreview(SEED_MESSAGES[SEED_CHAT_IDS.storage])
  },
  {
    id: SEED_CHAT_IDS.empty,
    title: "Новый чат",
    titleSource: "auto",
    createdAt: "2026-03-13T08:30:00.000Z",
    updatedAt: "2026-03-13T08:30:00.000Z",
    lastMessagePreview: ""
  }
];

const getSeedState = (): ChatState => ({
  chats: sortChats(SEED_CHATS),
  messagesByChatId: SEED_MESSAGES,
  activeChatId: DEFAULT_ACTIVE_CHAT_ID,
  isLoading: false,
  error: null,
  settings: DEFAULT_SETTINGS,
  auth: getInitialAuthState()
});

const hydrateInitialState = (): ChatState => {
  const seedState = getSeedState();
  const persisted = loadChatState();
  if (!persisted) {
    return seedState;
  }

  const persistedActiveChatId =
    persisted.activeChatId &&
    persisted.chats.some((chat) => chat.id === persisted.activeChatId)
      ? persisted.activeChatId
      : persisted.chats[0]?.id ?? null;

  return {
    ...seedState,
    chats: sortChats(persisted.chats),
    messagesByChatId: persisted.messagesByChatId,
    activeChatId: persistedActiveChatId,
    settings: persisted.settings,
    auth: getInitialAuthState()
  };
};

const updateChatMetadata = (
  chat: Chat,
  messages: Message[],
  updatedAt: string,
  nextTitle?: string
): Chat => ({
  ...chat,
  title: nextTitle ?? chat.title,
  titleSource: nextTitle ? "auto" : chat.titleSource,
  updatedAt,
  lastMessagePreview: getLastPreview(messages)
});

const chatReducer = (state: ChatState, action: ChatAction): ChatState => {
  switch (action.type) {
    case CHAT_ACTION_TYPES.hydrateState: {
      const activeChatId =
        action.payload.activeChatId &&
        action.payload.chats.some((chat) => chat.id === action.payload.activeChatId)
          ? action.payload.activeChatId
          : action.payload.chats[0]?.id ?? null;

      return {
        ...state,
        chats: sortChats(action.payload.chats),
        messagesByChatId: action.payload.messagesByChatId,
        activeChatId,
        settings: action.payload.settings
      };
    }

    case CHAT_ACTION_TYPES.hydrateImages: {
      const nextMessagesByChatId = { ...state.messagesByChatId };
      for (const [chatId, messages] of Object.entries(nextMessagesByChatId)) {
        nextMessagesByChatId[chatId] = messages.map((msg) =>
          action.payload[msg.id]
            ? { ...msg, imageDataUrl: action.payload[msg.id] }
            : msg
        );
      }
      return { ...state, messagesByChatId: nextMessagesByChatId };
    }

    case CHAT_ACTION_TYPES.setMessageAttachments: {
      const messages = state.messagesByChatId[action.payload.chatId] ?? [];
      return {
        ...state,
        messagesByChatId: {
          ...state.messagesByChatId,
          [action.payload.chatId]: messages.map((msg) =>
            msg.id === action.payload.messageId
              ? { ...msg, attachments: action.payload.attachments }
              : msg
          )
        }
      };
    }

    case CHAT_ACTION_TYPES.setActiveChat:
      return {
        ...state,
        activeChatId: action.payload
      };

    case CHAT_ACTION_TYPES.createChat:
      return {
        ...state,
        chats: sortChats([action.payload, ...state.chats]),
        messagesByChatId: {
          ...state.messagesByChatId,
          [action.payload.id]: []
        },
        activeChatId: action.payload.id
      };

    case CHAT_ACTION_TYPES.renameChat:
      return {
        ...state,
        chats: state.chats.map((chat) =>
          chat.id === action.payload.chatId
            ? {
                ...chat,
                title: action.payload.title,
                titleSource: "manual"
              }
            : chat
        )
      };

    case CHAT_ACTION_TYPES.deleteChat: {
      const nextMessagesByChatId = { ...state.messagesByChatId };
      delete nextMessagesByChatId[action.payload.chatId];

      const remainingChats = sortChats(
        state.chats.filter((chat) => chat.id !== action.payload.chatId)
      );

      return {
        ...state,
        chats: remainingChats,
        messagesByChatId: nextMessagesByChatId,
        activeChatId:
          state.activeChatId === action.payload.chatId
            ? remainingChats[0]?.id ?? null
            : state.activeChatId
      };
    }

    case CHAT_ACTION_TYPES.setLoading:
      return {
        ...state,
        isLoading: action.payload
      };

    case CHAT_ACTION_TYPES.setError:
      return {
        ...state,
        error: action.payload
      };

    case CHAT_ACTION_TYPES.setAuth:
      return {
        ...state,
        auth: action.payload
      };

    case CHAT_ACTION_TYPES.setAuthToken:
      return {
        ...state,
        auth: {
          ...state.auth,
          accessToken: action.payload.accessToken,
          tokenExpiresAt: action.payload.tokenExpiresAt
        }
      };

    case CHAT_ACTION_TYPES.updateSettings:
      return {
        ...state,
        settings: action.payload
      };

    case CHAT_ACTION_TYPES.addMessage: {
      const currentMessages = state.messagesByChatId[action.payload.chatId] ?? [];
      const nextMessages = [...currentMessages, action.payload.message];
      const nextChats = state.chats.map((chat) =>
        chat.id === action.payload.chatId
          ? updateChatMetadata(
              chat,
              nextMessages,
              action.payload.updatedAt,
              action.payload.nextTitle
            )
          : chat
      );

      return {
        ...state,
        chats: sortChats(nextChats),
        messagesByChatId: {
          ...state.messagesByChatId,
          [action.payload.chatId]: nextMessages
        }
      };
    }

    case CHAT_ACTION_TYPES.appendMessageChunk: {
      const currentMessages = state.messagesByChatId[action.payload.chatId] ?? [];
      const nextMessages = currentMessages.map((message) =>
        message.id === action.payload.messageId
          ? {
              ...message,
              content: `${message.content}${action.payload.chunk}`,
              status: "streaming" as const
            }
          : message
      );

      return {
        ...state,
        chats: sortChats(
          state.chats.map((chat) =>
            chat.id === action.payload.chatId
              ? updateChatMetadata(chat, nextMessages, action.payload.updatedAt)
              : chat
          )
        ),
        messagesByChatId: {
          ...state.messagesByChatId,
          [action.payload.chatId]: nextMessages
        }
      };
    }

    case CHAT_ACTION_TYPES.replaceMessageContent: {
      const currentMessages = state.messagesByChatId[action.payload.chatId] ?? [];
      const nextMessages = currentMessages.map((message) =>
        message.id === action.payload.messageId
          ? {
              ...message,
              content: action.payload.content
            }
          : message
      );

      return {
        ...state,
        chats: sortChats(
          state.chats.map((chat) =>
            chat.id === action.payload.chatId
              ? updateChatMetadata(chat, nextMessages, action.payload.updatedAt)
              : chat
          )
        ),
        messagesByChatId: {
          ...state.messagesByChatId,
          [action.payload.chatId]: nextMessages
        }
      };
    }

    case CHAT_ACTION_TYPES.finalizeMessage: {
      const currentMessages = state.messagesByChatId[action.payload.chatId] ?? [];
      const nextMessages = currentMessages.map((message) =>
        message.id === action.payload.messageId
          ? {
              ...message,
              status: "done" as const
            }
          : message
      );

      return {
        ...state,
        messagesByChatId: {
          ...state.messagesByChatId,
          [action.payload.chatId]: nextMessages
        }
      };
    }

    case CHAT_ACTION_TYPES.removeMessage: {
      const currentMessages = state.messagesByChatId[action.payload.chatId] ?? [];
      const nextMessages = currentMessages.filter(
        (message) => message.id !== action.payload.messageId
      );

      return {
        ...state,
        chats: sortChats(
          state.chats.map((chat) =>
            chat.id === action.payload.chatId
              ? updateChatMetadata(chat, nextMessages, chat.updatedAt)
              : chat
          )
        ),
        messagesByChatId: {
          ...state.messagesByChatId,
          [action.payload.chatId]: nextMessages
        }
      };
    }

    default:
      return state;
  }
};

const buildRequestMessages = (
  messages: Message[],
  settings: ChatSettings
): RequestMessage[] => {
  const requestMessages: RequestMessage[] = [];

  if (normalizeText(settings.systemPrompt)) {
    requestMessages.push({
      role: "system",
      content: settings.systemPrompt
    });
  }

  for (const message of messages) {
    if (!normalizeText(message.content) && !message.attachments?.length) continue;

    const reqMsg: RequestMessage = {
      role: message.role,
      content: message.content
    };
    if (message.attachments?.length) {
      reqMsg.attachments = message.attachments;
    }
    requestMessages.push(reqMsg);
  }

  return requestMessages;
};

export const ChatProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(chatReducer, undefined, hydrateInitialState);
  const stateRef = useRef(state);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const messageIds = Object.values(stateRef.current.messagesByChatId)
      .flat()
      .filter((msg) => msg.attachments?.length)
      .map((msg) => msg.id);

    if (messageIds.length === 0) return;

    loadImages(messageIds)
      .then((images) => {
        if (Object.keys(images).length > 0) {
          dispatch({ type: CHAT_ACTION_TYPES.hydrateImages, payload: images });
        }
      })
      .catch(() => {
        // IndexedDB недоступен (приватный режим) — изображения не восстановятся
      });
  }, []); // stateRef стабилен, deps не нужны

  useEffect(() => {
    saveChatState({
      chats: state.chats,
      messagesByChatId: state.messagesByChatId,
      activeChatId: state.activeChatId,
      settings: state.settings
    });
  }, [state.activeChatId, state.chats, state.messagesByChatId, state.settings]);

  const actions = useMemo<ChatActions>(
    () => ({
      authenticate: (authorizationKey, scope) => {
        dispatch({
          type: CHAT_ACTION_TYPES.setAuth,
          payload: {
            authorizationKey: authorizationKey.trim(),
            scope,
            accessToken: null,
            tokenExpiresAt: null
          }
        });
        dispatch({ type: CHAT_ACTION_TYPES.setError, payload: null });
      },

      clearError: () => {
        dispatch({ type: CHAT_ACTION_TYPES.setError, payload: null });
      },

      createChat: () => {
        const now = new Date().toISOString();
        const chat: Chat = {
          id: crypto.randomUUID(),
          title: "Новый чат",
          titleSource: "auto",
          createdAt: now,
          updatedAt: now,
          lastMessagePreview: ""
        };

        dispatch({ type: CHAT_ACTION_TYPES.createChat, payload: chat });
        return chat.id;
      },

      deleteChat: (chatId) => {
        if (stateRef.current.activeChatId === chatId) {
          abortControllerRef.current?.abort();
        }

        const imageMessageIds = (stateRef.current.messagesByChatId[chatId] ?? [])
          .filter((msg) => msg.attachments?.length)
          .map((msg) => msg.id);
        void deleteImages(imageMessageIds);

        dispatch({
          type: CHAT_ACTION_TYPES.deleteChat,
          payload: { chatId }
        });
      },

      renameChat: (chatId, title) => {
        const nextTitle = normalizeText(title);
        if (!nextTitle) return;

        dispatch({
          type: CHAT_ACTION_TYPES.renameChat,
          payload: {
            chatId,
            title: nextTitle
          }
        });
      },

      resetSettings: () => {
        dispatch({
          type: CHAT_ACTION_TYPES.updateSettings,
          payload: DEFAULT_SETTINGS
        });
      },

      selectChat: (chatId) => {
        dispatch({ type: CHAT_ACTION_TYPES.setActiveChat, payload: chatId });
      },

      sendMessage: async (chatId, content, attachment) => {
        const trimmedContent = normalizeText(content);
        if (!trimmedContent && !attachment) return;
        if (stateRef.current.isLoading) return;

        const currentState = stateRef.current;
        const currentChat = currentState.chats.find((chat) => chat.id === chatId);
        if (!currentChat) return;

        const authorizationKey = currentState.auth.authorizationKey.trim();
        if (!authorizationKey) {
          dispatch({
            type: CHAT_ACTION_TYPES.setError,
            payload: MISSING_CREDENTIALS_ERROR
          });
          return;
        }

        const nowIso = new Date().toISOString();
        let userMessage: Message = {
          id: crypto.randomUUID(),
          role: "user",
          content: trimmedContent,
          timestamp: formatMessageTime(nowIso),
          status: "done",
          ...(attachment ? { imageDataUrl: attachment.dataUrl } : {})
        };
        const assistantMessageId = crypto.randomUUID();
        const assistantPlaceholder: Message = {
          id: assistantMessageId,
          role: "assistant",
          content: "",
          timestamp: formatMessageTime(nowIso),
          status: "streaming"
        };
        const existingMessages = currentState.messagesByChatId[chatId] ?? [];
        const titleSource = trimmedContent || (attachment ? "Изображение" : "");
        const autoTitle =
          currentChat.titleSource === "auto" &&
          existingMessages.length === 0
            ? generateChatTitle(titleSource, currentState.chats.length)
            : undefined;

        dispatch({ type: CHAT_ACTION_TYPES.setError, payload: null });
        dispatch({ type: CHAT_ACTION_TYPES.setLoading, payload: true });
        dispatch({
          type: CHAT_ACTION_TYPES.addMessage,
          payload: {
            chatId,
            message: userMessage,
            updatedAt: nowIso,
            nextTitle: autoTitle
          }
        });
        dispatch({
          type: CHAT_ACTION_TYPES.addMessage,
          payload: {
            chatId,
            message: assistantPlaceholder,
            updatedAt: nowIso
          }
        });

        const controller = new AbortController();
        abortControllerRef.current = controller;
        const chatStillExists = () =>
          stateRef.current.chats.some((chat) => chat.id === chatId);

        const ensureAccessToken = async () => {
          const { auth } = stateRef.current;
          if (
            auth.accessToken &&
            auth.tokenExpiresAt &&
            auth.tokenExpiresAt - Date.now() > 60_000
          ) {
            return auth.accessToken;
          }

          const token = await requestAccessToken({
            authorizationKey: auth.authorizationKey,
            scope: auth.scope
          });

          dispatch({
            type: CHAT_ACTION_TYPES.setAuthToken,
            payload: token
          });

          return token.accessToken;
        };

        let receivedChunk = false;

        try {
          const accessToken = await ensureAccessToken();

          if (attachment) {
            const fileId = await uploadFile(accessToken, attachment.file, controller.signal);
            dispatch({
              type: CHAT_ACTION_TYPES.setMessageAttachments,
              payload: { chatId, messageId: userMessage.id, attachments: [fileId] }
            });
            userMessage = { ...userMessage, attachments: [fileId] };
          }

          const requestMessages = buildRequestMessages(
            [...existingMessages, userMessage],
            currentState.settings
          );

          try {
            await streamChatCompletion({
              accessToken,
              messages: requestMessages,
              settings: currentState.settings,
              signal: controller.signal,
              onChunk: (chunk) => {
                if (!chunk || !chatStillExists()) return;

                receivedChunk = true;
                dispatch({
                  type: CHAT_ACTION_TYPES.appendMessageChunk,
                  payload: {
                    chatId,
                    messageId: assistantMessageId,
                    chunk,
                    updatedAt: new Date().toISOString()
                  }
                });
              }
            });

            dispatch({
              type: CHAT_ACTION_TYPES.finalizeMessage,
              payload: {
                chatId,
                messageId: assistantMessageId
              }
            });
          } catch (streamError) {
            if (controller.signal.aborted) {
              throw streamError;
            }

            if (!receivedChunk) {
              const responseContent = await createChatCompletion({
                accessToken,
                messages: requestMessages,
                settings: currentState.settings,
                signal: controller.signal
              });

              if (chatStillExists()) {
                dispatch({
                  type: CHAT_ACTION_TYPES.replaceMessageContent,
                  payload: {
                    chatId,
                    messageId: assistantMessageId,
                    content: responseContent,
                    updatedAt: new Date().toISOString()
                  }
                });
                dispatch({
                  type: CHAT_ACTION_TYPES.finalizeMessage,
                  payload: {
                    chatId,
                    messageId: assistantMessageId
                  }
                });
              }

              return;
            }

            throw streamError;
          }
        } catch (error) {
          if (!chatStillExists()) {
            return;
          }

          const assistantMessage = (
            stateRef.current.messagesByChatId[chatId] ?? []
          ).find((message) => message.id === assistantMessageId);

          if (controller.signal.aborted) {
            if (!normalizeText(assistantMessage?.content ?? "")) {
              dispatch({
                type: CHAT_ACTION_TYPES.removeMessage,
                payload: {
                  chatId,
                  messageId: assistantMessageId
                }
              });
            } else {
              dispatch({
                type: CHAT_ACTION_TYPES.finalizeMessage,
                payload: {
                  chatId,
                  messageId: assistantMessageId
                }
              });
            }

            return;
          }

          if (!normalizeText(assistantMessage?.content ?? "")) {
            dispatch({
              type: CHAT_ACTION_TYPES.removeMessage,
              payload: {
                chatId,
                messageId: assistantMessageId
              }
            });
          } else {
            dispatch({
              type: CHAT_ACTION_TYPES.finalizeMessage,
              payload: {
                chatId,
                messageId: assistantMessageId
              }
            });
          }

          dispatch({
            type: CHAT_ACTION_TYPES.setError,
            payload:
              error instanceof Error
                ? error.message
                : GIGACHAT_REQUEST_ERROR
          });
        } finally {
          if (abortControllerRef.current === controller) {
            abortControllerRef.current = null;
          }

          dispatch({ type: CHAT_ACTION_TYPES.setLoading, payload: false });
        }
      },

      stopGeneration: () => {
        abortControllerRef.current?.abort();
      },

      updateSettings: (settings) => {
        dispatch({
          type: CHAT_ACTION_TYPES.updateSettings,
          payload: settings
        });
      }
    }),
    []
  );

  return (
    <StateContext.Provider value={state}>
      <ActionsContext.Provider value={actions}>
        {children}
      </ActionsContext.Provider>
    </StateContext.Provider>
  );
};

export const useChatState = () => {
  const context = useContext(StateContext);
  if (!context) {
    throw new Error(CHAT_STATE_CONTEXT_ERROR);
  }

  return context;
};

export const useChatActions = () => {
  const context = useContext(ActionsContext);
  if (!context) {
    throw new Error(CHAT_ACTIONS_CONTEXT_ERROR);
  }

  return context;
};
