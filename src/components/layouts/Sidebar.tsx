// src/components/layouts/Sidebar.tsx
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ShieldCheck, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import * as LucideIcons from 'lucide-react';

interface NavChild {
  title: string;
  href: string;
}

interface NavItem {
  type?: 'label' | 'divider';
  title?: string;
  icon?: string;
  href?: string;
  children?: NavChild[]; 
}

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (value: boolean) => void;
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

export default function Sidebar({ isCollapsed, setIsCollapsed, navItems }: SidebarProps) {
  const location = useLocation();
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});

  const toggleMenu = (title: string) => {
    setOpenMenus((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const isChildActive = (children: NavChild[]) => {
    return children.some((child) => location.pathname.startsWith(child.href));
  };

  return (
    <aside
      className={`hidden relative border-r border-slate-200/80 bg-white/95 backdrop-blur-xl transition-all duration-300 ease-in-out sm:flex flex-col shadow-[4px_0_24px_-15px_rgba(0,0,0,0.1)] z-40 h-screen sticky top-0 ${
        isCollapsed ? 'w-20' : 'w-[280px]'
      }`}
    >
      <Button
        variant="outline"
        size="icon"
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3.5 top-7 z-50 h-7 w-7 rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm hover:text-orange-500 hover:bg-orange-50 hover:scale-110 transition-all focus:ring-0"
      >
        {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </Button>

      <div className={`flex h-20 items-center border-b border-slate-100 transition-all ${isCollapsed ? 'justify-center' : 'px-8'}`}>
        <div className="flex items-center gap-3 cursor-pointer overflow-hidden whitespace-nowrap">
          <div className="h-9 w-9 bg-gradient-to-tr from-orange-500 to-orange-400 rounded-xl flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
            <ShieldCheck className="h-5 w-5 text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col animate-in fade-in duration-300">
              <span className="text-xl font-extrabold tracking-tight text-slate-900 leading-none">HR Payroll</span>
              <span className="text-[10px] font-bold text-orange-500 tracking-widest mt-0.5 uppercase">SYSTEM</span>
            </div>
          )}
        </div>
      </div>

      <nav className="flex flex-col gap-1.5 px-4 py-6 overflow-y-auto overflow-x-hidden custom-scrollbar flex-1">
        {navItems.map((item, index) => {
          
          if (item.type === 'label') {
            return !isCollapsed ? (
              <div key={`label-${index}`} className="px-4 mt-6 mb-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                  {item.title}
                </p>
              </div>
            ) : (
              <div key={`label-${index}`} className="mx-auto my-4 h-px w-6 bg-slate-200/60" />
            );
          }

          if (item.type === 'divider') {
            return <hr key={`div-${index}`} className="my-3 border-slate-100 mx-4" />;
          }

          if (item.children) {
            const hasActiveChild = isChildActive(item.children);
            const isOpen = openMenus[item.title!] || hasActiveChild;

            return (
              <div key={index} className="flex flex-col">
                <div
                  onClick={() => !isCollapsed && toggleMenu(item.title!)}
                  className={`group relative flex cursor-pointer items-center justify-between rounded-2xl px-3.5 py-3 transition-all duration-200 font-semibold text-sm ${
                    hasActiveChild
                      ? 'bg-orange-50 text-orange-600'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                  } ${isCollapsed ? 'justify-center px-0' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    <DynamicIcon name={item.icon || 'circle'} className={`w-5 h-5 ${hasActiveChild ? 'text-orange-500' : 'text-slate-400 group-hover:text-slate-600'}`} />
                    {!isCollapsed && <span className="truncate whitespace-nowrap">{item.title}</span>}
                  </div>

                  {!isCollapsed && (
                    <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${isOpen ? 'rotate-180 text-orange-500' : 'text-slate-400'}`} />
                  )}

                  {isCollapsed && (
                    <div className="absolute left-14 top-0 hidden group-hover:block rounded-xl bg-slate-900 py-3 text-white shadow-xl z-50 w-56 animate-in fade-in zoom-in-95 duration-200">
                      <div className="px-4 pb-2 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-700/50 mb-2">
                        {item.title}
                      </div>
                      <div className="flex flex-col gap-1">
                        {item.children.map((child, idx) => (
                          <Link key={idx} to={child.href} className="block px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors">
                            {child.title}
                          </Link>
                        ))}
                      </div>
                      <div className="absolute top-4 -left-1 w-3 h-3 bg-slate-900 rotate-45 rounded-sm" />
                    </div>
                  )}
                </div>

                {!isCollapsed && isOpen && (
                  <div className="mt-1 mb-2 ml-[22px] pl-4 border-l-2 border-slate-100 flex flex-col gap-1.5 animate-in slide-in-from-top-2 fade-in duration-200">
                    {item.children.map((child, childIndex) => {
                      const isChildActivePath = location.pathname.startsWith(child.href);
                      return (
                        <Link
                          key={childIndex}
                          to={child.href}
                          className={`flex items-center gap-3 rounded-xl px-4 py-2.5 transition-all text-sm font-medium ${
                            isChildActivePath
                              ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                          }`}
                        >
                          <div className={`h-1.5 w-1.5 rounded-full ${isChildActivePath ? 'bg-white' : 'bg-slate-300'}`} />
                          <span className="truncate">{child.title}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          const isActive = location.pathname.startsWith(item.href || '/xxxx');
          
          return (
            <Link
              key={index}
              to={item.href || '#'}
              className={`group relative flex items-center gap-3 rounded-2xl px-3.5 py-3 transition-all duration-200 font-semibold text-sm ${
                isActive
                  ? 'bg-gradient-to-r from-orange-50/80 to-transparent text-orange-600'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              } ${isCollapsed ? 'justify-center px-0' : ''}`}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1/2 w-1 bg-orange-500 rounded-r-md" />
              )}

              <div className={`transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}>
                <DynamicIcon name={item.icon || 'circle'} className={`w-5 h-5 ${isActive ? 'text-orange-500' : 'text-slate-400 group-hover:text-slate-600'}`} />
              </div>

              {!isCollapsed && (
                <span className="truncate whitespace-nowrap">{item.title}</span>
              )}

              {isCollapsed && (
                <div className="absolute left-14 rounded-lg bg-slate-900 px-3 py-2 text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 font-medium shadow-xl">
                  {item.title}
                  <div className="absolute top-1/2 -translate-y-1/2 -left-1 w-2 h-2 bg-slate-900 rotate-45 rounded-sm" />
                </div>
              )}
            </Link>
          );
        })}
      </nav>
      
      {!isCollapsed && (
        <div className="p-6 border-t border-slate-100">
          <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3 border border-slate-100/50">
            <div className="h-8 w-8 rounded-full bg-orange-100 text-orange-500 flex items-center justify-center shrink-0">
              <span className="font-bold text-xs">V1</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-700">Core Engine</span>
              <span className="text-[10px] text-slate-400">Stable Release</span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}