import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { Sidebar } from "./components/layout/Sidebar";
import { KirchhoffMigrationPage } from "./modules/kirchhoff-migration/KirchhoffMigrationPage";

export function App() {
  return (
    <HashRouter>
      <div className="flex min-h-screen flex-col bg-[#070b11] md:flex-row">
        <Sidebar />
        <main className="min-w-0 flex-1">
          <Routes>
            <Route path="/" element={<Navigate to="/kirchhoff" replace />} />
            <Route path="/kirchhoff" element={<KirchhoffMigrationPage />} />
            <Route path="*" element={<Navigate to="/kirchhoff" replace />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  );
}
