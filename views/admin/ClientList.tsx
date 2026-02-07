
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../AppContext';
import { 
  Trash2, Lock, Unlock, UserCheck, ShieldAlert, 
  ShieldCheck, Search, User, Calendar, Hash
} from 'lucide-react';
import { ClientStatus } from '../../types';

type ClientAction = 'BLOCK' | 'UNBLOCK' | 'REMOVE' | 'APPROVE_RESET';

interface ConfirmModal {
  clientId: string;
  clientName: string;
  action: ClientAction;
}

const ClientList: React.FC = () => {
  const { state, removeClient, blockClient, unblockClient, approveClient, isAdminDarkMode } = useApp();
  const navigate = useNavigate();
  const [view, setView] = useState<'APPROVED' | 'BLOCKED'>('APPROVED');
  const [searchTerm, setSearchTerm] = useState('');
  const [modal, setModal] = useState<ConfirmModal | null>(null);

  useEffect(() => {
    if (modal) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
      document.documentElement.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
      document.documentElement.style.overflow = 'unset';
    };
  }, [modal]);

  const handleConfirmAction = () => {
    if (!modal) return;
    const { clientId, action } = modal;
    if (action === 'BLOCK') blockClient(clientId);
    else if (action === 'UNBLOCK') unblockClient(clientId);
    else if (action === 'REMOVE') removeClient(clientId);
    else if (action === 'APPROVE_RESET') approveClient(clientId);
    setModal(null);
  };

  const filteredList = useMemo(() => {
    const targetStatus = view === 'APPROVED' ? ClientStatus.APPROVED : ClientStatus.BLOCKED;
    return state.clients
      .filter(c => c.status === targetStatus)
      .filter(c => 
        c.facebookName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.id.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => a.facebookName.localeCompare(b.facebookName));
  }, [state.clients, view, searchTerm]);

  const activeCount = state.clients.filter(c => c.status === ClientStatus.APPROVED).length;
  const restrictedCount = state.clients.filter(c => c.status === ClientStatus.BLOCKED).length;

  const glassStyle = isAdminDarkMode 
    ? 'bg-slate-900/60 border-white/5 shadow-2xl backdrop-blur-xl' 
    : 'bg-white/10 border-white/20 backdrop-blur-xl shadow-xl text-white';

  return (
    <div className="space-y-10 animate-fadeIn max-w-7xl mx-auto pb-20">
      <div className="flex flex-col items-center justify-center text-center gap-8 border-b pb-12 border-white/10">
        <div className="space-y-3">
          <div className="flex flex-col items-center gap-4">
            <div className={`w-14 h-14 bg-brand-blue rounded-2xl flex items-center justify-center text-white shadow-lg`}>
              <UserCheck size={28} />
            </div>
            <h2 className="text-xl md:text-2xl font-black tracking-tighter uppercase text-white">Client Registry</h2>
          </div>
          <p className={`font-black uppercase tracking-[0.3em] text-[9px] text-white/40`}>Identity and Security Management</p>
        </div>

        <div className={`inline-flex p-1.5 rounded-[2rem] shadow-inner transition-all duration-700 ${isAdminDarkMode ? 'bg-slate-950 border border-white/5' : 'bg-white/5 border border-white/10 backdrop-blur-xl'}`}>
          <button onClick={() => setView('APPROVED')} className={`flex items-center gap-2 px-8 py-3 rounded-[1.5rem] font-black text-[9px] uppercase tracking-widest transition-all duration-300 ${view === 'APPROVED' ? (isAdminDarkMode ? 'bg-brand-blue text-white shadow-xl scale-105' : 'bg-white text-brand-blue shadow-xl scale-105') : (isAdminDarkMode ? 'text-slate-500' : 'text-white/40')}`}>
            <ShieldCheck size={14} /> Active ({activeCount})
          </button>
          <button onClick={() => setView('BLOCKED')} className={`flex items-center gap-2 px-8 py-3 rounded-[1.5rem] font-black text-[9px] uppercase tracking-widest transition-all duration-300 ${view === 'BLOCKED' ? (isAdminDarkMode ? 'bg-rose-600 text-white shadow-xl scale-105' : 'bg-white text-rose-500 shadow-xl scale-105') : (isAdminDarkMode ? 'text-slate-500' : 'text-white/40')}`}>
            <ShieldAlert size={14} /> Blocked ({restrictedCount})
          </button>
        </div>
      </div>

      <div className="relative group max-w-xl mx-auto w-full px-4">
        <Search size={18} className="absolute left-12 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-brand-blue transition-colors duration-300" />
        <input type="text" placeholder="Filter identifiers..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className={`w-full pl-16 pr-8 py-5 rounded-[2rem] border outline-none text-[10px] font-black uppercase tracking-widest transition-all duration-700 text-center ${isAdminDarkMode ? 'bg-slate-950/60 border-white/10 text-white focus:border-brand-blue' : 'bg-white/5 border-white/20 text-white placeholder:text-white/40 backdrop-blur-xl focus:bg-white/10'}`} />
      </div>

      {/* MOBILE CARD VIEW - Vertical Scroll, No Swipe */}
      <div className="grid grid-cols-1 gap-4 px-4 md:hidden">
        {filteredList.map(client => (
          <div key={client.id} className={`p-6 rounded-[2rem] border ${glassStyle} space-y-5 animate-slideUp`}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-brand-blue rounded-xl flex items-center justify-center text-white font-black text-sm shadow-lg">
                {client.facebookName.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-black uppercase tracking-tight text-white leading-none">{client.facebookName}</h4>
                <div className="flex items-center gap-1 mt-1.5">
                  <span className="text-[7px] font-black uppercase tracking-widest opacity-40">UID:</span>
                  <span className="text-[8px] font-bold text-white/60 font-mono tracking-widest">{client.id.slice(0, 8).toUpperCase()}</span>
                </div>
              </div>
              <div className={`px-3 py-1.5 rounded-lg text-[7px] font-black tracking-widest uppercase border ${client.status === ClientStatus.APPROVED ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                {client.status}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 py-4 border-y border-white/5">
              <div className="flex items-center justify-between">
                <span className="text-[8px] font-black uppercase tracking-widest opacity-30">Auth Date</span>
                <span className="text-[10px] font-bold text-white/60">{new Date(client.requestedAt).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              {client.status === ClientStatus.APPROVED ? (
                <button onClick={() => setModal({ clientId: client.id, clientName: client.facebookName, action: 'BLOCK' })} className="flex-1 py-4 rounded-xl bg-orange-500/10 text-orange-400 font-black text-[9px] uppercase tracking-widest border border-orange-500/20 flex items-center justify-center gap-2">
                  <Lock size={14} /> Restrict
                </button>
              ) : (
                <button onClick={() => setModal({ clientId: client.id, clientName: client.facebookName, action: 'UNBLOCK' })} className="flex-1 py-4 rounded-xl bg-emerald-500/10 text-emerald-400 font-black text-[9px] uppercase tracking-widest border border-emerald-500/20 flex items-center justify-center gap-2">
                  <Unlock size={14} /> Restore
                </button>
              )}
              <button onClick={() => setModal({ clientId: client.id, clientName: client.facebookName, action: 'REMOVE' })} className="flex-1 py-4 rounded-xl bg-rose-500/10 text-rose-400 font-black text-[9px] uppercase tracking-widest border border-rose-500/20 flex items-center justify-center gap-2">
                <Trash2 size={14} /> Purge
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* DESKTOP TABLE VIEW */}
      <div className={`hidden md:block rounded-[2.5rem] border overflow-hidden w-full transition-all duration-700 ${glassStyle}`}>
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full">
            <thead>
              <tr className={`border-b transition-colors duration-700 ${isAdminDarkMode ? 'bg-white/5 border-white/5' : 'bg-white/5 border-white/10'}`}>
                <th className="px-8 py-6 text-[8px] font-black uppercase tracking-[0.3em] text-white/50 text-center">Identifier</th>
                <th className="px-8 py-6 text-[8px] font-black uppercase tracking-[0.3em] text-white/50 text-center">Clearance</th>
                <th className="px-8 py-6 text-[8px] font-black uppercase tracking-[0.3em] text-white/50 text-center">Auth Date</th>
                <th className="px-8 py-6 text-[8px] font-black uppercase tracking-[0.3em] text-white/50 text-center">Operations</th>
              </tr>
            </thead>
            <tbody className={`divide-y transition-colors duration-700 ${isAdminDarkMode ? 'divide-white/5' : 'divide-white/10'}`}>
              {filteredList.map(client => (
                <tr key={client.id} className={`transition-all duration-300 group hover:bg-white/5`}>
                  <td className="px-8 py-6">
                    <div className="flex items-center justify-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs transition-all duration-500 shadow-inner ${isAdminDarkMode ? 'bg-white/5 text-brand-blue group-hover:bg-brand-blue group-hover:text-white' : 'bg-white/10 text-brand-blue group-hover:bg-brand-blue group-hover:text-white'}`}>
                        {client.facebookName.charAt(0).toUpperCase()}
                      </div>
                      <div className="space-y-0.5 text-left">
                        <span className="font-black uppercase tracking-tight text-xs block leading-none text-white">{client.facebookName}</span>
                        <span className="text-[7px] font-black text-white/30 uppercase tracking-widest leading-none">ID: {client.id.slice(0, 8).toUpperCase()}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <span className={`px-5 py-2 rounded-xl text-[7px] font-black tracking-widest uppercase border transition-all ${client.status === ClientStatus.APPROVED ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                      {client.status}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <div className={`text-[10px] font-bold text-white/40`}>{new Date(client.requestedAt).toLocaleDateString()}</div>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <div className="flex justify-center gap-3">
                      {client.status === ClientStatus.APPROVED ? (
                        <button onClick={() => setModal({ clientId: client.id, clientName: client.facebookName, action: 'BLOCK' })} className={`p-3 rounded-xl transition-all ${isAdminDarkMode ? 'bg-orange-500/10 text-orange-400 hover:bg-orange-600 hover:text-white' : 'bg-white/10 text-orange-400 hover:bg-orange-600 hover:text-white'}`}><Lock size={16}/></button>
                      ) : (
                        <button onClick={() => setModal({ clientId: client.id, clientName: client.facebookName, action: 'UNBLOCK' })} className={`p-3 rounded-xl transition-all ${isAdminDarkMode ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-600 hover:text-white' : 'bg-white/10 text-emerald-400 hover:bg-emerald-600 hover:text-white'}`}><Unlock size={16}/></button>
                      )}
                      <button onClick={() => setModal({ clientId: client.id, clientName: client.facebookName, action: 'REMOVE' })} className={`p-3 rounded-xl transition-all ${isAdminDarkMode ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-600 hover:text-white' : 'bg-white/10 text-rose-400 hover:bg-rose-600 hover:text-white'}`}><Trash2 size={16}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredList.length === 0 && (
        <div className="py-24 text-center flex flex-col items-center px-8 animate-fadeIn">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-colors duration-700 ${isAdminDarkMode ? 'bg-white/5 text-slate-600' : 'bg-white/5 text-white/10'}`}>
            <User size={32} strokeWidth={1.5} />
          </div>
          <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em]">Identifier Not Found</p>
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-900/90 backdrop-blur-md animate-fadeIn">
          <div className={`rounded-[2.5rem] p-8 max-w-[340px] w-full shadow-2xl border transition-all animate-scaleUp text-center ${isAdminDarkMode ? 'bg-slate-900 border-white/10' : 'bg-white/10 border-white/20 backdrop-blur-3xl'}`}>
            <div className={`w-16 h-16 mx-auto mb-6 flex items-center justify-center rounded-xl shadow-inner ${modal.action === 'BLOCK' ? 'bg-orange-500/10 text-orange-500' : modal.action === 'UNBLOCK' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                {modal.action === 'BLOCK' ? <Lock size={32} /> : modal.action === 'UNBLOCK' ? <Unlock size={32} /> : <Trash2 size={32} />}
            </div>
            <h3 className="text-lg font-black mb-1 tracking-tight uppercase leading-none text-white">{modal.action === 'BLOCK' ? 'RESTRICT HUB?' : modal.action === 'UNBLOCK' ? 'RESTORE?' : 'PURGE RECORD?'}</h3>
            <p className={`text-[10px] font-bold mb-8 uppercase tracking-tight text-white/50`}>Identifier: <span className="text-brand-blue">{modal.clientName}</span></p>
            <div className="flex flex-col gap-2">
              <button onClick={handleConfirmAction} className={`w-full py-4 text-white font-black rounded-lg shadow-xl uppercase text-[10px] tracking-widest transition-all active:scale-95 ${modal.action === 'BLOCK' ? 'bg-orange-600' : modal.action === 'UNBLOCK' ? 'bg-emerald-600' : 'bg-rose-600'}`}>Confirm Protocol</button>
              <button onClick={() => setModal(null)} className={`w-full py-3 font-black rounded-lg uppercase text-[9px] tracking-widest text-white/40`}>Abort</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientList;
