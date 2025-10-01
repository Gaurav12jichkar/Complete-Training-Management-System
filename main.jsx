import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { UserProvider } from "./context/userContext.jsx";
import { ThemeProvider } from "./context/ThemeContext";
import { LogoProvider } from "./context/logoContext";



ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <LogoProvider>
      <ThemeProvider>
        <UserProvider>
            <App />
        </UserProvider>
      </ThemeProvider>
    </LogoProvider>

  </React.StrictMode>
);
