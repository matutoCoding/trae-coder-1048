import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Map, Ship, FlaskConical, Database, Bot,
  Gauge, FileText, ChevronLeft, ChevronRight, Bell, User,
  Search, Waves, Network
} from 'lucide-react';
import { useAppStore } from '@/store';
import { cn } from '@/lib/utils';

interface NavItem {
  path: string;
  icon: typeof LayoutDashboard;
  label: string;
  children?: { path: string; label: string }[];
}

const navItems: NavItem[] = [
  { path: '/', icon: LayoutDashboard, label: '工作台' },
  { path: '/blocks', icon: Map, label: '勘查区块' },
  { path: '/voyages', icon: Ship, label: '航次计划' },
  { path: '/sampling', icon: FlaskConical, label: '海底取样', children: [
    { path: '/sampling', label: '取样记录' },
    { path: '/sampling/analysis', label: '样品分析' },
  ]},
  { path: '/data/topography', icon: Database, label: '数据采集', children: [
    { path: '/data/topography', label: '海底地形测量' },
    { path: '/data/ctd', label: '温盐深数据' },
    { path: '/data/environment', label: '环境基线调查' },
  ]},
  { path: '/equipment/robots', icon: Bot, label: '设备管理', children: [
    { path: '/equipment/robots', label: '水下机器人管理' },
    { path: '/equipment/maintenance', label: '设备维护' },
  ]},
  { path: '/assessment', icon: Gauge, label: '资源评估' },
  { path: '/reports', icon: FileText, label: '报告生成' },
];

export default function Layout() {
  const { sidebarCollapsed, toggleSidebar } = useAppStore();
  const [expanded, setExpanded] = useState<string | null>(null);
  const location = useLocation();

  const isActive = (path: string, children?: unknown) => {
    if (path === '/') return location.pathname === '/';
    if (children && Array.isArray(children) && children.length > 0) return location.pathname.startsWith(path);
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <div className="min-h-screen flex bg-abyss text-slate-200 grid-bg">
      <div className="fixed inset-0 bg-radial-glow pointer-events-none" />
      
      <aside className={cn(
        'relative z-20 flex flex-col border-r border-white/10 bg-abyss-dark/80 backdrop-blur-2xl transition-all duration-300',
        sidebarCollapsed ? 'w-20' : 'w-64'
      )}>
        <div className="h-16 flex items-center px-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ocean-400 to-deep-500 flex items-center justify-center shadow-lg shadow-ocean-500/30">
              <Waves className="w-5 h-5 text-white" />
            </div>
            {!sidebarCollapsed && (
              <div>
                <h1 className="font-display font-bold text-lg text-gradient-ocean">DeepSea</h1>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest">Mining Explorer</p>
              </div>
            )}
          </div>
        </div>

        <nav className="flex-1 py-4 px-3 overflow-y-auto scrollbar-thin space-y-1">
          {navItems.map((item) => {
            const active = isActive(item.path, item.children);
            return (
              <div key={item.path}>
                <NavLink
                  to={item.children ? item.children[0].path : item.path}
                  onClick={() => item.children && setExpanded(expanded === item.path ? null : item.path)}
                  className={cn(
                    'nav-item group',
                    active && 'nav-item-active'
                  )}
                >
                  <item.icon className={cn(
                    'w-5 h-5 shrink-0 transition-colors',
                    active ? 'text-ocean-400' : 'text-slate-400 group-hover:text-ocean-300'
                  )} />
                  {!sidebarCollapsed && (
                    <>
                      <span className="flex-1 text-sm font-medium">{item.label}</span>
                      {item.children && (
                        <ChevronRight className={cn(
                          'w-4 h-4 transition-transform',
                          expanded === item.path && 'rotate-90'
                        )} />
                      )}
                    </>
                  )}
                </NavLink>
                {!sidebarCollapsed && item.children && (expanded === item.path || active) && (
                  <div className="ml-8 mt-1 space-y-1 border-l border-white/10 pl-3">
                    {item.children.map((child) => (
                      <NavLink
                        key={child.path}
                        to={child.path}
                        className={({ isActive }) => cn(
                          'block py-2 px-3 rounded-md text-xs transition-colors',
                          isActive
                            ? 'text-ocean-300 bg-ocean-500/10'
                            : 'text-slate-400 hover:text-white hover:bg-white/5'
                        )}
                      >
                        {child.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button
            onClick={toggleSidebar}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : (
              <><ChevronLeft className="w-4 h-4" /><span className="text-xs">收起侧栏</span></>
            )}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 flex items-center justify-between px-6 border-b border-white/10 bg-abyss/60 backdrop-blur-xl relative z-10">
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 w-80">
              <Search className="w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="搜索航次、样品、设备..."
                className="bg-transparent text-sm text-white placeholder-slate-500 outline-none w-full"
              />
              <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-slate-400">Ctrl+K</kbd>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-ocean-400 animate-pulse" />
            </button>
            <div className="h-6 w-px bg-white/10" />
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-ocean-400 to-deep-600 flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-white">项目管理员</p>
                <p className="text-[10px] text-slate-400">深海勘查项目组</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto scrollbar-thin relative z-0">
          <div className="p-6 animate-fade-in-up">
            <Outlet />
          </div>
        </main>

        <footer className="h-10 flex items-center justify-between px-6 border-t border-white/10 bg-abyss-dark/50 text-[11px] text-slate-500">
          <div className="flex items-center gap-2">
            <Network className="w-3 h-3 text-ocean-400" />
            <span>深海采矿勘查数据平台 v1.0.0</span>
          </div>
          <div>© 2025 大洋矿产资源研究开发协会</div>
        </footer>
      </div>
    </div>
  );
}
