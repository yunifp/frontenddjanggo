import { useEffect, useState } from 'react';
import { useMasterData } from '@/hooks/useMasterData';
import { useProfile } from '@/hooks/useProfile';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Database, Plus, MoreHorizontal, Trash2, Edit, Loader2, Users, Search, ChevronLeft, ChevronRight, ShieldAlert } from 'lucide-react';

const PositionPage = () => {
  const { user, loading: profileLoading } = useProfile();
  const { data, total, loading, hasNext, hasPrev, fetchData, createData, updateData, deleteData } = useMasterData('position');
  const { data: departments, fetchData: fetchDepartments } = useMasterData('department');
  
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '', department: '' });

  const roleName = (user?.role_detail?.name || user?.role_name || '').toLowerCase();
  const isAdmin = roleName === 'super admin' || roleName === 'superadmin' || roleName === 'admin';
  const userPermissions = user?.permissions || user?.frontend_sidebar_access || [];
  
  const canView = isAdmin || userPermissions.includes('can_view_jabatan');
  const canCreate = isAdmin || userPermissions.includes('can_add_jabatan');
  const canUpdate = isAdmin || userPermissions.includes('can_change_jabatan');
  const canDelete = isAdmin || userPermissions.includes('can_delete_jabatan');

  useEffect(() => { 
    if (canView) {
      fetchData(currentPage, searchTerm); 
    }
  }, [fetchData, currentPage, canView]);

  useEffect(() => { 
    if (canView) {
      fetchDepartments(1, ''); 
    }
  }, [fetchDepartments, canView]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchData(1, searchTerm);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const payload = { ...formData, department: parseInt(formData.department) };
    const success = editId ? await updateData(editId, payload) : await createData(payload);
    if (success) { setIsModalOpen(false); fetchData(currentPage, searchTerm); }
    setIsSubmitting(false);
  };

  if (profileLoading) return null;

  if (!canView) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <div className="h-16 w-16 bg-red-100 rounded-2xl flex items-center justify-center text-red-600">
          <ShieldAlert className="h-10 w-10" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Akses Ditolak</h1>
        <p className="text-slate-500 font-medium">Anda tidak memiliki izin untuk mengakses data Jabatan.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold flex items-center gap-3">
            <div className="h-10 w-10 bg-gradient-to-tr from-orange-500 to-orange-400 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30">
              <Database className="h-5 w-5 text-white" />
            </div>
            Data Jabatan
          </h1>
          <p className="text-slate-500 font-medium ml-14">Total {total} Jabatan terdaftar.</p>
        </div>
        
        {canCreate && (
          <Button onClick={() => { setEditId(null); setFormData({name:'', description:'', department:''}); setIsModalOpen(true); }} className="bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow-lg shadow-orange-500/25 transition-all active:scale-[0.98] border-none">
            <Plus className="mr-2 h-4 w-4" /> Tambah Jabatan
          </Button>
        )}
      </div>

      <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-3xl overflow-hidden bg-white">
        <CardHeader className="border-b border-slate-50 px-8 py-6 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <CardTitle className="text-lg font-bold text-slate-800">Daftar Jabatan</CardTitle>
          <form onSubmit={handleSearch} className="relative w-full sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input placeholder="Cari Jabatan atau Dept..." className="pl-11 h-11 rounded-xl bg-white border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all font-medium" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            <button type="submit" className="hidden">Cari</button>
          </form>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow className="border-none">
                <TableHead className="pl-8 text-xs font-bold tracking-widest uppercase text-slate-400">Jabatan</TableHead>
                <TableHead className="text-xs font-bold tracking-widest uppercase text-slate-400">Departemen</TableHead>
                <TableHead className="text-xs font-bold tracking-widest uppercase text-slate-400">Pengguna</TableHead>
                <TableHead className="text-right pr-8 text-xs font-bold tracking-widest uppercase text-slate-400">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? <TableRow><TableCell colSpan={4} className="text-center h-32"><Loader2 className="h-6 w-6 animate-spin text-orange-400 mx-auto" /></TableCell></TableRow> :
                data.length === 0 ? <TableRow><TableCell colSpan={4} className="text-center h-32 text-slate-500 font-medium">Tidak ada data jabatan.</TableCell></TableRow> :
                data.map((item) => (
                  <TableRow key={item.id} className="hover:bg-orange-50/40 border-b border-slate-50 transition-colors">
                    <TableCell className="pl-8 font-bold text-slate-800 text-base">{item.name}</TableCell>
                    <TableCell>
                      <Badge className="bg-orange-50 text-orange-600 hover:bg-orange-50 border-none shadow-none font-semibold px-2.5 py-0.5">
                        {item.department_detail?.name || '-'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-slate-50 border-slate-200 text-slate-700 font-semibold px-2.5 py-0.5">
                        <Users className="w-3.5 h-3.5 mr-1.5 text-orange-500"/>
                        {item.employee_count || 0} Pegawai
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-8">
                       {(canUpdate || canDelete) ? (
                         <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0 rounded-xl hover:bg-orange-100 hover:text-orange-600 focus:ring-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-xl p-2 min-w-[140px] shadow-[0_8px_30px_rgb(0,0,0,0.08)] border-slate-100">
                            {canUpdate && (
                              <DropdownMenuItem className="cursor-pointer font-medium focus:bg-orange-50 focus:text-orange-600 rounded-lg py-2" onClick={() => { setEditId(item.id); setFormData({name: item.name, description: item.description, department: item.department?.toString()}); setIsModalOpen(true); }}>
                                <Edit className="mr-2 h-4 w-4 text-orange-500" /> Edit
                              </DropdownMenuItem>
                            )}
                            {canDelete && (
                              <DropdownMenuItem className="cursor-pointer font-bold focus:bg-red-50 focus:text-red-600 text-red-600 rounded-lg py-2" onClick={() => { if(item.employee_count > 0) alert('Gagal: Jabatan ini sedang digunakan oleh Karyawan.'); else if(window.confirm('Hapus jabatan ini secara permanen?')) deleteData(item.id).then(()=>fetchData(currentPage, searchTerm)); }}>
                                <Trash2 className="mr-2 h-4 w-4" /> Hapus
                              </DropdownMenuItem>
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
        <DialogContent className="sm:max-w-[450px] rounded-[24px] border-none shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
          <DialogHeader className="pb-4">
            <DialogTitle className="text-xl font-bold text-slate-800">{editId ? 'Edit Jabatan' : 'Tambah Jabatan'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2.5">
              <Label className="text-slate-700 font-semibold ml-1">Departemen</Label>
              <Select required value={formData.department} onValueChange={(val) => setFormData({...formData, department: val})}>
                <SelectTrigger className="h-11 rounded-xl bg-slate-50/50 border-slate-200 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all font-medium">
                  <SelectValue placeholder="Pilih Departemen" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-slate-100 shadow-xl">
                  {departments.map((d: any) => (<SelectItem key={d.id} value={d.id.toString()} className="font-medium focus:bg-orange-50 focus:text-orange-600 rounded-lg">{d.name}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2.5">
              <Label className="text-slate-700 font-semibold ml-1">Nama Jabatan</Label>
              <Input required placeholder="Contoh: Manager" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="h-11 rounded-xl bg-slate-50/50 border-slate-200 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all font-medium" />
            </div>
            <div className="space-y-2.5">
              <Label className="text-slate-700 font-semibold ml-1">Deskripsi</Label>
              <Input placeholder="Opsional" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="h-11 rounded-xl bg-slate-50/50 border-slate-200 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all font-medium" />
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

export default PositionPage;