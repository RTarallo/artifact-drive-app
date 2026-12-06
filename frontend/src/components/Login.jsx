import React, { useState } from "react";
import { Stack } from "@phosphor-icons/react";

export default function Login({ client }) {
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  function translate(msg) {
    const m = String(msg || "");
    if (/invalid login credentials/i.test(m)) return "E-mail ou senha incorretos.";
    if (/email not confirmed/i.test(m)) return "Confirme seu e-mail antes de entrar.";
    if (/signups not allowed|signup is disabled/i.test(m)) return "Novos cadastros estão desativados. Peça um convite.";
    if (/password should be at least/i.test(m)) return "A senha precisa ter pelo menos 6 caracteres.";
    if (/already registered/i.test(m)) return "Este e-mail já tem conta. Use Entrar.";
    return m || "Algo deu errado. Tente novamente.";
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      if (mode === "signin") {
        const { error: err } = await client.auth.signInWithPassword({ email, password });
        if (err) throw err;
      } else {
        const { data, error: err } = await client.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin }
        });
        if (err) throw err;
        if (!data.session) setInfo("Conta criada. Verifique seu e-mail para confirmar o acesso.");
      }
    } catch (err) {
      setError(translate(err.message));
    } finally {
      setLoading(false);
    }
  }

  async function magicLink() {
    if (!email) {
      setError("Digite seu e-mail para receber o link.");
      return;
    }
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const { error: err } = await client.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: false, emailRedirectTo: window.location.origin }
      });
      if (err) throw err;
      setInfo("Enviamos um link de acesso para o seu e-mail.");
    } catch (err) {
      setError(translate(err.message));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-screen">
      <form className="login-card" onSubmit={submit}>
        <div className="login-brand">
          <span className="brand-icon">
            <Stack size={16} weight="duotone" />
          </span>
          Artifact Drive
        </div>
        <h1 className="login-title">{mode === "signin" ? "Entrar" : "Criar conta"}</h1>
        <p className="login-sub">
          {mode === "signin" ? "Acesse seus artefatos e projetos." : "Use seu e-mail de trabalho."}
        </p>

        <div className="field">
          <label>E-mail</label>
          <input
            type="email"
            autoFocus
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@empresa.com"
          />
        </div>
        <div className="field">
          <label>Senha</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 6 caracteres"
          />
        </div>

        {error && <div className="login-msg error">{error}</div>}
        {info && <div className="login-msg info">{info}</div>}

        <button className="btn-primary login-submit" type="submit" disabled={loading}>
          {loading ? "Aguarde..." : mode === "signin" ? "Entrar" : "Criar conta"}
        </button>

        {mode === "signin" && (
          <button type="button" className="login-link" onClick={magicLink} disabled={loading}>
            Receber link de acesso por e-mail
          </button>
        )}

        <div className="login-switch">
          {mode === "signin" ? "Ainda não tem conta?" : "Já tem conta?"}{" "}
          <button
            type="button"
            className="login-link inline"
            onClick={() => {
              setMode(mode === "signin" ? "signup" : "signin");
              setError("");
              setInfo("");
            }}
          >
            {mode === "signin" ? "Criar conta" : "Entrar"}
          </button>
        </div>
      </form>
    </div>
  );
}
