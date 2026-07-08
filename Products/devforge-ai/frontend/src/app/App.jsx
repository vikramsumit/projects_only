import { Navigate, Route, Routes } from "react-router-dom";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import { LoginPage } from "../features/auth/pages/LoginPage";
import { RegisterPage } from "../features/auth/pages/RegisterPage";
import { ProtectedRoute } from "../routes/ProtectedRoute";
import { DashboardHome } from "./DashboardHome";
import { PlaceholderPage } from "./PlaceholderPage";

export const App = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/app" replace />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/app" element={<DashboardLayout />}>
        <Route index element={<DashboardHome />} />
        <Route
          path="kanban"
          element={<PlaceholderPage title="Kanban Board" />}
        />
        <Route
          path="calendar"
          element={<PlaceholderPage title="Calendar & Meetings" />}
        />
        <Route path="ai" element={<PlaceholderPage title="AI Assistant" />} />
        <Route
          path="settings"
          element={<PlaceholderPage title="Settings & Preferences" />}
        />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/app" replace />} />
  </Routes>
);
