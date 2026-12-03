import { Suspense, lazy } from "react";
import { Routes, Route, Link } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import TankListPage from "@/pages/TankListPage";
import TankDetailPage from "@/pages/TankDetailPage";
import RecordInputPage from "@/pages/RecordInputPage";

// xlsxライブラリを含むため、遷移時にのみ読み込む
const ExportPage = lazy(() => import("@/pages/ExportPage"));

export default function App() {
  return (
    <div className="min-h-screen font-sans text-water-900">
      <header className="border-b border-water-100 bg-white/60 backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link to="/" className="text-lg font-semibold text-leaf-700">
            🐠 アクアポニックス管理
          </Link>
          <div className="flex shrink-0 items-center gap-3">
            <Link to="/export" className="text-sm text-water-600 hover:underline">
              Excel出力
            </Link>
            <button
              type="button"
              onClick={() => supabase.auth.signOut()}
              className="text-xs text-water-400 hover:underline"
            >
              ログアウト
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        <Suspense fallback={<p className="text-water-400">読み込み中...</p>}>
          <Routes>
            <Route path="/" element={<TankListPage />} />
            <Route path="/tanks/:tankId" element={<TankDetailPage />} />
            <Route path="/tanks/:tankId/records/:date" element={<RecordInputPage />} />
            <Route path="/export" element={<ExportPage />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}
