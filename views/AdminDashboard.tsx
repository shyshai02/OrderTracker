
import React, { useState, useRef, useEffect, memo } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate, Link } from 'react-router-dom';
import Sidebar from '../component/Sidebar';
import DashboardHome from './admin/DashboardHome';
import PendingRequests from './admin/PendingRequests';
import ClientList from './admin/ClientList';
import AddTransaction from './admin/AddTransaction';
import RobloxList from './admin/RobloxList';
import MLList from './admin/MLList';
import VisualLists from './admin/VisualLists';
import Settings from './admin/Settings';
import { 
  Menu, Settings as SettingsIcon, Sun, Moon, LogOut, ShieldAlert,
  LayoutDashboard, History, Users, PlusCircle, Gamepad2, Sword, Image as ImageIcon
} from 'lucide-react';
import { useApp } from '../AppContext';

const AdminDashboard: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { state, logout, isAdminDarkMode, toggleAdminDarkMode } = useApp();
  const { settings } = state;

  const hasBg = !!settings.backgroundUrl;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.pathname]);

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('dashboard')) return 'OVERVIEW';
    if (path.includes('pending')) return 'PENDING';
    if (path.includes('clients')) return 'CLIENTS';
    if (path.includes('add-transaction')) return 'ADD TX';
    if (path.includes('roblox')) return 'ROBLOX';
    if (path.includes('ml')) return 'MLBB';
    if (path.includes('prices')) return 'PRICES';
    if (path.includes('settings')) return 'SETTINGS';
    return 'ADMIN';
  };

  const navItems = [
    { icon: LayoutDashboard, path: '/admin/dashboard', label: 'Dash' },
    { icon: History, path: '/admin/pending', label: 'Pending' },
    { icon: Users, path: '/admin/clients', label: 'Clients' },
    { icon: PlusCircle, path: '/admin/add-transaction', label: 'Add' },
    { icon: Gamepad2, path: '/admin/roblox', label: 'Roblox' },
    { icon: Sword, path: '/admin/ml', label: 'ML' },
    { icon: ImageIcon, path: '/admin/prices', label: 'Prices' },
  ];

  return (
    <div className={`h-screen w-screen transition-all duration-700 ease-in-out overflow-hidden flex flex-col ${
      isAdminDarkMode ? 'dark text-slate-100' : 'text-white'
    } ${hasBg ? 'bg-transparent' : (isAdminDarkMode ? 'bg-slate-950' : 'bg-slate-900')}`}>
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
        
        <div className="flex-1 flex flex-col min-w-0 relative h-full">
          <header className={`h-16 md:h-20 border-b flex items-center justify-between px-6 md:px-12 shrink-0 z-40 sticky top-0 transition-all duration-700 ${
            isAdminDarkMode 
              ? 'bg-slate-950/40 border-white/5' 
              : 'bg-white/5 border-white/10'
          } backdrop-blur-2xl`}>
            <div className="flex items-center gap-4">
              {/* Menu button hidden on mobile (md breakpoint) */}
              <button 
                onClick={() => setIsSidebarOpen(true)} 
                className={`hidden md:flex p-2 rounded-xl transition-all ${isAdminDarkMode ? 'text-slate-400 hover:bg-white/10' : 'text-white hover:bg-white/10'}`}
              >
                <Menu size={18} />
              </button>
              <h2 className="font-black text-sm md:text-base tracking-tighter uppercase leading-none text-white">{getPageTitle()}</h2>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative" ref={profileRef}>
                <button onClick={() => setIsProfileOpen(!isProfileOpen)} className={`flex items-center gap-2 p-1 rounded-[1.5rem] border transition-all duration-700 ${isAdminDarkMode ? 'bg-slate-900/40 border-white/5' : 'bg-white/10 border-white/20 shadow-xl'} backdrop-blur-md active:scale-95`}>
                  <div className="w-8 h-8 bg-brand-blue rounded-lg flex items-center justify-center text-white font-black overflow-hidden shrink-0 text-[10px] shadow-lg shadow-brand-blue/20">
                     {settings.adminProfilePic ? <img src={settings.adminProfilePic} className="w-full h-full object-cover" alt="Admin" /> : settings.adminUsername.charAt(0).toUpperCase()}
                  </div>
                </button>

                <div className={`absolute top-full right-0 mt-3 w-56 rounded-[1.5rem] p-2 shadow-2xl border transition-all duration-500 origin-top-right z-50 backdrop-blur-3xl ${isAdminDarkMode ? 'bg-slate-900 border-white/10' : 'bg-white/20 border-white/30'} ${isProfileOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'}`}>
                  <div className="space-y-0.5">
                    <button onClick={() => { setIsProfileOpen(false); toggleAdminDarkMode(); }} className={`w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest ${isAdminDarkMode ? 'text-slate-300 hover:bg-white/10' : 'text-white hover:bg-white/10'}`}>
                      {isAdminDarkMode ? <Sun size={14} /> : <Moon size={14} />} <span>Theme Toggle</span>
                    </button>
                    <button onClick={() => { setIsProfileOpen(false); navigate('/admin/settings'); }} className={`w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest ${isAdminDarkMode ? 'text-slate-300 hover:bg-white/10' : 'text-white hover:bg-white/10'}`}>
                      <SettingsIcon size={14} /> <span>System Settings</span>
                    </button>
                    <div className={`h-[1px] my-1.5 ${isAdminDarkMode ? 'bg-white/5' : 'bg-white/10'}`}></div>
                    <button onClick={() => { setIsProfileOpen(false); setShowLogoutConfirm(true); }} className="w-full flex items-center gap-2.5 px-3 py-3 rounded-xl text-rose-500 hover:bg-rose-500/10 text-[9px] font-black uppercase tracking-widest">
                      <LogOut size={14} /> <span>Terminate Session</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <div ref={scrollRef} className="flex-1 overflow-y-auto overflow-x-hidden relative transition-all duration-300 bg-transparent scroll-smooth pb-32 md:pb-12">
            <div key={location.pathname} className="max-w-7xl mx-auto w-full p-4 md:p-10 min-h-full route-change-anim">
              <Routes location={location}>
                <Route path="dashboard" element={<DashboardHome />} />
                <Route path="pending" element={<PendingRequests />} />
                <Route path="clients" element={<ClientList />} />
                <Route path="add-transaction" element={<AddTransaction />} />
                <Route path="roblox" element={<RobloxList />} />
                <Route path="ml" element={<MLList />} />
                <Route path="prices" element={<VisualLists />} />
                <Route path="settings" element={<Settings />} />
                <Route path="*" element={<Navigate to="dashboard" replace />} />
              </Routes>
            </div>
          </div>

          <nav className={`md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm h-16 rounded-[2rem] border flex items-center justify-around px-2 z-[50] backdrop-blur-3xl shadow-2xl transition-all duration-700 pb-safe ${isAdminDarkMode ? 'bg-slate-900/95 border-white/10' : 'bg-white/10 border-white/20'}`}>
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path} className={`flex flex-col items-center justify-center gap-1 transition-all px-0.5 py-1 rounded-xl flex-1 ${isActive ? 'text-brand-blue scale-110' : 'text-white/60'}`}>
                  <div className={`p-1 rounded-lg transition-colors ${isActive ? (isAdminDarkMode ? 'bg-brand-blue/10' : 'bg-white/10') : 'bg-transparent'}`}>
                    <item.icon size={16} strokeWidth={isActive ? 3 : 2} />
                  </div>
                  <span className={`text-[6px] font-black uppercase tracking-tighter whitespace-nowrap ${isActive ? 'opacity-100' : 'opacity-80'}`}>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/90 backdrop-blur-md animate-fadeIn overflow-y-auto no-scrollbar">
          <div className={`rounded-3xl p-8 max-w-[340px] w-full shadow-2xl border text-center animate-scaleUp transition-all duration-700 relative z-10 my-auto ${isAdminDarkMode ? 'bg-slate-900 border-white/10' : 'bg-white/10 border-white/20 backdrop-blur-3xl'}`}>
            <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500 shadow-inner"><ShieldAlert size={28} /></div>
            <h3 className="text-lg font-black mb-1 uppercase tracking-tight text-white">Logout?</h3>
            <p className="text-[9px] font-black opacity-40 uppercase tracking-widest mb-8 text-white/60">Terminate administrative session.</p>
            <div className="flex flex-col gap-2">
              <button onClick={() => { logout(); navigate('/login'); }} className="w-full py-4 bg-rose-600 text-white font-black rounded-xl text-[10px] uppercase tracking-widest active:scale-95 shadow-xl shadow-rose-600/20 transition-all">Yes, Log Out</button>
              <button onClick={() => setShowLogoutConfirm(false)} className={`w-full py-3 font-black rounded-xl uppercase text-[9px] tracking-widest opacity-50 text-white/60`}>Cancel</button>
            </div>
          </div>
          <div className="absolute inset-0 z-0 cursor-pointer" onClick={() => setShowLogoutConfirm(false)}></div>
        </div>
      )}
    </div>
  );
};

export default memo(AdminDashboard);
