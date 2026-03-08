import { useState, useEffect, useCallback } from 'react';
import api from '@/services/api';

interface DashboardData {
  totalUsers: number;
  totalEmployees: number;
  recentEmployees: any[];
}

export const useDashboard = () => {
  const [data, setData] = useState<DashboardData>({
    totalUsers: 0,
    totalEmployees: 0,
    recentEmployees: [],
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    let fetchedTotalUsers = 0;
    let fetchedTotalEmployees = 0;
    let fetchedRecentEmployees: any[] = [];

    // Gunakan Promise.allSettled agar jika fetch User gagal (403), 
    // fetch Employee tetap bisa berjalan dengan normal.
    try {
      const [usersResult, employeesResult] = await Promise.allSettled([
        api.get('/api/accounts/users/'),
        api.get('/api/employees/list/')
      ]);

      if (usersResult.status === 'fulfilled') {
        fetchedTotalUsers = usersResult.value.data.count || 0;
      }

      if (employeesResult.status === 'fulfilled') {
        fetchedTotalEmployees = employeesResult.value.data.count || 0;
        fetchedRecentEmployees = employeesResult.value.data.results || [];
      }

      setData({
        totalUsers: fetchedTotalUsers,
        totalEmployees: fetchedTotalEmployees,
        recentEmployees: fetchedRecentEmployees,
      });
      
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Terjadi kesalahan sistem.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return { ...data, loading, error, refetch: fetchDashboardData };
};