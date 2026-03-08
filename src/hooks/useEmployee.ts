// src/hooks/useEmployee.ts
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback } from 'react';
import api from '@/services/api';
import { toast } from 'sonner';

export const useEmployee = () => {
  const [employees, setEmployees] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [positions, setPositions] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]); 
  
  const [total, setTotal] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchEmployees = useCallback(async (page = 1, search = '') => {
    setLoading(true);
    try {
      const response = await api.get(`/api/employees/list/?page=${page}&search=${search}`);
      setEmployees(response.data.results || []);
      setTotal(response.data.count || 0);
      setHasNext(!!response.data.next);
      setHasPrev(!!response.data.previous);
    } catch (err) {
      toast.error('Gagal memuat data karyawan');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const response = await api.get('/api/accounts/users/?page_size=1000');
      setUsers(response.data.results || []);
    } catch (err) {}
  }, []);

  const fetchReferences = useCallback(async () => {
    try {
      const [depRes, posRes, roleRes] = await Promise.all([
        api.get('/api/master/departments/?page_size=1000'),
        api.get('/api/master/positions/?page_size=1000'),
        api.get('/api/accounts/roles/?page_size=1000') 
      ]);
      setDepartments(depRes.data.results || depRes.data || []);
      setPositions(posRes.data.results || posRes.data || []);
      setRoles(roleRes.data.results || roleRes.data || []);
    } catch (err) {}
  }, []);

  const addEmployee = async (data: any) => {
    try { await api.post('/api/employees/list/', data); toast.success('Berhasil disimpan'); return true; } 
    catch (e: any) { toast.error(e.response?.data?.detail || 'Gagal menyimpan'); return false; }
  };

  const updateEmployee = async (id: number, data: any) => {
    try { await api.patch(`/api/employees/list/${id}/`, data); toast.success('Berhasil diperbarui'); return true; } 
    catch (e) { toast.error('Gagal diperbarui'); return false; }
  };

  const deleteEmployee = async (id: number) => {
    try { await api.delete(`/api/employees/list/${id}/`); toast.success('Dihapus'); return true; } 
    catch (e) { toast.error('Gagal menghapus'); return false; }
  };

  const createUser = async (userData: any) => {
    try {
      const response = await api.post('/api/accounts/users/', userData);
      await fetchUsers();
      return response.data;
    } catch (err: any) {
      toast.error(err.response?.data?.email?.[0] || 'Gagal buat akun');
      return null;
    }
  };

  const updateUser = async (userId: number, userData: any) => {
    try {
      await api.patch(`/api/accounts/users/${userId}/`, userData);
      return true;
    } catch (err) {
      console.error('Gagal update role user', err);
      return false;
    }
  };

  return { 
    employees, users, departments, positions, roles, total, loading, hasNext, hasPrev, 
    fetchEmployees, fetchUsers, fetchReferences, addEmployee, updateEmployee, deleteEmployee, createUser, updateUser 
  };
};