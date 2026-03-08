import { useDashboard } from '@/hooks/useDashboard';
import { useProfile } from '@/hooks/useProfile'; 
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Users, 
  Briefcase, 
  Activity, 
  Plus, 
  RefreshCw,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const { totalUsers, totalEmployees, recentEmployees, loading, error, refetch } = useDashboard();
  const { user } = useProfile();

  const roleName = (user?.role_detail?.name || user?.role_name || '').toLowerCase();
  const isSuperAdmin = roleName === 'super admin' || roleName === 'superadmin' || roleName === 'admin';
  const userPermissions = user?.permissions || user?.frontend_sidebar_access || [];
  
  const canViewEmployee = isSuperAdmin || userPermissions.includes('can_view_employee');
  const canViewUser = isSuperAdmin || userPermissions.includes('can_view_user');

  const getInitials = (firstName: string = '', lastName: string = '') => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || 'KR';
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Dashboard HR Payroll</h1>
          <p className="text-slate-500 font-medium mt-1">
            Ringkasan sistem dan manajemen data terkini.
          </p>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={refetch} 
            disabled={loading}
            className="rounded-xl bg-white border-slate-200 text-slate-600 hover:text-orange-500 hover:bg-orange-50 focus:ring-0 transition-all"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-orange-500' : ''}`} />
          </Button>
          {isSuperAdmin && (
            <Button asChild className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl shadow-lg shadow-orange-500/25 transition-all active:scale-95 border-none">
              <Link to="/employees">
                <Plus className="mr-2 h-4 w-4" /> Tambah Karyawan
              </Link>
            </Button>
          )}
        </div>
      </div>

      <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.08)] bg-gradient-to-tr from-orange-500 to-amber-400 rounded-3xl overflow-hidden relative">
        <div className="absolute top-0 right-0 p-8 opacity-20 pointer-events-none mix-blend-overlay">
          <Sparkles className="w-40 h-40 text-white" />
        </div>
        <CardContent className="p-8 md:p-10 flex flex-col md:flex-row items-center justify-between relative z-10">
          <div className="text-white space-y-2 text-center md:text-left">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
              Selamat datang kembali, {user?.first_name || 'Admin'}! 👋
            </h2>
            <p className="text-orange-50 max-w-xl font-medium">
              Sistem HR Payroll beroperasi dengan optimal hari ini. Anda memiliki akses sebagai {user?.role_detail?.name || user?.role_name || 'Administrator'} untuk mengelola data.
            </p>
          </div>
          <div className="mt-6 md:mt-0 hidden md:block">
            <div className="bg-white/20 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/30 text-white font-bold tracking-widest text-sm shadow-xl">
              {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-600 px-6 py-4 rounded-2xl flex items-center justify-between shadow-sm">
          <span className="font-semibold text-sm">{error}</span>
          <Button variant="outline" size="sm" onClick={refetch} className="border-red-200 text-red-600 hover:bg-red-100 hover:border-red-300 rounded-xl transition-colors">
            Coba Lagi
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {canViewUser && (
          <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white rounded-3xl hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow duration-300">
            <CardContent className="p-6 md:p-8 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold tracking-widest text-slate-400 uppercase">Total Pengguna</p>
                <h3 className="text-4xl font-extrabold text-slate-900 mt-2">
                  {loading ? <span className="text-slate-200 animate-pulse">...</span> : totalUsers}
                </h3>
              </div>
              <div className="h-16 w-16 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center">
                <Users className="h-8 w-8" />
              </div>
            </CardContent>
          </Card>
        )}

        {canViewEmployee && (
          <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white rounded-3xl hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow duration-300">
            <CardContent className="p-6 md:p-8 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold tracking-widest text-slate-400 uppercase">Total Karyawan</p>
                <h3 className="text-4xl font-extrabold text-slate-900 mt-2">
                  {loading ? <span className="text-slate-200 animate-pulse">...</span> : totalEmployees}
                </h3>
              </div>
              <div className="h-16 w-16 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center">
                <Briefcase className="h-8 w-8" />
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white rounded-3xl hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow duration-300">
          <CardContent className="p-6 md:p-8 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold tracking-widest text-slate-400 uppercase">Status API</p>
              <h3 className="text-3xl font-extrabold text-emerald-500 mt-2 flex items-center">
                Optimal
              </h3>
            </div>
            <div className="h-16 w-16 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
              <Activity className="h-8 w-8" />
            </div>
          </CardContent>
        </Card>
      </div>

      {canViewEmployee && (
        <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-3xl overflow-hidden bg-white">
          <CardHeader className="border-b border-slate-100 px-8 py-6 flex flex-row items-center justify-between bg-transparent">
            <div>
              <CardTitle className="text-xl font-extrabold text-slate-900">Karyawan Terbaru</CardTitle>
              <p className="text-sm text-slate-500 mt-1 font-medium">5 data karyawan yang terakhir ditambahkan</p>
            </div>
            <Button variant="ghost" className="text-orange-500 hover:bg-orange-50 hover:text-orange-600 font-bold rounded-xl" asChild>
              <Link to="/employees">
                Lihat Semua <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {loading && (
                <div className="p-12 text-center flex flex-col items-center justify-center">
                  <RefreshCw className="h-8 w-8 text-orange-400 animate-spin mb-4" />
                  <p className="text-slate-500 font-medium">Memuat data terbaru...</p>
                </div>
              )}

              {!loading && recentEmployees.length === 0 && !error && (
                <div className="p-12 text-center text-slate-400 font-medium flex flex-col items-center">
                  <Briefcase className="h-12 w-12 text-slate-200 mb-4" />
                  Belum ada data karyawan di sistem.
                </div>
              )}

              {!loading && recentEmployees.slice(0, 5).map((employee: any) => (
                <div key={employee.id} className="p-6 px-8 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-orange-50/40 transition-colors group cursor-pointer">
                  <div className="flex items-center gap-5">
                    <Avatar className="h-12 w-12 shadow-sm">
                      <AvatarFallback className="bg-gradient-to-tr from-orange-100 to-amber-100 text-orange-600 font-bold text-sm border border-orange-200/50">
                        {getInitials(employee.user_detail?.first_name, employee.user_detail?.last_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-bold text-slate-900 group-hover:text-orange-600 transition-colors text-lg">
                        {employee.user_detail?.first_name} {employee.user_detail?.last_name}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-md">
                          {employee.employee_id}
                        </span>
                        <span className="text-sm font-medium text-slate-500">{employee.department_detail?.name || '-'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 sm:mt-0 sm:text-right flex items-center sm:block justify-between border-t sm:border-t-0 border-slate-100 pt-3 sm:pt-0">
                    <p className="font-bold text-slate-700 bg-slate-50 sm:bg-transparent px-3 py-1 sm:p-0 rounded-lg text-sm sm:text-base">
                      {employee.position_detail?.name || '-'}
                    </p>
                    <p className="text-xs font-semibold text-slate-400 mt-1">
                      Bergabung: {new Date(employee.hire_date).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminDashboard;