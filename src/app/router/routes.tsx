import { useEffect } from "react";
import { Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { AuthForm } from "../../components/auth/AuthForm";
import { AppLayout } from "../../components/layout/AppLayout";
import type { GigaChatScope, Theme } from "../../types";
import { useChatActions, useChatState } from "../providers/ChatProvider";

interface AppRoutesProps {
  theme: Theme;
  onToggleTheme: () => void;
}

const WorkspaceRoute = ({ theme, onToggleTheme }: AppRoutesProps) => {
  const { activeChatId, auth, chats } = useChatState();
  const { authenticate, selectChat } = useChatActions();
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;

    const chatExists = chats.some((chat) => chat.id === id);
    if (!chatExists) {
      navigate("/", { replace: true });
      return;
    }

    if (activeChatId !== id) {
      selectChat(id);
    }
  }, [activeChatId, chats, id, navigate, selectChat]);

  const handleLogin = (authorizationKey: string, scope: GigaChatScope) => {
    authenticate(authorizationKey, scope);
  };

  if (!auth.authorizationKey.trim()) {
    return <AuthForm onLogin={handleLogin} />;
  }

  return <AppLayout theme={theme} onToggleTheme={onToggleTheme} />;
};

export const AppRoutes = ({ theme, onToggleTheme }: AppRoutesProps) => {
  return (
    <Routes>
      <Route
        path="/"
        element={<WorkspaceRoute theme={theme} onToggleTheme={onToggleTheme} />}
      />
      <Route
        path="/chat/:id"
        element={<WorkspaceRoute theme={theme} onToggleTheme={onToggleTheme} />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
