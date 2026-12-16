"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LoginScreen() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRecovering, setIsRecovering] = useState(false);

  async function handleLogin(formData: FormData) {
    setIsSubmitting(true);
    setMessage("");

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
      }),
    });

    const result = await response.json();
    setIsSubmitting(false);

    if (!response.ok) {
      setMessage(result.error ?? "Unable to sign in.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  async function handleRecovery(formData: FormData) {
    setIsRecovering(true);
    setMessage("");

    const response = await fetch("/api/auth/recovery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: String(formData.get("recoveryEmail") ?? ""),
        recoveryCode: String(formData.get("recoveryCode") ?? ""),
        newPassword: String(formData.get("newPassword") ?? ""),
      }),
    });

    const result = await response.json();
    setIsRecovering(false);

    if (!response.ok) {
      setMessage(result.error ?? "Unable to reset password.");
      return;
    }

    setMessage("Main admin password reset successfully. You can sign in now.");
  }

  return (
    <main className="login-shell">
      <div className="login-grid">
        <section className="login-panel login-panel-brand">
          <p className="kicker">WBST administration</p>
          <h1>Secure sign in for your management system.</h1>
          <p className="login-copy">
            There is no public sign up. The main admin creates staff accounts and controls their access by role and responsibilities.
          </p>
        </section>

        <section className="login-panel">
          <div className="login-card">
            <div className="panel-heading">
              <div>
                <p className="panel-kicker">Sign in</p>
                <h3>Admin access</h3>
              </div>
            </div>

            <form className="admin-form" action={handleLogin}>
              <label>
                Email
                <input name="email" type="email" placeholder="admin@wbstng.com" required />
              </label>
              <label>
                Password
                <input name="password" type="password" placeholder="Enter your password" required />
              </label>
              <button className="topbar-button topbar-button-dark" disabled={isSubmitting} type="submit">
                {isSubmitting ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <div className="login-divider" />

            <div className="panel-heading">
              <div>
                <p className="panel-kicker">Recovery</p>
                <h3>Main admin reset</h3>
              </div>
            </div>

            <form className="admin-form" action={handleRecovery}>
              <label>
                Main admin email
                <input name="recoveryEmail" type="email" placeholder="admin@wbstng.com" required />
              </label>
              <label>
                Recovery code
                <input name="recoveryCode" type="password" placeholder="Recovery code" required />
              </label>
              <label>
                New password
                <input name="newPassword" type="password" placeholder="Set a new password" required />
              </label>
              <button className="topbar-button topbar-button-light" disabled={isRecovering} type="submit">
                {isRecovering ? "Resetting..." : "Reset main admin password"}
              </button>
            </form>

            {message ? <p className="form-feedback">{message}</p> : null}
          </div>
        </section>
      </div>
    </main>
  );
}
