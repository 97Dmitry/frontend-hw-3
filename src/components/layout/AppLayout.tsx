import { useState, type MouseEvent } from "react";
import { ChatWindow } from "../chat/ChatWindow";
import { Sidebar } from "../sidebar/Sidebar";
import { Toggle } from "../ui/Toggle";
import type { Theme } from "../../types";

export interface AppLayoutProps {
  theme: Theme;
  onToggleTheme: () => void;
}

export const AppLayout = ({ theme, onToggleTheme }: AppLayoutProps) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleCloseSidebar = () => {
    setIsSidebarOpen(false);
  };

  const handleOpenSidebar = () => {
    setIsSidebarOpen(true);
  };

  const handleSidebarSheetClick = (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
  };

  return (
    <div className="app-layout">
      <div className="app-layout__sidebar-desktop">
        <Sidebar onNavigate={handleCloseSidebar} />
      </div>

      <div className="app-layout__main">
        <header className="app-layout__header">
          <button
            className="app-layout__burger"
            type="button"
            aria-label="Открыть список чатов"
            onClick={handleOpenSidebar}
          >
            <span />
            <span />
            <span />
          </button>
          <div className="app-layout__title">
            <span className="app-layout__logo">GigaChat</span>
            <span className="app-layout__subtitle">
              Глобальный стор, роутинг и реальный API
            </span>
          </div>
          <div className="app-layout__theme-toggle">
            <Toggle
              checked={theme === "light"}
              onChange={onToggleTheme}
              label={theme === "light" ? "Светлая" : "Тёмная"}
              aria-label="Переключить тему"
            />
          </div>
        </header>

        <ChatWindow />
      </div>

      {isSidebarOpen && (
        <div className="app-layout__sidebar-overlay" onClick={handleCloseSidebar}>
          <div
            className="app-layout__sidebar-sheet"
            onClick={handleSidebarSheetClick}
          >
            <Sidebar onNavigate={handleCloseSidebar} />
          </div>
        </div>
      )}
    </div>
  );
};
