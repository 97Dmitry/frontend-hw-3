import { useEffect, useState } from "react";
import { BrowserRouter } from "react-router-dom";
import { ChatProvider } from "./app/providers/ChatProvider";
import { AppRoutes } from "./app/router/routes";
import type { Theme } from "./types";
import { loadTheme, saveTheme } from "./utils/storage";

function App() {
  const [theme, setTheme] = useState<Theme>(() => loadTheme());

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"));
  };

  return (
    <ChatProvider>
      <BrowserRouter>
        <div className="app-shell">
          <AppRoutes theme={theme} onToggleTheme={handleToggleTheme} />
        </div>
      </BrowserRouter>
    </ChatProvider>
  );
}

export default App;
