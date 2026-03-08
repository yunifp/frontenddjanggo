/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import { useEmployee } from '@/hooks/useEmployee';
import { useProfile } from '@/hooks/useProfile';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Briefcase, Plus, Search, MoreHorizontal, Trash2, Edit, Loader2, ChevronLeft, ChevronRight, ShieldAlert } from 'lucide-react';

const EmployeePage = () => {
  const { user, loading: profileLoading } = useProfile();
  const { employees, users, departments, positions, roles, total, loading, hasNext, hasPrev, fetchEmployees, fetchUsers, fetchReferences, createUser, updateUser, addEmployee, updateEmployee, deleteEmployee } = useEmployee();

  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [isNewAccount, setIsNewAccount] = useState(false);

  const [formData, setFormData] = useState({
    user: '', employee_id: '', department: '', position: '', salary: '', hire_date: '',
    email: '', first_name: '', last_name: '', password: '', role: ''
  });

  const roleName = (user?.role_detail?.name || user?.role_name || '').toLowerCase();
  const isAdmin = roleName === 'super admin' || roleName === 'superadmin' || roleName === 'admin';
  const userPermissions = user?.permissions || user?.frontend_sidebar_access || [];
  
  const canView = isAdmin || userPermissions.includes('can_view_employee');
  const canCreate = isAdmin || userPermissions.includes('can_create_employee');
  const canUpdate = isAdmin || userPermissions.includes('can_update_employee');
  const canDelete = isAdmin || userPermissions.includes('can_delete_employee');

  useEffect(() => { 
    if (canView) {
      fetchEmployees(currentPage, searchTerm); 
    }
  }, [currentPage, fetchEmployees, canView]);

  useEffect(() => { 
    if (canView) {
      fetchUsers(); 
      fetchReferences(); 
    }
  }, [fetchUsers, fetchReferences, canView]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchEmployees(1, searchTerm);
  };

  const getInitials = (first = '', last = '') => `${first.charAt(0)}${last.charAt(0)}`.toUpperCase() || 'KR';

  const isProtectedRole = (empId: any) => {
    const rName = employees.find(e => e.id === empId)?.user_detail?.role_detail?.name?.toLowerCase() || '';
    return rName === 'super admin' || rName === 'superadmin' || rName === 'admin';
  };

  const getProtectedRoleName = (empId: any) => {
    return employees.find(e => e.id === empId)?.user_detail?.role_detail?.name || '';
  };

  const handleOpenCreate = () => {
    setEditId(null); setIsNewAccount(false);
    setFormData({ user: '', employee_id: '', department: '', position: '', salary: '', hire_date: '', email: '', first_name: '', last_name: '', password: '', role: '' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (emp: any) => {
    setEditId(emp.id); setIsNewAccount(false);
    const userRoleId = emp.user_detail?.role?.id || emp.user_detail?.role || '';
    setFormData({
      user: emp.user?.toString() || '', employee_id: emp.employee_id, department: emp.department?.toString() || '', position: emp.position?.toString() || '',
      salary: emp.salary, hire_date: emp.hire_date, email: '', first_name: '', last_name: '', password: '',
      role: userRoleId.toString()
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    let targetUserId = formData.user;

    if (!editId && isNewAccount) {
      const newUser = await createUser({
        email: formData.email, first_name: formData.first_name, last_name: formData.last_name, password: formData.password,
        role: formData.role ? parseInt(formData.role) : null
      });
      if (!newUser) { setIsSubmitting(false); return; }
      targetUserId = newUser.id;
    } else {
      if (formData.role && targetUserId) {
        await updateUser(parseInt(targetUserId as string), { role: parseInt(formData.role) });
      }
    }

    const payload = {
      user: parseInt(targetUserId as string), employee_id: formData.employee_id, department: parseInt(formData.department), position: parseInt(formData.position),
      salary: parseFloat(formData.salary), hire_date: formData.hire_date
    };

    const success = editId ? await updateEmployee(editId, payload) : await addEmployee(payload);
    if (success) { setIsModalOpen(false); fetchEmployees(currentPage, searchTerm); fetchUsers(); }
    setIsSubmitting(false);
  };

  const filteredPositions = positions.filter((pos: any) => pos.department === parseInt(formData.department));

  if (profileLoading) return null;

  if (!canView) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <div className="h-16 w-16 bg-red-100 rounded-2xl flex items-center justify-center text-red-600 shadow-sm">
          <ShieldAlert className="h-10 w-10" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Akses Ditolak</h1>
        <p className="text-slate-500 font-medium">Anda tidak memiliki izin untuk mengakses data Karyawan.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold flex items-center gap-3">
            <div className="h-10 w-10 bg-gradient-to-tr from-orange-500 to-orange-400 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30">
              <Briefcase className="h-5 w-5 text-white" />
            </div>
            Data Karyawan
          </h1>
          <p className="text-slate-500 font-medium mt-1 ml-14">Total {total} karyawan terdaftar di sistem.</p>
        </div>
        {canCreate && (
          <Button onClick={handleOpenCreate} className="bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow-lg shadow-orange-500/25 transition-all active:scale-95 border-none">
            <Plus className="mr-2 h-4 w-4" /> Tambah Karyawan
          </Button>
        )}
      </div>

      <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-3xl overflow-hidden bg-white">
        <CardHeader className="border-b border-slate-50 px-8 py-6 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <CardTitle className="text-lg font-bold text-slate-800">Daftar Karyawan</CardTitle>
          <form onSubmit={handleSearch} className="relative w-full sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input placeholder="Cari NIP, Nama, Dept lalu Enter" className="pl-11 h-11 rounded-xl bg-white border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all font-medium" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            <button type="submit" className="hidden">Cari</button>
          </form>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow className="border-none">
                <TableHead className="pl-8 text-xs font-bold tracking-widest uppercase text-slate-400">Karyawan</TableHead>
                <TableHead className="text-xs font-bold tracking-widest uppercase text-slate-400">Identitas & Hak Akses</TableHead>
                <TableHead className="text-xs font-bold tracking-widest uppercase text-slate-400">Penempatan</TableHead>
                <TableHead className="text-xs font-bold tracking-widest uppercase text-slate-400">Gaji</TableHead>
                <TableHead className="text-right pr-8 text-xs font-bold tracking-widest uppercase text-slate-400">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? <TableRow><TableCell colSpan={5} className="text-center h-32"><Loader2 className="h-6 w-6 animate-spin text-orange-400 mx-auto" /></TableCell></TableRow> :
                employees.length === 0 ? <TableRow><TableCell colSpan={5} className="text-center h-32 text-slate-500 font-medium">Tidak ada data karyawan.</TableCell></TableRow> :
                  employees.map((emp) => (
                    <TableRow key={emp.id} className="hover:bg-orange-50/40 border-b border-slate-50 transition-colors group">
                      <TableCell className="pl-8 py-4">
                        <div className="flex items-center gap-4">
                          <Avatar className="h-10 w-10 shadow-sm border border-orange-100">
                            <AvatarFallback className="bg-gradient-to-tr from-orange-100 to-amber-100 text-orange-600 font-bold">
                              {getInitials(emp.user_detail?.first_name, emp.user_detail?.last_name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-bold text-slate-900 group-hover:text-orange-600 transition-colors">{emp.user_detail?.first_name} {emp.user_detail?.last_name}</p>
                            <p className="text-xs font-medium text-slate-500">{emp.user_detail?.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1.5 items-start">
                          <span className="text-sm font-bold text-slate-700 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-100">{emp.employee_id}</span>
                          <Badge variant="outline" className="w-fit text-[10px] bg-red-50 text-red-600 border-red-100 shadow-none font-semibold px-2 py-0.5">
                            <ShieldAlert className="w-3 h-3 mr-1" />
                            {emp.user_detail?.role_detail?.name || 'Tanpa Hak Akses'}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1.5 items-start">
                          <span className="text-sm font-bold text-slate-700">{emp.position_detail?.name || '-'}</span>
                          <Badge className="w-fit text-[10px] bg-orange-50 text-orange-600 hover:bg-orange-50 border-none shadow-none font-semibold px-2 py-0.5">
                            {emp.department_detail?.name || '-'}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="font-black text-emerald-600 tracking-tight">Rp {Number(emp.salary).toLocaleString('id-ID')}</TableCell>
                      <TableCell className="text-right pr-8">
                        {(canUpdate || canDelete) ? (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0 rounded-xl hover:bg-orange-100 hover:text-orange-600 focus:ring-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="rounded-xl p-2 min-w-[180px] shadow-[0_8px_30px_rgb(0,0,0,0.08)] border-slate-100">
                              {canUpdate && (
                                <DropdownMenuItem onClick={() => handleOpenEdit(emp)} className="cursor-pointer font-medium focus:bg-orange-50 focus:text-orange-600 rounded-lg py-2"><Edit className="mr-2 h-4 w-4 text-orange-500" /> Edit Profile & Role</DropdownMenuItem>
                              )}
                              {canDelete && (
                                <DropdownMenuItem onClick={() => { if (window.confirm('Hapus Karyawan ini secara permanen?')) deleteEmployee(emp.id).then(() => fetchEmployees(currentPage, searchTerm)); }} className="text-red-600 font-bold cursor-pointer focus:bg-red-50 focus:text-red-700 rounded-lg py-2"><Trash2 className="mr-2 h-4 w-4" /> Hapus Data</DropdownMenuItem>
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
            <span className="text-sm font-medium text-slate-500">Halaman {currentPage} dari Total {total} Data</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="rounded-xl bg-white border-slate-200 hover:bg-slate-50 font-semibold" disabled={!hasPrev || loading} onClick={() => setCurrentPage(p => p - 1)}><ChevronLeft className="h-4 w-4 mr-1" /> Prev</Button>
              <Button variant="outline" size="sm" className="rounded-xl bg-white border-slate-200 hover:bg-slate-50 font-semibold" disabled={!hasNext || loading} onClick={() => setCurrentPage(p => p + 1)}>Next <ChevronRight className="h-4 w-4 ml-1" /></Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[750px] rounded-[24px] border-none shadow-[0_8px_30px_rgb(0,0,0,0.08)] bg-white max-h-[90vh] overflow-y-auto custom-scrollbar">
          <DialogHeader className="pb-2">
            <DialogTitle className="text-2xl font-extrabold text-slate-900">{editId ? 'Edit Karyawan & Role' : 'Tambah Karyawan Baru'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="space-y-5 p-6 bg-slate-50/50 rounded-[20px] border border-slate-100">
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4" /> Akun & Keamanan
                </h3>

                {!editId && (
                  <div className="flex p-1 bg-white rounded-xl shadow-sm border border-slate-100">
                    <button type="button" onClick={() => setIsNewAccount(false)} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${!isNewAccount ? 'bg-orange-50 text-orange-600' : 'text-slate-400 hover:text-slate-600'}`}>Pilih Akun Lama</button>
                    <button type="button" onClick={() => setIsNewAccount(true)} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${isNewAccount ? 'bg-orange-50 text-orange-600' : 'text-slate-400 hover:text-slate-600'}`}>Buat Akun Baru</button>
                  </div>
                )}

                {isNewAccount && !editId ? (
                  <div className="space-y-4 animate-in fade-in duration-300">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-500 ml-1">Email</Label>
                      <Input required type="email" placeholder="contoh@email.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="h-11 bg-white rounded-xl border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all" />
                    </div>
                    <div className="flex gap-3">
                      <div className="space-y-1.5 flex-1">
                        <Label className="text-xs font-semibold text-slate-500 ml-1">First Name</Label>
                        <Input required placeholder="John" value={formData.first_name} onChange={(e) => setFormData({ ...formData, first_name: e.target.value })} className="h-11 bg-white rounded-xl border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all" />
                      </div>
                      <div className="space-y-1.5 flex-1">
                        <Label className="text-xs font-semibold text-slate-500 ml-1">Last Name</Label>
                        <Input required placeholder="Doe" value={formData.last_name} onChange={(e) => setFormData({ ...formData, last_name: e.target.value })} className="h-11 bg-white rounded-xl border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all" />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-500 ml-1">Password</Label>
                      <Input required type="password" placeholder="Minimal 8 karakter" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className="h-11 bg-white rounded-xl border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all" />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-500 ml-1">Pilih Pengguna yang Sudah Ada</Label>
                    <Select value={formData.user} onValueChange={(val) => setFormData({ ...formData, user: val })} disabled={!!editId}>
                      <SelectTrigger className="h-11 bg-white rounded-xl border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all">
                        <SelectValue placeholder="Klik untuk memilih user" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-slate-100 shadow-xl max-h-[200px]">
                        {users.map((u) => <SelectItem key={u.id} value={u.id.toString()} className="font-medium focus:bg-orange-50 focus:text-orange-600 rounded-lg">{u.first_name} {u.last_name} ({u.email})</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="space-y-2 mt-6 pt-5 border-t border-slate-200 border-dashed">
                  <Label className="text-red-600 font-bold flex items-center gap-1.5 ml-1">
                    <ShieldAlert className="w-3.5 h-3.5" /> Tetapkan Hak Akses (Role)
                  </Label>
                  <Select
                    value={formData.role}
                    onValueChange={(val) => setFormData({ ...formData, role: val })}
                    disabled={isProtectedRole(editId)}
                  >
                    <SelectTrigger className="h-11 rounded-xl bg-white border-red-200 focus:border-red-500 focus:ring-4 focus:ring-red-500/10 font-semibold text-slate-700">
                      <SelectValue placeholder="Pilih Role (Wajib untuk login)" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-slate-100 shadow-xl">
                      {roles.map((r: any) => (
                        <SelectItem key={r.id} value={r.id.toString()} className="font-bold text-slate-700 focus:bg-red-50 focus:text-red-700 rounded-lg py-2.5">{r.name}</SelectItem>
                      ))}
                      {isProtectedRole(editId) && (
                        <SelectItem value={formData.role} className="font-bold text-red-600 bg-red-50">{getProtectedRoleName(editId)} (Dilindungi)</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-5 p-6 bg-orange-50/40 rounded-[20px] border border-orange-100/50">
                <h3 className="text-xs font-black uppercase tracking-widest text-orange-600 flex items-center gap-2">
                  <Briefcase className="h-4 w-4" /> Data Pekerjaan
                </h3>
                <div className="space-y-4">
                  
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-600 ml-1">Nomor Induk Pegawai (NIP)</Label>
                    <Input required placeholder="Contoh: NIP-2024-001" value={formData.employee_id} onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })} className="h-11 rounded-xl bg-white border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all font-bold" />
                  </div>
                  
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-600 ml-1">Tanggal Bergabung</Label>
                    <Input required type="date" value={formData.hire_date} onChange={(e) => setFormData({ ...formData, hire_date: e.target.value })} className="h-11 rounded-xl bg-white border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all font-medium text-slate-600" />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-600 ml-1">Departemen</Label>
                    <Select value={formData.department} onValueChange={(val) => setFormData({ ...formData, department: val, position: '' })}>
                      <SelectTrigger className="h-11 rounded-xl bg-white border-slate-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all font-medium">
                        <SelectValue placeholder="Pilih Penempatan" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-slate-100 shadow-xl">
                        {departments.map((dept: any) => <SelectItem key={dept.id} value={dept.id.toString()} className="font-medium focus:bg-orange-50 focus:text-orange-600 rounded-lg">{dept.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-600 ml-1">Jabatan</Label>
                    <Select value={formData.position} onValueChange={(val) => setFormData({ ...formData, position: val })} disabled={!formData.department}>
                      <SelectTrigger className={`h-11 rounded-xl bg-white border-slate-200 transition-all font-medium ${!formData.department ? 'opacity-60 cursor-not-allowed' : 'focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10'}`}>
                        <SelectValue placeholder={formData.department ? "Pilih Posisi Jabatan" : "Pilih Departemen Dulu"} />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-slate-100 shadow-xl">
                        {filteredPositions.map((pos: any) => <SelectItem key={pos.id} value={pos.id.toString()} className="font-medium focus:bg-orange-50 focus:text-orange-600 rounded-lg">{pos.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-600 ml-1">Gaji Pokok (Rp)</Label>
                    <Input required type="number" placeholder="Contoh: 5000000" value={formData.salary} onChange={(e) => setFormData({ ...formData, salary: e.target.value })} className="h-11 rounded-xl bg-white border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all font-black text-emerald-600 tracking-wider" />
                  </div>

                </div>
              </div>
            </div>

            <DialogFooter className="pt-6 border-t border-slate-100 mt-6">
              <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} className="rounded-xl font-bold text-slate-500 hover:text-slate-700 h-11 px-6">Batal</Button>
              <Button type="submit" disabled={isSubmitting} className="bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl px-10 h-11 shadow-lg shadow-orange-500/25 transition-all active:scale-95 border-none">
                {isSubmitting ? <Loader2 className="animate-spin h-5 w-5" /> : 'Simpan Data Karyawan'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EmployeePage;