/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import { useRole } from '@/hooks/useRole';
import { useProfile } from '@/hooks/useProfile';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ShieldCheck, Plus, MoreHorizontal, Trash2, Edit, Loader2, Search, CheckSquare, ShieldAlert, ChevronLeft, ChevronRight } from 'lucide-react';

const RolePage = () => {
  const { user, loading: profileLoading } = useProfile();
  const { roles, allPermissions, total, loading, hasNext, hasPrev, fetchRoles, fetchAllPermissions, createRole, updateRole, deleteRole } = useRole();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [formData, setFormData] = useState<{ name: string; description: string; permissions: number[] }>({ 
    name: '', description: '', permissions: [] 
  });

  const roleName = (user?.role_detail?.name || user?.role_name || '').toLowerCase();
  const isAdmin = roleName === 'super admin' || roleName === 'superadmin' || roleName === 'admin';
  const userPermissions = user?.permissions || user?.frontend_sidebar_access || [];
  
  const canView = isAdmin || userPermissions.includes('can_view_role');
  const canCreate = isAdmin || userPermissions.includes('can_add_role');
  const canUpdate = isAdmin || userPermissions.includes('can_change_role');
  const canDelete = isAdmin || userPermissions.includes('can_delete_role');

  useEffect(() => {
    if (canView) {
      fetchRoles(currentPage, searchTerm); 
      fetchAllPermissions();
    }
  }, [fetchRoles, fetchAllPermissions, canView, currentPage]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchRoles(1, searchTerm);
  };

  const handleOpenEdit = (item: any) => {
    setEditId(item.id);
    const selectedIds = item.permissions || item.permissions_detail?.map((p: any) => p.id) || [];
    setFormData({
      name: item.name,
      description: item.description,
      permissions: selectedIds
    });
    setIsModalOpen(true);
  };

  const handleTogglePermission = (permId: number) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permId)
        ? prev.permissions.filter(id => id !== permId)
        : [...prev.permissions, permId]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const success = editId ? await updateRole(editId, formData) : await createRole(formData);
    if (success) { setIsModalOpen(false); fetchRoles(currentPage, searchTerm); }
    setIsSubmitting(false);
  };

  if (profileLoading) return null;

  if (!canView) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <div className="h-16 w-16 bg-red-100 rounded-2xl flex items-center justify-center text-red-600 shadow-sm">
          <ShieldAlert className="h-10 w-10" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Akses Ditolak</h1>
        <p className="text-slate-500 font-medium">Anda tidak memiliki izin untuk mengakses data Hak Akses (Role).</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold flex items-center gap-3">
            <div className="h-10 w-10 bg-gradient-to-tr from-orange-500 to-orange-400 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30">
              <ShieldCheck className="h-5 w-5 text-white" />
            </div> 
            Grup Pengguna (Role)
          </h1>
          <p className="text-slate-500 font-medium mt-1 ml-14">Total {total} role terdaftar di sistem.</p>
        </div>
        {canCreate && (
          <Button onClick={() => { setEditId(null); setFormData({name:'', description:'', permissions: []}); setIsModalOpen(true); }} className="bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow-lg shadow-orange-500/25 transition-all active:scale-[0.98] border-none">
            <Plus className="mr-2 h-4 w-4" /> Tambah Role Baru
          </Button>
        )}
      </div>

      <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-3xl overflow-hidden bg-white">
        <CardHeader className="border-b border-slate-50 px-8 py-6 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <CardTitle className="text-lg font-bold text-slate-800">Daftar Role</CardTitle>
          <form onSubmit={handleSearch} className="relative w-full sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input placeholder="Cari nama role..." className="pl-11 h-11 rounded-xl bg-white border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all font-medium" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            <button type="submit" className="hidden">Cari</button>
          </form>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow className="border-none">
                <TableHead className="pl-8 text-xs font-bold tracking-widest uppercase text-slate-400">Nama Role</TableHead>
                <TableHead className="text-xs font-bold tracking-widest uppercase text-slate-400">Deskripsi</TableHead>
                <TableHead className="text-xs font-bold tracking-widest uppercase text-slate-400">Akses Fitur</TableHead>
                <TableHead className="text-right pr-8 text-xs font-bold tracking-widest uppercase text-slate-400">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? <TableRow><TableCell colSpan={4} className="text-center h-32"><Loader2 className="h-6 w-6 animate-spin text-orange-400 mx-auto" /></TableCell></TableRow> :
                roles.length === 0 ? <TableRow><TableCell colSpan={4} className="text-center h-32 text-slate-500 font-medium">Tidak ada data role.</TableCell></TableRow> :
                roles.map((item) => (
                  <TableRow key={item.id} className="hover:bg-orange-50/40 border-b border-slate-50 transition-colors">
                    <TableCell className="pl-8 font-bold text-slate-800 text-base">{item.name}</TableCell>
                    <TableCell className="text-slate-500 font-medium">{item.description}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-slate-50 border-slate-200 text-slate-700 font-semibold px-2.5 py-0.5">
                        <CheckSquare className="w-3.5 h-3.5 mr-1.5 text-orange-500" />
                        {item.permissions?.length || 0} Izin Diberikan
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-8">
                      {(canUpdate || canDelete) ? (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0 rounded-xl hover:bg-orange-100 hover:text-orange-600 focus:ring-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-xl p-2 min-w-[160px] shadow-[0_8px_30px_rgb(0,0,0,0.08)] border-slate-100">
                            {canUpdate && (
                              <DropdownMenuItem onClick={() => handleOpenEdit(item)} className="cursor-pointer font-medium focus:bg-orange-50 focus:text-orange-600 rounded-lg py-2"><Edit className="mr-2 h-4 w-4 text-orange-500" /> Edit Konfigurasi</DropdownMenuItem>
                            )}
                            {canDelete && (
                              <DropdownMenuItem onClick={() => { if(window.confirm('Hapus Role ini secara permanen?')) deleteRole(item.id).then(()=>fetchRoles(currentPage, searchTerm)); }} className="cursor-pointer font-bold focus:bg-red-50 focus:text-red-600 text-red-600 rounded-lg py-2"><Trash2 className="mr-2 h-4 w-4" /> Hapus</DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : '-'}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
          
          <div className="flex items-center justify-between px-8 py-5 border-t border-slate-50 bg-slate-50/30">
            <span className="text-sm font-medium text-slate-500">Halaman {currentPage}</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="rounded-xl bg-white border-slate-200 hover:bg-slate-50 font-semibold" disabled={!hasPrev || loading} onClick={() => setCurrentPage(p => p - 1)}><ChevronLeft className="h-4 w-4 mr-1" /> Prev</Button>
              <Button variant="outline" size="sm" className="rounded-xl bg-white border-slate-200 hover:bg-slate-50 font-semibold" disabled={!hasNext || loading} onClick={() => setCurrentPage(p => p + 1)}>Next <ChevronRight className="h-4 w-4 ml-1" /></Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[700px] rounded-[24px] border-none shadow-[0_8px_30px_rgb(0,0,0,0.08)] bg-white max-h-[90vh] overflow-y-auto custom-scrollbar">
          <DialogHeader className="pb-2">
            <DialogTitle className="text-2xl font-extrabold text-slate-900">{editId ? 'Edit Role & Akses' : 'Tambah Role Baru'}</DialogTitle>
            <DialogDescription className="font-medium text-slate-500">Tentukan nama role dan centang izin fitur yang diperbolehkan.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6 py-2">
            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-2.5 col-span-2 sm:col-span-1">
                <Label className="text-slate-700 font-semibold ml-1">Nama Role</Label>
                <Input required placeholder="Contoh: Manager HRD" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="h-11 rounded-xl bg-slate-50/50 border-slate-200 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all font-medium" />
              </div>
              <div className="space-y-2.5 col-span-2 sm:col-span-1">
                <Label className="text-slate-700 font-semibold ml-1">Deskripsi</Label>
                <Input required placeholder="Opsional" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="h-11 rounded-xl bg-slate-50/50 border-slate-200 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all font-medium" />
              </div>
            </div>
            <div className="space-y-3">
               <Label className="font-extrabold text-xs text-orange-600 tracking-widest uppercase ml-1">Pilih Hak Akses Sistem</Label>
               <div className="p-5 border border-slate-200/60 rounded-2xl bg-slate-50/30 max-h-[320px] overflow-y-auto custom-scrollbar">
                  {allPermissions.length === 0 ? (
                    <p className="text-sm text-slate-500 font-medium text-center py-4">Belum ada permission. Silakan buat di menu Permission dulu.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {allPermissions.map(perm => {
                        const isChecked = formData.permissions.includes(perm.id);
                        return (
                          <label key={perm.id} className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all duration-200 ${isChecked ? 'bg-orange-50/80 border-orange-200 shadow-sm ring-1 ring-orange-500/10' : 'bg-white border-slate-200 hover:border-orange-300 hover:shadow-sm'}`}>
                             <input type="checkbox" className="mt-1 w-4 h-4 text-orange-500 border-slate-300 rounded focus:ring-orange-500 focus:ring-2 cursor-pointer transition-all" checked={isChecked} onChange={() => handleTogglePermission(perm.id)} />
                             <div className="flex flex-col">
                               <span className={`text-sm font-bold font-mono ${isChecked ? 'text-orange-700' : 'text-slate-700'}`}>{perm.name}</span>
                               <span className="text-[11px] font-medium text-slate-500 leading-relaxed mt-1">{perm.description}</span>
                             </div>
                          </label>
                        )
                      })}
                    </div>
                  )}
               </div>
            </div>
            <DialogFooter className="pt-4 border-t border-slate-100 mt-6">
              <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} className="rounded-xl font-bold text-slate-500 hover:text-slate-700 h-11 px-6">Batal</Button>
              <Button type="submit" disabled={isSubmitting} className="bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl px-10 h-11 shadow-lg shadow-orange-500/25 transition-all active:scale-95 border-none">
                {isSubmitting ? <Loader2 className="animate-spin h-5 w-5" /> : 'Simpan Role & Akses'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RolePage;