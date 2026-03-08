import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth'; 
import { toast } from 'sonner'; 
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Lock, Mail, Eye, EyeOff, ShieldCheck, Loader2 } from 'lucide-react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const success = await login(email, password);
    
    if (success) {
      toast.success('Login berhasil!');
      navigate('/dashboard');
    } else {
      toast.error('Email atau Password salah.');
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 p-4">
      <div className="absolute top-[-10%] left-[-10%] h-[40%] w-[40%] rounded-full bg-orange-500/10 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] h-[40%] w-[40%] rounded-full bg-amber-400/10 blur-[120px]" />

      <div className="relative w-full max-w-[450px] transition-all duration-500 hover:scale-[1.01]">
        <Card className="border-none bg-white shadow-[0_8px_30px_rgb(0,0,0,0.06)] rounded-3xl overflow-hidden">
          <CardHeader className="space-y-3 pb-8 pt-10">
            <div className="mx-auto mb-2 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-orange-500 to-orange-400 shadow-lg shadow-orange-500/30">
              <ShieldCheck className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-3xl font-extrabold tracking-tight text-center text-slate-900">
              HR Payroll
            </CardTitle>
            <CardDescription className="text-center text-slate-500 font-medium">
              Sistem Manajemen Keuangan Modern <br />
              <span className="text-xs font-medium text-slate-400">Bentang Inspira Teknologi</span>
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6">
              <div className="space-y-2.5">
                <Label htmlFor="email" className="text-slate-700 font-semibold ml-1">Email Address</Label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 transition-colors group-focus-within:text-orange-500" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@company.com"
                    className="h-12 border-slate-200 bg-slate-50/50 pl-12 text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/10 rounded-xl transition-all font-medium"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <Label htmlFor="password" className="text-slate-700 font-semibold ml-1">Password</Label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 transition-colors group-focus-within:text-orange-500" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="h-12 border-slate-200 bg-slate-50/50 pl-12 pr-12 text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/10 rounded-xl transition-all font-medium"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-3.5 text-slate-400 hover:text-orange-500 transition-colors focus:outline-none"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <Button 
                className="w-full h-12 mt-6 bg-orange-500 hover:bg-orange-600 text-white font-bold text-base rounded-xl shadow-lg shadow-orange-500/25 transition-all active:scale-[0.98] disabled:opacity-70" 
                type="submit"
                disabled={loading}
              >
                {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : 'Masuk'}
              </Button>
            </CardContent>

            <div className="px-6 pb-8 pt-2 text-center">
              <p className="text-xs text-slate-400 font-medium">
                &copy; {new Date().getFullYear()} PT. Bentang Inspira Teknologi. <br />
                All rights reserved.
              </p>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;