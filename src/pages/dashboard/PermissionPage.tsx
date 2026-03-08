/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import { usePermission } from '@/hooks/usePermission';
import { useProfile } from '@/hooks/useProfile';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Key, Plus, MoreHorizontal, Trash2, Edit, Loader2, Search, ShieldAlert, ChevronLeft, ChevronRight } from 'lucide-react';

const PermissionPage = () => {
  const { user, loading: profileLoading } = useProfile();
  const { permissions, total, loading, fetchPermissions, createPermission, updatePermission, deletePermission } = usePermission();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [currentPage, setCurrentPage] = useState(1);

  const roleName = (user?.role_detail?.name || user?.role_name || '').toLowerCase();
  const isAdmin = roleName === 'super admin' || roleName === 'superadmin' || roleName === 'admin';
  const userPermissions = user?.permissions || user?.frontend_sidebar_access || [];
  
  const canView = isAdmin || userPermissions.includes('can_view_permission');
  const canAdd = isAdmin || userPermissions.includes('can_add_permission');
  const canEdit = isAdmin || userPermissions.includes('can_change_permission');
  const canDelete = isAdmin || userPermissions.includes('can_delete_permission');

  useEffect(() => {
    if (canView) {
      fetchPermissions(currentPage, searchTerm);
    }
  }, [fetchPermissions, canView, currentPage]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchPermissions(1, searchTerm);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const success = editId ? await updatePermission(editId, formData) : await createPermission(formData);
    if (success) { 
      setIsModalOpen(false); 
      fetchPermissions(currentPage, searchTerm); 
    }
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
        <p className="text-slate-500 font-medium">Anda tidak memiliki izin untuk mengakses data Hak Akses.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold flex items-center gap-3">
            <div className="h-10 w-10 bg-gradient-to-tr from-orange-500 to-amber-400 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30">
              <Key className="h-5 w-5 text-white" />
            </div> 
            Hak Akses (Permissions)
          </h1>
          <p className="text-slate-500 font-medium mt-1 ml-14">Total {total} hak akses sistem.</p>
        </div>
        
        {canAdd && (
          <Button 
            onClick={() => { setEditId(null); setFormData({name:'', description:''}); setIsModalOpen(true); }} 
            className="bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow-lg shadow-orange-500/25 transition-all active:scale-[0.98] border-none"
          >
            <Plus className="mr-2 h-4 w-4" /> Tambah Permission
          </Button>
        )}
      </div>

      <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-3xl overflow-hidden bg-white">
        <CardHeader className="border-b border-slate-50 px-8 py-6 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <CardTitle className="text-lg font-bold text-slate-800">Daftar Permission</CardTitle>
          <form onSubmit={handleSearch} className="relative w-full sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input placeholder="Cari nama permission..." className="pl-11 h-11 rounded-xl bg-white border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all font-medium" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            <button type="submit" className="hidden">Cari</button>
          </form>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow className="border-none">
                <TableHead className="pl-8 text-xs font-bold tracking-widest uppercase text-slate-400">Kode Akses</TableHead>
                <TableHead className="text-xs font-bold tracking-widest uppercase text-slate-400">Keterangan</TableHead>
                <TableHead className="text-right pr-8 text-xs font-bold tracking-widest uppercase text-slate-400">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={3} className="text-center h-32"><Loader2 className="h-6 w-6 animate-spin text-orange-400 mx-auto" /></TableCell></TableRow>
              ) : permissions.length === 0 ? (
                <TableRow><TableCell colSpan={3} className="text-center h-32 text-slate-500 font-medium">Data tidak ditemukan.</TableCell></TableRow>
              ) : (
                permissions.map((item) => (
                  <TableRow key={item.id} className="hover:bg-orange-50/40 border-b border-slate-50 transition-colors">
                    <TableCell className="pl-8 font-bold text-slate-800 font-mono text-sm">{item.name}</TableCell>
                    <TableCell className="text-slate-500 font-medium">{item.description}</TableCell>
                    <TableCell className="text-right pr-8">
                      {(canEdit || canDelete) ? (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0 rounded-xl hover:bg-orange-100 hover:text-orange-600 focus:ring-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-xl p-2 min-w-[140px] shadow-[0_8px_30px_rgb(0,0,0,0.08)] border-slate-100">
                            {canEdit && (
                              <DropdownMenuItem className="cursor-pointer font-medium focus:bg-orange-50 focus:text-orange-600 rounded-lg py-2" onClick={() => { setEditId(item.id); setFormData({name: item.name, description: item.description}); setIsModalOpen(true); }}>
                                <Edit className="mr-2 h-4 w-4 text-orange-500" /> Edit
                              </DropdownMenuItem>
                            )}
                            {canDelete && (
                              <DropdownMenuItem className="cursor-pointer font-bold focus:bg-red-50 focus:text-red-600 text-red-600 rounded-lg py-2" onClick={() => { if(window.confirm('Hapus permission ini secara permanen?')) deletePermission(item.id).then(()=>fetchPermissions(currentPage, searchTerm)); }}>
                                <Trash2 className="mr-2 h-4 w-4" /> Hapus
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : '-'}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <div className="flex items-center justify-between px-8 py-5 border-t border-slate-50 bg-slate-50/30">
            <span className="text-sm font-medium text-slate-500">Halaman {currentPage}</span>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                className="rounded-xl bg-white border-slate-200 hover:bg-slate-50 font-semibold" 
                disabled={currentPage === 1 || loading} 
                onClick={() => setCurrentPage(p => p - 1)}
              >
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="rounded-xl bg-white border-slate-200 hover:bg-slate-50 font-semibold" 
                disabled={permissions.length < 10 || loading} 
                onClick={() => setCurrentPage(p => p + 1)}
              >
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[450px] rounded-[24px] border-none shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
          <DialogHeader className="pb-4">
            <DialogTitle className="text-xl font-bold text-slate-800">{editId ? 'Edit Permission' : 'Tambah Permission'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2.5">
              <Label className="text-slate-700 font-semibold ml-1">Nama (Kode Akses)</Label>
              <Input required placeholder="Cth: can_view_employee" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="h-11 rounded-xl bg-slate-50/50 border-slate-200 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all font-mono text-sm" />
            </div>
            <div className="space-y-2.5">
              <Label className="text-slate-700 font-semibold ml-1">Deskripsi</Label>
              <Input required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="h-11 rounded-xl bg-slate-50/50 border-slate-200 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all font-medium" />
            </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} className="rounded-xl font-bold text-slate-500 hover:text-slate-700">Batal</Button>
              <Button type="submit" disabled={isSubmitting} className="bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl px-8 shadow-lg shadow-orange-500/25 transition-all active:scale-95 border-none">
                {isSubmitting ? <Loader2 className="animate-spin h-5 w-5" /> : 'Simpan Data'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PermissionPage;