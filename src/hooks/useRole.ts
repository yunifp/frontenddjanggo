import { useState, useCallback } from 'react';
import api from '@/services/api';
import { toast } from 'sonner';

export const useRole = () => {
    const [roles, setRoles] = useState<any[]>([]);
    const [allPermissions, setAllPermissions] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [total, setTotal] = useState(0);
    const [hasNext, setHasNext] = useState(false);
    const [hasPrev, setHasPrev] = useState(false);

    const fetchRoles = useCallback(async (page = 1, search = '') => {
        setLoading(true);
        try {
            const response = await api.get(`/api/accounts/roles/?page=${page}&search=${search}`);
            setRoles(response.data.results || []);
            setTotal(response.data.count || 0);
            setHasNext(!!response.data.next);
            setHasPrev(!!response.data.previous);
        } catch (err) {
            toast.error('Gagal memuat data Role');
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchAllPermissions = useCallback(async () => {
        try {
            const response = await api.get('/api/accounts/permissions/?page_size=1000');
            const data = response.data.results || response.data || [];
            setAllPermissions(data);
        } catch (err) {
            console.error('Gagal memuat daftar permission');
        }
    }, []);

    const createRole = async (payload: any) => {
        try {
            await api.post('/api/accounts/roles/', payload);
            toast.success('Role berhasil ditambahkan');
            return true;
        } catch (err: any) {
            toast.error(err.response?.data?.detail || 'Gagal menambahkan role');
            return false;
        }
    };

    const updateRole = async (id: number, payload: any) => {
        try {
            await api.patch(`/api/accounts/roles/${id}/`, payload);
            toast.success('Role diperbarui');
            return true;
        } catch (err) {
            toast.error('Gagal memperbarui role');
            return false;
        }
    };

    const deleteRole = async (id: number) => {
        try {
            await api.delete(`/api/accounts/roles/${id}/`);
            toast.success('Role dihapus');
            return true;
        } catch (err) {
            toast.error('Gagal menghapus role');
            return false;
        }
    };

    return { roles, allPermissions, total, loading, hasNext, hasPrev, fetchRoles, fetchAllPermissions, createRole, updateRole, deleteRole };
};