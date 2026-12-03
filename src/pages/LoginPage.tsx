import { useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setErrorMessage(
        error.code === "invalid_credentials"
          ? "メールアドレスかパスワードが違います"
          : `ログインに失敗しました：${error.message}`
      );
      setSubmitting(false);
    }
    // 成功した場合はAuthGateが画面を切り替える
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 font-sans text-water-900">
      <form onSubmit={handleSubmit} className="card w-full max-w-sm space-y-4 p-6">
        <h1 className="text-center text-lg font-semibold text-leaf-700">🐠 アクアポニックス管理</h1>
        <label className="block space-y-1">
          <span className="text-sm text-water-600">メールアドレス</span>
          <input
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm text-water-600">パスワード</span>
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field"
          />
        </label>
        {errorMessage && <p className="text-sm text-red-500">{errorMessage}</p>}
        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? "ログイン中..." : "ログイン"}
        </button>
      </form>
    </div>
  );
}
