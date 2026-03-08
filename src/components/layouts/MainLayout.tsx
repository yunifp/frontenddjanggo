import { Outlet } from 'react-router-dom';

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-[#0f172a]">
      <Outlet />
    </div>
  );
}