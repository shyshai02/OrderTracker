
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Users, PlusCircle, 
  Gamepad2, Sword, X, Image as ImageIcon,
  History, Shield, Database
} from 'lucide-react';
import { useApp } from '../AppContext';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
  const location = useLocation();
  const { state, isAdminDarkMode } = useApp();
  const { settings } = state;
  const hasBg = !!settings.backgroundUrl;

  const sections = [
    {
      title: 'COMMAND CENTER',
      items: [
        { icon: LayoutDashboard, path: '/admin/dashboard', label: 'DASHBOARD' },
        { icon: History, path: '/admin/pending', label: 'PENDING REQUEST' },
        { icon: Users, path: '/admin/clients', label: 'CLIENT LIST' },
        { icon: PlusCircle, path: '/admin/add-transaction', label: 'ADD TRANSACTION' },
        { icon: Gamepad2, path: '/admin/roblox', label: 'ROBLOX LIST' },
        { icon: Sword, path: '/admin/ml', label: 'ML LIST' },
        { icon: ImageIcon, path: '/admin/prices', label: 'PRICE LIST' },
      ]
    }
  ];

  const glassStyle = isAdminDarkMode 
    ? 'bg-slate-950/90 border-white/5 shadow-2xl backdrop-blur-3xl' 
    : 'bg-white/10 border-white/20 shadow-2xl backdrop-blur-3xl text-white';

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[60] transition-opacity duration-700 ease-in-out md:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      />

      {/* Desktop Overlay (when explicit sidebar mode is used) */}
      <div 
        className={`fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-[60] transition-opacity duration-700 ease-in-out hidden md:block ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      />

      <aside className={`
        fixed top-0 left-0 h-screen w-[280px] flex flex-col shrink-0 transition-all duration-700 z-[70] border-r
        ${glassStyle}
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        ease-[cubic-bezier(0.16,1,0.3,1)]
      `}>
        <div className={`h-20 flex items-center px-8 justify-between border-b shrink-0 transition-colors duration-700 ${isAdminDarkMode ? 'border-white/5' : 'border-white/10'}`}>
          <div className="flex items-center gap-3">
             <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-xl group ${isAdminDarkMode ? 'bg-brand-blue shadow-brand-blue/30' : 'bg-white shadow-white/10'}`}>
                <Shield size={20} fill="currentColor" className={`group-hover:scale-110 transition-transform duration-500 ${isAdminDarkMode ? '' : 'text-brand-blue'}`} />
             </div>
             <div>
                <h2 className={`font-black text-xs tracking-tight leading-none uppercase transition-colors duration-700 text-white`}>{settings.systemName}</h2>
                <div className="flex items-center gap-1.5 mt-1">
                   <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse"></div>
                   <p className="text-[7px] font-black text-brand-blue uppercase tracking-widest opacity-80">ACTIVE</p>
                </div>
             </div>
          </div>
          <button 
            className={`p-2 rounded-lg transition-all active:scale-90 ${isAdminDarkMode ? 'text-slate-400 hover:bg-white/10' : 'text-white hover:bg-white/10'}`} 
            onClick={() => setIsOpen(false)}
          >
            <X size={18}/>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-8 px-4 space-y-10 no-scrollbar">
          {sections.map((section, idx) => (
            <div key={idx} className="space-y-2 pb-24">
              <h3 className={`px-4 text-[8px] font-black uppercase tracking-[0.3em] mb-3 transition-colors duration-700 ${isAdminDarkMode ? 'text-slate-500' : 'text-white/30'}`}>{section.title}</h3>
              {section.items.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsOpen(false)} 
                    className={`
                      flex items-center gap-3.5 px-4 py-3.5 rounded-xl font-black text-[10px] transition-all duration-500 group
                      ${isActive 
                        ? (isAdminDarkMode ? 'bg-brand-blue text-white shadow-xl' : 'bg-white text-brand-blue shadow-lg') + ' translate-x-2' 
                        : (isAdminDarkMode ? 'text-slate-400 hover:bg-white/5 hover:text-white' : 'text-white/60 hover:bg-white/10 hover:text-white') + ' hover:translate-x-1'}
                    `}
                  >
                    <item.icon size={16} className={`${isActive ? (isAdminDarkMode ? 'text-white' : 'text-brand-blue') : (isAdminDarkMode ? 'text-slate-400' : 'text-white/60') + ' group-hover:text-white'} transition-colors duration-500`} />
                    <span className="tracking-widest uppercase">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        <div className={`p-6 border-t transition-colors duration-700 ${isAdminDarkMode ? 'border-white/5' : 'border-white/10'}`}>
           <div className={`p-4 rounded-xl border flex items-center justify-between gap-3 transition-all duration-700 ${isAdminDarkMode ? 'bg-white/5 border-white/5' : 'bg-white/5 border-white/10'}`}>
              <div className="space-y-0.5">
                 <p className="text-[7px] font-black text-slate-500 uppercase tracking-widest">Database</p>
                 <p className="text-[9px] font-black text-emerald-500 tracking-tighter uppercase">ONLINE</p>
              </div>
              <Database size={14} className="text-emerald-500 animate-pulse" />
           </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
