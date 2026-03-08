// src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';

import ProtectedRoute from '@/routes/ProtectedRoute';
import MainLayout from '@/components/layouts/MainLayout';
import DashboardLayout from '@/components/layouts/DashboadLayout';
import LoginPage from '@/pages/LoginPage';
import AdminDashboard from '@/pages/dashboard/AdminDashboard';
import EmployeePage from './pages/dashboard/EmployeePage';
import DepartmentPage from './pages/dashboard/DepartmenPage';
import PositionPage from './pages/dashboard/PositionPage';
import PermissionPage from './pages/dashboard/PermissionPage';
import RolePage from './pages/dashboard/RolePage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}><Route path="/login" element={<LoginPage />} /></Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<AdminDashboard />} />
            <Route path="/employees" element={<EmployeePage />} />

            <Route path="/permissions" element={<PermissionPage />} />
            <Route path="/roles" element={<RolePage />} />            <Route path="/departments" element={<DepartmentPage />} />
            <Route path="/positions" element={<PositionPage />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      <Toaster position="top-right" richColors />
    </BrowserRouter>
  );
}

export default App;