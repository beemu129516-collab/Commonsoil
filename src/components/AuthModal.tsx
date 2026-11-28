"use client";

import { FormEvent, useState } from "react";

export type AuthUser = { id: string; name: string; email: string };

type Props = {
  mode: "signin" | "signup";
  onClose: () => void;
  onSuccess: (user: AuthUser) => void;
  onSwitch: (mode: "signin" | "signup") => void;
};

export default function AuthModal({ mode, onClose, onSuccess, onSwitch }: Props) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);
    const form = new FormData(event.currentTarget);
    const payload = { name: form.get("name"), email: form.get("email"), password: form.get("password") };
    try {
      const response = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to continue.");
      onSuccess(data.user);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to continue.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="share-modal auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button className="close-button" onClick={onClose} aria-label="Close">×</button>
        <p className="eyebrow"><span>✳</span> COMMON SOIL COMMUNITY</p>
        <h2 id="auth-title">{mode === "signup" ? "Join the neighbours." : "Welcome back."}</h2>
        <p className="modal-intro">{mode === "signup" ? "Create an account to share and claim local harvests." : "Sign in to share or claim fresh produce."}</p>
        <form className="share-form" onSubmit={submit}>
          {mode === "signup" && <label>Your name<input name="name" autoComplete="name" required minLength={2} maxLength={80} placeholder="Mina Patel" /></label>}
          <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" /></label>
          <label>Password<input name="password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} required minLength={8} placeholder="At least 8 characters" /></label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="primary-button submit-button" disabled={saving}>{saving ? "Please wait..." : mode === "signup" ? "Create account" : "Sign in"}<span>↗</span></button>
        </form>
        <button className="auth-switch" onClick={() => onSwitch(mode === "signup" ? "signin" : "signup")}>{mode === "signup" ? "Already have an account? Sign in" : "New here? Create an account"}</button>
      </section>
    </div>
  );
}
