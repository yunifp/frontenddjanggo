import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useProfile } from '@/hooks/useProfile';

export default function DashboardLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const { user, loading } = useProfile(); 
  
  if (loading) return null;

 const userPermissions = user?.permissions || [];

  const hasAccess = (requiredPermission?: string) => {
    if (!requiredPermission) return true; 
    
    const roleName = (user?.role_detail?.name || user?.role_name || '').toLowerCase();
    
    if (roleName === 'super admin' || roleName === 'superadmin' ) {
        return true; 
    }

    return userPermissions.includes(requiredPermission);
  };

  const rawNavItems = [
    { type: 'label', title: 'Menu Utama' },
    { title: 'Dashboard Admin', icon: 'layout-dashboard', href: '/dashboard' },
    { 
      title: 'Master Data', 
      icon: 'database', 
      children: [
        { title: 'Data Departemen', href: '/departments', requiredPermission: 'can_view_departmen' },
        { title: 'Data Jabatan', href: '/positions', requiredPermission: 'can_view_jabatan' },
      ]
    },
    { 
      title: 'Manajemen Pengguna', 
      icon: 'users', 
      children: [
        { title: 'Data Karyawan', href: '/employees', requiredPermission: 'can_view_employee' },
        { title: 'Hak Akses (Role)', href: '/roles', requiredPermission: 'can_view_role' },
        { title: 'Daftar Permission', href: '/permissions', requiredPermission: 'can_view_permission' },
      ]
    },
    { type: 'divider' },
    { type: 'label', title: 'Sistem & Keamanan' },
    { title: 'Log Aktivitas', icon: 'activity', href: '/logs', requiredPermission: 'view_activity_log' },
  ];

  const filteredNavItems = rawNavItems.reduce((acc: any[], item) => {
    if (item.type === 'divider' || item.type === 'label') {
       acc.push(item);
       return acc;
    }

    if (item.children) {
       const filteredChildren = item.children.filter((child: any) => hasAccess(child.requiredPermission));
       if (filteredChildren.length > 0) {
          acc.push({ ...item, children: filteredChildren });
       }
    } 
    else if (hasAccess(item.requiredPermission)) {
       acc.push(item);
    }
    return acc;
  }, []);

  const cleanNavItems = filteredNavItems.filter((item, index, array) => {
     if (item.type === 'label') {
        const nextItem = array[index + 1];
        return nextItem && nextItem.type !== 'label' && nextItem.type !== 'divider';
     }
     return true;
  });

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar 
        isCollapsed={isCollapsed} 
        setIsCollapsed={setIsCollapsed} 
        navItems={cleanNavItems as any} 
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar pathname={location.pathname} navItems={cleanNavItems as any} />
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}