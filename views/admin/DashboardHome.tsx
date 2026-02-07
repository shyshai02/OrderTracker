
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, Gamepad2, Sword, Activity, 
  ShieldCheck, History, LayoutDashboard, PlusCircle, 
  Database, Zap
} from 'lucide-react';
import { useApp } from '../../AppContext';
import { TransactionStatus } from '../../types';

const DashboardHome: React.FC = () => {
  const { state, isAdminDarkMode } = useApp();
  const navigate = useNavigate();

  const pendingCount = state.clients.filter(c => c.status === 'PENDING').length;
  const activeRobloxCount = state.robloxTransactions.filter(t => t.status !== TransactionStatus.DONE && t.status !== TransactionStatus.CANCELLED).length;
  const activeMLCount = state.mlTransactions.filter(t => t.status !== TransactionStatus.DONE && t.status !== TransactionStatus.CANCELLED).length;

  const commandGrid = [
    { 
      label: 'DASHBOARD', 
      path: '/admin/dashboard', 
      icon: LayoutDashboard, 
      color: 'from-slate-700 to-slate-900', 
      desc: 'Terminal',
      badge: 0 
    },
    { 
      label: 'PENDING', 
      path: '/admin/pending', 
      icon: History, 
      color: 'from-orange-500 to-amber-600', 
      desc: 'Approval', 
      badge: pendingCount 
    },
    { 
      label: 'CLIENTS', 
      path: '/admin/clients', 
      icon: Users, 
      color: 'from-indigo-500 to-blue-700', 
      desc: 'Registry',
      badge: state.clients.length
    },
    { 
      label: 'ADD TX', 
      path: '/admin/add-transaction', 
      icon: PlusCircle, 
      color: 'from-emerald-500 to-teal-700', 
      desc: 'New Log',
      badge: 0
    },
    { 
      label: 'ROBLOX', 
      path: '/admin/roblox', 
      icon: Gamepad2, 
      color: 'from-rose-500 to-pink-700', 
      desc: 'Orders', 
      badge: activeRobloxCount 
    },
    { 
      label: 'MLBB', 
      path: '/admin/ml', 
      icon: Sword, 
      color: 'from-violet-600 to-purple-800', 
      desc: 'Orders', 
      badge: activeMLCount 
    }
  ];

  const glassStyle = isAdminDarkMode 
    ? 'bg-slate-900/60 border-white/5 backdrop-blur-xl' 
    : 'bg-white/10 border-white/20 backdrop-blur-xl text-white';

  return (
    <div className="space-y-4 pb-20 max-w-5xl mx-auto px-1">
      <div className="flex justify-between items-center gap-2 px-2">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
             <div className={`p-1.5 rounded-lg ${isAdminDarkMode ? 'bg-brand-blue/10' : 'bg-white/10'}`}>
                <ShieldCheck size={14} className={isAdminDarkMode ? 'text-brand-blue' : 'text-white'} />
             </div>
             <h1 className={`text-base font-black tracking-tighter uppercase leading-none ${isAdminDarkMode ? 'text-brand-blue' : 'text-white'}`}>Command Hub</h1>
          </div>
        </div>
        
        <div className={`p-1.5 px-3 rounded-xl border flex items-center gap-2 ${glassStyle}`}>
           <p className={`text-[7px] font-black uppercase tracking-widest ${isAdminDarkMode ? 'opacity-40' : 'opacity-60 text-white/50'}`}>SYNC</p>
           <div className={`w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse`}></div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {commandGrid.map((btn, idx) => (
          <button
            key={idx}
            onClick={() => navigate(btn.path)}
            className={`${glassStyle} hover:scale-[1.01] active:scale-95 transition-all duration-300 p-4 rounded-[1.5rem] border flex flex-col gap-2 group relative overflow-hidden text-left min-h-[110px] touch-manipulation`}
          >
            <div className="flex items-start justify-between relative z-10">
              <div className={`w-9 h-9 bg-gradient-to-br ${btn.color} rounded-xl flex items-center justify-center text-white shadow-md transition-all duration-500 group-hover:scale-105`}>
                <btn.icon size={18} />
              </div>
              {btn.badge > 0 && (
                <div className="bg-rose-500 text-white text-[7px] font-black px-2 py-0.5 rounded-full shadow-sm animate-pulse uppercase tracking-widest">
                  {btn.badge}
                </div>
              )}
            </div>
            
            <div className="space-y-0 z-10 mt-auto">
              <h4 className={`text-[11px] font-black uppercase tracking-wider transition-colors leading-tight ${isAdminDarkMode ? 'group-hover:text-brand-blue' : 'text-white'}`}>{btn.label}</h4>
              <p className={`text-[7px] font-bold uppercase tracking-[0.1em] opacity-30`}>{btn.desc}</p>
            </div>
          </button>
        ))}
      </div>

      <div className={`${glassStyle} rounded-[1.5rem] border p-4 transition-all duration-700 border-white/5`}>
         <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className={`w-0.5 h-3 rounded-full ${isAdminDarkMode ? 'bg-brand-blue' : 'bg-white'}`}></div>
              <h3 className="font-black tracking-tight uppercase text-[10px] text-white/60">System Logs</h3>
            </div>
            <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-white/5 bg-white/5`}>
               <Zap size={8} className="animate-pulse text-emerald-500" />
               <span className="text-[6px] font-black uppercase tracking-widest text-white/40">Secure</span>
            </div>
         </div>
         
         <div className="space-y-1.5">
           {state.activityLogs.slice(0, 4).map((log, i) => (
             <div key={i} className={`p-2 px-3 rounded-lg border transition-all flex items-center justify-between ${isAdminDarkMode ? 'bg-white/5 border-white/5' : 'bg-white/5 border-white/10'}`}>
                <p className={`text-[8px] font-black uppercase tracking-tight text-white/60`}>{log.action}</p>
                <span className={`text-[7px] font-black font-mono opacity-20 text-white`}>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
             </div>
           ))}
         </div>
      </div>
    </div>
  );
};

export default DashboardHome;
