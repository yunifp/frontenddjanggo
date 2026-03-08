// src/components/layouts/Navbar.tsx
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Link } from 'react-router-dom';
import { Menu, LogOut, Settings, User as UserIcon, BellIcon, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetDescription
} from '@/components/ui/sheet';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import * as LucideIcons from 'lucide-react';

interface NavItem {
  type?: 'label' | 'divider';
  title?: string;
  icon?: string;
  href?: string;
}

interface HeaderProps {
  pathname: string;
  navItems: NavItem[];
}

const DynamicIcon = ({ name, className }: { name: string; className?: string }) => {
  const formattedName = name
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');

  const IconComponent = (LucideIcons as any)[formattedName] || LucideIcons.Circle;
  return <IconComponent className={className} />;
};

export default function Navbar({ pathname, navItems }: HeaderProps) {
  const { logout } = useAuth();
  const { user } = useProfile();
  
  const unreadCount = 3;

  const handleLogout = async () => {
    await logout();
  };

  const displayName = user ? `${user.first_name} ${user.last_name}` : 'Memuat...';
  const displayEmail = user?.email || 'email@domain.com';
  const displayRole = user?.role_name || 'Administrator';

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  const validNavItems = navItems.filter(item => !item.type || item.type === 'label' === false);

  return (
    <header className="flex h-20 items-center gap-4 border-b border-slate-200/80 bg-white/70 backdrop-blur-xl px-6 justify-between sticky top-0 z-30 shadow-[0_4px_20px_-15px_rgba(0,0,0,0.05)]">
      <div className="flex items-center gap-4 flex-1">
        <Sheet>
          <SheetTrigger asChild>
            <Button size="icon" variant="ghost" className="sm:hidden rounded-xl hover:bg-slate-100 text-slate-500">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>

          <SheetContent side="left" className="bg-white/95 backdrop-blur-xl border-slate-200/50 p-6 w-[280px]">
            <SheetTitle className="sr-only">Menu Navigasi</SheetTitle>
            <SheetDescription className="sr-only">Navigasi aplikasi HR Payroll.</SheetDescription>

            <div className="flex items-center gap-3 mb-10 mt-2 px-2">
              <div className="h-10 w-10 bg-gradient-to-tr from-orange-500 to-orange-400 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30">
                <ShieldCheck className="h-6 w-6 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent leading-none">HR Payroll</span>
                <span className="text-[10px] font-bold text-orange-500 tracking-widest mt-0.5 uppercase">SYSTEM</span>
              </div>
            </div>

            <nav className="flex flex-col gap-1.5">
              {validNavItems.map((item, index) => {
                if (item.type === 'divider') return <hr key={index} className="my-3 border-slate-100" />;
                const isActive = pathname.startsWith(item.href || '/xxxx');

                return (
                  <Link
                    key={index}
                    to={item.href || '#'}
                    className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl font-semibold text-sm transition-all duration-300 ${
                      isActive
                        ? 'bg-orange-50 text-orange-600 shadow-sm ring-1 ring-orange-500/10'
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <DynamicIcon name={item.icon || 'circle'} className={`w-5 h-5 ${isActive ? 'text-orange-500' : 'text-slate-400'}`} />
                    <span>{item.title}</span>
                  </Link>
                );
              })}
            </nav>
          </SheetContent>
        </Sheet>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full h-10 w-10 text-slate-500 hover:text-orange-600 hover:bg-orange-50 relative transition-colors focus:ring-0"
        >
          <BellIcon className="h-5 w-5" />
          {unreadCount > 0 && (
            <>
              <span className="absolute top-2 right-2 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500 border-2 border-white"></span>
              </span>
            </>
          )}
        </Button>

        <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block"></div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="pl-1.5 pr-4 py-1.5 h-auto rounded-full hover:bg-slate-50 transition-all gap-3 border border-transparent hover:border-slate-200 hover:shadow-[0_2px_8px_-4px_rgba(0,0,0,0.1)] focus:ring-0"
            >
              <Avatar className="h-9 w-9 rounded-full ring-2 ring-white shadow-sm">
                <AvatarFallback className="bg-gradient-to-tr from-orange-500 to-orange-400 text-white text-xs font-bold">
                  {getInitials(displayName)}
                </AvatarFallback>
              </Avatar>

              <div className="hidden md:flex flex-col items-start">
                <span className="text-sm font-bold text-slate-800 leading-none">
                  {displayName}
                </span>
                <span className="text-[10px] font-medium text-slate-500 mt-1">
                  {displayRole}
                </span>
              </div>
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-64 p-2 rounded-2xl border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.08)] bg-white/95 backdrop-blur-xl">
            <div className="px-4 py-3 mb-2 border-b border-slate-100 bg-slate-50/50 rounded-xl">
              <p className="text-sm font-bold text-slate-900 truncate">{displayName}</p>
              <p className="text-xs font-medium text-slate-500 truncate mt-0.5">{displayEmail}</p>
            </div>

            <DropdownMenuItem className="rounded-xl py-2.5 cursor-pointer focus:bg-orange-50 focus:text-orange-600 transition-colors">
              <UserIcon className="mr-3 h-4 w-4 text-orange-500/80" />
              <span className="font-semibold text-sm">Profil Saya</span>
            </DropdownMenuItem>

            <DropdownMenuItem className="rounded-xl py-2.5 cursor-pointer focus:bg-orange-50 focus:text-orange-600 transition-colors">
              <Settings className="mr-3 h-4 w-4 text-orange-500/80" />
              <span className="font-semibold text-sm">Pengaturan</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator className="bg-slate-100 my-2" />

            <DropdownMenuItem
              onClick={handleLogout}
              className="text-red-600 focus:text-red-700 focus:bg-red-50 cursor-pointer rounded-xl py-2.5 font-bold transition-colors"
            >
              <LogOut className="mr-3 h-4 w-4" />
              Keluar Sistem
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}