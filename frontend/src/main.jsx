import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import Login from "./components/Login.jsx";
import { initAuth } from "./auth";
import "./index.css";

function AuthGate() {
  const [state, setState] = useState({ ready: false, client: null, session: null });

  useEffect(() => {
    let unsubscribe = () => {};
    initAuth().then(async (client) => {
      if (!client) {
        setState({ ready: true, client: null, session: null });
        return;
      }
      const { data } = await client.auth.getSession();
      setState({ ready: true, client, session: data.session });
      const { data: sub } = client.auth.onAuthStateChange((_event, session) => {
        setState((s) => ({ ...s, session }));
      });
      unsubscribe = () => sub.subscription.unsubscribe();
    });
    return () => unsubscribe();
  }, []);

  if (!state.ready) return <div className="auth-loading" />;

  // Login desativado no servidor: app aberto (modo local/dev)
  if (!state.client) {
    if (window.location.pathname === "/" || window.location.pathname === "/login") {
      window.history.replaceState(null, "", "/overview" + window.location.search);
    }
    return <App user={null} onSignOut={null} />;
  }

  if (!state.session) {
    if (window.location.pathname !== "/login") {
      window.history.replaceState(null, "", "/login");
    }
    return <Login client={state.client} />;
  }

  if (window.location.pathname === "/" || window.location.pathname === "/login") {
    window.history.replaceState(null, "", "/overview" + window.location.search);
  }

  return (
    <App
      key={state.session.user.id}
      user={state.session.user}
      onSignOut={() => state.client.auth.signOut()}
    />
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthGate />
  </React.StrictMode>
);
