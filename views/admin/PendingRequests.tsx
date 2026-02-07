
import React, { useState, useEffect } from 'react';
import { useApp } from '../../AppContext';
import { Check, X, UserCheck, ShieldPlus, Fingerprint, AlertCircle, User, Calendar } from 'lucide-react';

type ActionType = 'APPROVE' | 'DECLINE';

interface ConfirmState {
  clientId: string;
  clientName: string;
  type: ActionType;
}

const PendingRequests: React.FC = () => {
  const { state, approveClient, declineClient, isAdminDarkMode } = useApp();
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const hasBg = !!state.settings.backgroundUrl;
  
  const pending = state.clients.filter(c => c.status === 'PENDING');

  // Lock background scroll when modal is open
  useEffect(() => {
    if (confirmState) {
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
  }, [confirmState]);

  const handleAction = () => {
    if (!confirmState) return;
    
    if (confirmState.type === 'APPROVE') {
      approveClient(confirmState.clientId);
    } else {
      declineClient(confirmState.clientId);
    }
    setConfirmState(null);
  };

  const glassStyle = isAdminDarkMode 
    ? 'bg-slate-900/60 border-white/5 shadow-2xl backdrop-blur-xl' 
    : 'bg-white/10 border-white/20 backdrop-blur-xl shadow-xl text-white';

  return (
    <div className="max-w-4xl mx-auto w-full space-y-8 animate-fadeIn pb-20">
      <div className="text-center space-y-3">
        <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border transition-all duration-700 ${
          isAdminDarkMode ? 'bg-brand-blue/10 text-brand-blue border-brand-blue/20' : 'bg-white/10 text-white border-white/20'
        }`}>
          <ShieldPlus size={14} />
          <span className="text-[8px] font-black uppercase tracking-[0.2em]">{pending.length} Identifiers Awaiting Protocol</span>
        </div>
        <div>
          <h2 className="text-xl font-black tracking-tighter uppercase leading-tight text-white">Access Requests</h2>
          <p className={`text-[9px] font-black uppercase tracking-widest mt-1 transition-colors duration-700 ${isAdminDarkMode ? 'text-slate-500' : 'text-white/40'}`}>Review new client authorizations</p>
        </div>
      </div>

      <div className={`rounded-[2rem] border overflow-hidden w-full transition-all duration-700 ${glassStyle}`}>
        {pending.length > 0 ? (
          <div className={`divide-y transition-colors duration-700 ${isAdminDarkMode ? 'divide-white/5' : 'divide-white/10'}`}>
            {pending.map(client => (
              <div key={client.id} className={`flex flex-col sm:flex-row items-center justify-between p-6 md:p-8 gap-6 transition-all duration-300 group hover:bg-brand-blue/[0.02]`}>
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm transition-all duration-500 shrink-0 ${
                    isAdminDarkMode ? 'bg-white/5 text-brand-blue group-hover:bg-brand-blue group-hover:text-white' : 'bg-white/10 text-brand-blue group-hover:bg-brand-blue group-hover:text-white'
                  }`}>
                    {client.facebookName.charAt(0).toUpperCase()}
                  </div>
                  <div className="space-y-0.5 text-left">
                    <span className="font-black uppercase tracking-tight text-sm leading-none block text-white">{client.facebookName}</span>
                    <div className="flex items-center gap-2 opacity-40 text-white">
                       <Calendar size={10} />
                       <span className="text-[8px] font-black uppercase tracking-widest">LOG: {new Date(client.requestedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button 
                    onClick={() => setConfirmState({ clientId: client.id, clientName: client.facebookName, type: 'APPROVE' })}
                    className={`flex-1 sm:flex-none px-6 py-3 rounded-lg transition-all text-[9px] font-black uppercase tracking-widest active:scale-95 ${isAdminDarkMode ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-white text-emerald-600 shadow-xl shadow-black/5'}`}
                  >
                    Authorize
                  </button>
                  <button 
                    onClick={() => setConfirmState({ clientId: client.id, clientName: client.facebookName, type: 'DECLINE' })}
                    className={`flex-1 sm:flex-none px-6 py-3 rounded-lg transition-all text-[9px] font-black uppercase tracking-widest active:scale-95 border ${
                      isAdminDarkMode 
                        ? 'bg-white/5 border-white/5 text-slate-400 hover:text-white hover:bg-rose-600' 
                        : 'bg-white/5 border-white/20 text-white/60 hover:text-white hover:bg-rose-600'
                    }`}
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-24 text-center flex flex-col items-center">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-colors duration-700 ${isAdminDarkMode ? 'bg-white/5 text-slate-600' : 'bg-white/5 text-white/10'}`}>
              <UserCheck size={32} />
            </div>
            <h3 className="text-sm font-black uppercase tracking-tight opacity-80 text-white">Registry Clear</h3>
            <p className="text-[8px] font-black uppercase tracking-widest mt-1 text-white/30">No pending authorizations</p>
          </div>
        )}
      </div>

      {confirmState && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/90 backdrop-blur-md animate-fadeIn overflow-y-auto no-scrollbar">
          <div className={`rounded-3xl p-8 max-w-[360px] w-full shadow-2xl border text-center animate-scaleUp transition-all duration-700 relative z-10 my-auto ${
            isAdminDarkMode ? 'bg-slate-900 border-white/10' : 'bg-white/10 border-white/20 backdrop-blur-3xl'
          }`}>
            <div className={`w-16 h-16 mx-auto mb-6 flex items-center justify-center rounded-xl shadow-inner ${
              confirmState.type === 'APPROVE' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
            }`}>
              {confirmState.type === 'APPROVE' ? <Check size={32} strokeWidth={3} /> : <X size={32} strokeWidth={3} />}
            </div>
            
            <h3 className="text-lg font-black mb-1 uppercase tracking-tight text-white">
              {confirmState.type === 'APPROVE' ? 'Commit Auth?' : 'Commit Rejection?'}
            </h3>
            <p className="text-[8px] font-black opacity-40 uppercase tracking-widest mb-6 text-white/60">Final Protocol Check</p>

            <div className={`text-left p-4 rounded-xl mb-6 space-y-3 border transition-all duration-700 ${isAdminDarkMode ? 'bg-white/5 border-white/5' : 'bg-white/5 border-white/10'} text-white`}>
               <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs ${isAdminDarkMode ? 'bg-brand-blue/20 text-brand-blue' : 'bg-white/10 text-white'}`}>
                    {confirmState.clientName.charAt(0)}
                  </div>
                  <div>
                    <span className="text-xs font-black uppercase tracking-tight block leading-none">{confirmState.clientName}</span>
                    <span className="text-[7px] font-black opacity-40 uppercase tracking-widest">Identifier</span>
                  </div>
               </div>
            </div>

            <div className="flex flex-col gap-2">
              <button onClick={handleAction} className={`w-full py-4 text-white font-black rounded-lg shadow-lg uppercase text-[10px] tracking-widest transition-all active:scale-95 ${confirmState.type === 'APPROVE' ? 'bg-emerald-500 shadow-emerald-500/20' : 'bg-rose-600 shadow-rose-600/20'}`}>
                {confirmState.type === 'APPROVE' ? 'Confirm Approval' : 'Confirm Decline'}
              </button>
              <button onClick={() => setConfirmState(null)} className={`w-full py-3 font-black rounded-lg uppercase text-[9px] tracking-widest transition-opacity text-white/40 hover:text-white`}>
                Abort
              </button>
            </div>
          </div>
          <div className="absolute inset-0 z-0 cursor-pointer" onClick={() => setConfirmState(null)}></div>
        </div>
      )}
    </div>
  );
};

export default PendingRequests;
