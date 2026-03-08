/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback } from 'react';
import api from '@/services/api';
import { toast } from 'sonner';

export const useMasterData = (type: 'department' | 'position') => {
  const endpoint = type === 'department' ? '/api/master/departments/' : '/api/master/positions/';
  
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);

  const fetchData = useCallback(async (page = 1, search = '') => {
    setLoading(true);
    try {
      const response = await api.get(`${endpoint}?page=${page}&search=${search}`);
      if (response.data.results) {
        setData(response.data.results);
        setTotal(response.data.count);
        setHasNext(!!response.data.next);
        setHasPrev(!!response.data.previous);
      } else {
        setData(response.data);
        setTotal(response.data.length);
      }
    } catch (err) {
      toast.error(`Gagal memuat data ${type}`);
    } finally {
      setLoading(false);
    }
  }, [endpoint, type]);

  const createData = async (payload: any) => {
    try {
      await api.post(endpoint, payload);
      toast.success('Data berhasil ditambahkan');
      return true;
    } catch (err: any) {
      toast.error('Gagal menambahkan data');
      return false;
    }
  };

  const updateData = async (id: number, payload: any) => {
    try {
      await api.patch(`${endpoint}${id}/`, payload);
      toast.success('Data diperbarui');
      return true;
    } catch (err: any) {
      toast.error('Gagal memperbarui data');
      return false;
    }
  };

  const deleteData = async (id: number) => {
    try {
      await api.delete(`${endpoint}${id}/`);
      toast.success('Data dihapus');
      return true;
    } catch (err) {
      toast.error('Gagal menghapus. Data mungkin masih digunakan.');
      return false;
    }
  };

  return { data, total, loading, hasNext, hasPrev, fetchData, createData, updateData, deleteData };
};