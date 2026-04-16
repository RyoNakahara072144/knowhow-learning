"use client";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useService } from "@/contexts/ServiceContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const { service, themeColor } = useService();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { setError("メールアドレスとパスワードを入力してください"); return; }
    setLoading(true); setError("");
    try {
      await signIn(email, password);
    } catch (err: unknown) {
      const fe = err as { code?: string };
      const msgs: Record<string, string> = {
        "auth/invalid-credential": "メールアドレスまたはパスワードが違います",
        "auth/user-not-found": "ユーザーが見つかりません",
        "auth/wrong-password": "パスワードが正しくありません",
        "auth/too-many-requests": "しばらく後にもう一度お試しください",
      };
      setError(msgs[fe.code ?? ""] ?? "ログインに失敗しました");
    } finally { setLoading(false); }
  };

  return (
    <div className="login-page">
      <div className="login-box fade-up">
        <div className="login-box__header">
          <div
            className="login-box__icon"
            style={{ background: themeColor }}
          >
            {service?.name?.[0] ?? "U"}
          </div>
          <h1 className="login-box__title">{service?.name ?? "Learning"}</h1>
          <p className="login-box__sub">アカウントにサインイン</p>
        </div>

        <div className="login-card">
          {error && <div className="form-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">メールアドレス</label>
              <input
                type="email"
                className="form-input"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
            <div className="form-group">
              <label className="form-label">パスワード</label>
              <input
                type="password"
                className="form-input"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{ background: themeColor }}
            >
              {loading ? <><span className="spinner" />ログイン中...</> : "ログイン"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
