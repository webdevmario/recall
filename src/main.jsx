import React from "react";
import ReactDOM from "react-dom/client";
import App from "./components/App.jsx";
import ErrorScreen from "./components/ErrorScreen.jsx";
import "./styles/index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorScreen>
      <App />
    </ErrorScreen>
  </React.StrictMode>,
);
