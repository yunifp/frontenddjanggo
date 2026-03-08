/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback } from 'react';
import api from '@/services/api';
import { toast } from 'sonner';

export const usePermission = () => {
  const [permissions, setPermissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);

  const fetchPermissions = useCallback(async (page = 1, search = '') => {
    setLoading(true);
    try {
      const response = await api.get(`/api/accounts/permissions/?page=${page}&search=${search}`);
      setPermissions(response.data.results || response.data || []);
      setTotal(response.data.count || response.data?.length || 0);
    } catch (err) {
      toast.error('Gagal memuat data Permission');
    } finally {
      setLoading(false);
    }
  }, []);

  const createPermission = async (payload: any) => {
    try {
      await api.post('/api/accounts/permissions/', payload);
      toast.success('Permission berhasil ditambahkan');
      return true;
    } catch (err: any) {
      toast.error(err.response?.data?.name?.[0] || 'Gagal menambahkan permission');
      return false;
    }
  };

  const updatePermission = async (id: number, payload: any) => {
    try {
      await api.patch(`/api/accounts/permissions/${id}/`, payload);
      toast.success('Permission diperbarui');
      return true;
    } catch (err) {
      toast.error('Gagal memperbarui');
      return false;
    }
  };

  const deletePermission = async (id: number) => {
    try {
      await api.delete(`/api/accounts/permissions/${id}/`);
      toast.success('Permission dihapus');
      return true;
    } catch (err) {
      toast.error('Gagal menghapus (Mungkin sedang dipakai oleh Role)');
      return false;
    }
  };

  return { permissions, total, loading, fetchPermissions, createPermission, updatePermission, deletePermission };
};