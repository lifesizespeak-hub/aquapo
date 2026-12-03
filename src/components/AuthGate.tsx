import { useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabaseClient";
import LoginPage from "@/pages/LoginPage";

// ログインしていない場合はログイン画面を表示する（ログイン状態は端末に保存される）
export default function AuthGate({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (loading) return <p className="p-8 text-center text-water-400">読み込み中...</p>;
  return session ? <>{children}</> : <LoginPage />;
}
