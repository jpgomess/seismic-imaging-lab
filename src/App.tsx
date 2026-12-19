import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { Sidebar } from "./components/layout/Sidebar";
import { KirchhoffPage } from "./modules/kirchhoff-migration/KirchhoffPage";

export function App() {
  return (
    <HashRouter>
      <div className="flex min-h-screen flex-col bg-[#0f172a] md:flex-row">
        <Sidebar />
        <main className="min-w-0 flex-1">
          <Routes>
            <Route path="/" element={<Navigate to="/kirchhoff" replace />} />
            <Route path="/kirchhoff" element={<KirchhoffPage />} />
            <Route path="*" element={<Navigate to="/kirchhoff" replace />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  );
}
