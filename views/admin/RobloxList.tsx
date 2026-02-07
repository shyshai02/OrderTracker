
import React, { useState, useEffect } from 'react';
import { useApp } from '../../AppContext';
import { RobloxTransaction, TransactionStatus, RobloxSpeed } from '../../types';
import { 
  Edit2, Trash2, Search, Gamepad2, Ban, Zap, User, Hash, X, CreditCard, DollarSign, Clock, ShieldCheck
} from 'lucide-react';

const RobloxList: React.FC = () => {
  const { state, updateRobloxTx, deleteRobloxTx, isAdminDarkMode } = useApp();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [confirmModal, setConfirmModal] = useState<{ type: 'DELETE' | 'CANCEL', txId: string, username?: string } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | 'ALL'>('ALL');

  useEffect(() => {
    if (editingId || confirmModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [editingId, confirmModal]);

  const filtered = state.robloxTransactions.filter(tx => {
    const matchesSearch = tx.robloxUsername.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tx.clientName.toLowerCase().includes(searchTerm.toLowerCase());
    if (statusFilter === 'ALL') return matchesSearch && tx.status !== TransactionStatus.ARCHIVED;
    return matchesSearch && tx.status === statusFilter;
  });

  const clients = state.clients.filter(c => c.status === 'APPROVED');
  const filterOptions = [
    { label: 'Active', value: 'ALL' },
    { label: 'Noted', value: TransactionStatus.NOTED },
    { label: 'Processing', value: TransactionStatus.PROCESSING },
    { label: 'Unpending', value: TransactionStatus.UNPENDING },
    { label: 'Done', value: TransactionStatus.DONE },
    { label: 'Delay', value: TransactionStatus.DELAY },
    { label: 'Cancelled', value: TransactionStatus.CANCELLED },
  ];

  const handleSaveEdit = async () => {
    if (!editingId) return;
    // CRITICAL: Strip restricted fields from the database payload
    const { id, createdAt, processingStartedAt, ...updates } = editForm;
    const finalUpdates = { 
      ...updates, 
      price: Number(editForm.price), 
      amount: Number(editForm.amount),
      status: editForm.status as TransactionStatus
    };
    await updateRobloxTx(editingId, finalUpdates);
    setEditingId(null);
  };

  const handleConfirmAction = () => {
    if (!confirmModal) return;
    if (confirmModal.type === 'CANCEL') {
      updateRobloxTx(confirmModal.txId, { status: TransactionStatus.CANCELLED });
    } else {
      deleteRobloxTx(confirmModal.txId);
    }
    setConfirmModal(null);
  };

  const startEditing = (tx: RobloxTransaction) => {
    setEditingId(tx.id);
    setEditForm({ ...tx, price: tx.price.toString(), amount: tx.amount.toString() });
  };

  const glassStyle = isAdminDarkMode 
    ? 'bg-slate-900/60 border-white/5 shadow-2xl backdrop-blur-xl' 
    : 'bg-white/10 border-white/20 backdrop-blur-xl shadow-xl text-white';

  const inputStyle = `w-full pl-10 pr-5 py-3.5 border rounded-xl outline-none transition-all font-bold text-xs ${isAdminDarkMode ? 'bg-slate-950 border-white/5 text-white focus:border-brand-blue/50' : 'bg-white/5 border-white/20 text-white focus:bg-white/10 placeholder:text-white/20'}`;
  const labelStyle = `text-[8px] font-black uppercase tracking-widest mb-1.5 ml-1 flex items-center gap-1.5 opacity-60 ${isAdminDarkMode ? 'text-slate-400' : 'text-white/80'}`;

  return (
    <div className="max-w-6xl mx-auto w-full space-y-8 animate-fadeIn pb-24">
      <div className="text-center space-y-3">
        <div className="flex justify-center">
           <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isAdminDarkMode ? 'bg-brand-blue/20 text-brand-blue' : 'bg-white/10 text-white'}`}><Gamepad2 size={24} /></div>
        </div>
        <div>
          <h2 className="text-xl font-black uppercase tracking-tighter text-white">Roblox Registry</h2>
          <p className={`text-[8px] font-black uppercase tracking-[0.3em] mt-1 ${isAdminDarkMode ? 'text-slate-400 opacity-40' : 'text-white/40'}`}>{filtered.length} Active Records</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="relative max-w-lg mx-auto w-full group px-4">
          <Search size={16} className="absolute left-10 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-white transition-colors duration-300" />
          <input type="text" placeholder="Filter stream..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className={`w-full pl-14 pr-6 py-4 rounded-[1.5rem] outline-none transition-all border text-[10px] font-black uppercase tracking-widest text-center ${isAdminDarkMode ? 'bg-slate-950/60 border-white/10 text-white shadow-inner' : 'bg-white/5 border-white/20 text-white placeholder:text-white/30 backdrop-blur-xl'}`} />
        </div>
        <div className="flex flex-wrap justify-center gap-1.5 px-4">
          {filterOptions.map((opt) => (
            <button key={opt.value} onClick={() => setStatusFilter(opt.value as any)} className={`px-5 py-2 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all border duration-300 ${statusFilter === opt.value ? (isAdminDarkMode ? 'bg-brand-blue border-brand-blue text-white shadow-lg' : 'bg-white text-brand-blue border-white shadow-lg') : (isAdminDarkMode ? 'bg-white/5 border-white/5 text-slate-400' : 'bg-white/5 border-white/10 text-white/60')}`}>
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className={`rounded-[2rem] border overflow-hidden transition-all duration-700 ${glassStyle}`}>
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left min-w-[900px]">
            <thead>
              <tr className={`border-b transition-colors duration-700 ${isAdminDarkMode ? 'bg-white/5 border-white/10' : 'bg-white/5 border-white/10'}`}>
                <th className="px-8 py-5 text-[8px] font-black uppercase tracking-widest text-white/50">Date</th>
                <th className="px-8 py-5 text-[8px] font-black uppercase tracking-widest text-white/50">Username</th>
                <th className="px-8 py-5 text-[8px] font-black uppercase tracking-widest text-white/50">Details</th>
                <th className="px-8 py-5 text-[8px] font-black uppercase tracking-widest text-white/50">Stream</th>
                <th className="px-8 py-5 text-[8px] font-black uppercase tracking-widest text-center text-white/50">Status</th>
                <th className="px-8 py-5 text-[8px] font-black uppercase tracking-widest text-right pr-16 text-white/50">Ops</th>
              </tr>
            </thead>
            <tbody className={`divide-y transition-colors duration-700 ${isAdminDarkMode ? 'divide-white/10' : 'divide-white/10'}`}>
              {filtered.map(tx => (
                <tr key={tx.id} className="transition-all hover:bg-white/5 group">
                  <td className="px-8 py-5"><span className="text-[10px] font-bold font-mono text-white/40">{new Date(tx.date).toLocaleDateString()}</span></td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                      <span className="font-black tracking-tight text-xs text-white">{tx.robloxUsername}</span>
                      <span className="text-[8px] font-bold uppercase mt-0.5 text-white/30">By {tx.clientName}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-white">{tx.amount.toLocaleString()} <span className="text-[8px] opacity-40">R$</span></span>
                      <span className={`px-1.5 py-0.5 rounded-[4px] text-[7px] font-black tracking-widest border transition-all ${tx.paymentMethod === 'CT' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border-amber-500/30'}`}>{tx.paymentMethod}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-1.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${tx.speed === RobloxSpeed.FAST ? 'bg-orange-500' : 'bg-brand-blue'}`}></div>
                      <span className="text-[9px] font-black uppercase tracking-widest text-white/60">{tx.speed}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-center"><StatusBadge status={tx.status} /></td>
                  <td className="px-8 py-5 text-right pr-16">
                    <div className="flex justify-end gap-2 transition-all opacity-40 group-hover:opacity-100">
                      <button onClick={() => startEditing(tx)} className="p-2 rounded-lg text-white bg-white/10 hover:bg-brand-blue transition-all"><Edit2 size={14}/></button>
                      <button onClick={() => setConfirmModal({ type: 'CANCEL', txId: tx.id, username: tx.robloxUsername })} className="p-2 rounded-lg text-orange-400 bg-white/10 hover:bg-orange-600 hover:text-white transition-all"><Ban size={14}/></button>
                      <button onClick={() => setConfirmModal({ type: 'DELETE', txId: tx.id, username: tx.robloxUsername })} className="p-2 rounded-lg text-rose-400 bg-white/10 hover:bg-rose-600 hover:text-white transition-all"><Trash2 size={14}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editingId && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-md animate-fadeIn">
          <div className={`rounded-[2rem] p-8 w-full max-w-[480px] shadow-2xl border animate-scaleUp transition-all z-10 ${isAdminDarkMode ? 'bg-slate-900 border-white/10' : 'bg-white/10 border-white/20 backdrop-blur-3xl'}`}>
            <button onClick={() => setEditingId(null)} className="absolute top-6 right-6 p-2 text-white/40 hover:text-rose-500 transition-colors"><X size={18}/></button>
            <div className="flex items-center gap-3 mb-6">
               <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isAdminDarkMode ? 'bg-brand-blue/20 text-brand-blue' : 'bg-white/10 text-white'}`}><Edit2 size={18} /></div>
               <div><h3 className="text-sm font-black uppercase tracking-tight leading-none mb-1 text-white">Edit Roblox Record</h3><p className="text-[8px] font-black opacity-40 uppercase tracking-widest text-white/40">PID: {editingId.slice(0, 8)}</p></div>
            </div>
            <div className="space-y-4">
              <div className="space-y-1.5"><label className={labelStyle}><User size={12} /> Authorized Client</label><select value={editForm.clientName} onChange={(e) => setEditForm({...editForm, clientName: e.target.value})} className={inputStyle}><option value="Admin" className="bg-slate-900">SYSTEM ADMIN</option>{clients.map(c => <option key={c.id} value={c.facebookName} className="bg-slate-900">{c.facebookName}</option>)}</select></div>
              <div className="space-y-1.5"><label className={labelStyle}><Hash size={12} /> Roblox Username</label><input type="text" value={editForm.robloxUsername} onChange={(e) => setEditForm({...editForm, robloxUsername: e.target.value})} className={inputStyle} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><label className={labelStyle}>Amount</label><input type="number" value={editForm.amount} onChange={(e) => setEditForm({...editForm, amount: e.target.value})} className={inputStyle.replace('pl-10', 'px-4')} /></div>
                <div className="space-y-1.5"><label className={labelStyle}>Speed</label><select value={editForm.speed} onChange={(e) => setEditForm({...editForm, speed: e.target.value as RobloxSpeed})} className={inputStyle.replace('pl-10', 'px-4')}><option value={RobloxSpeed.FAST} className="bg-slate-900">FAST</option><option value={RobloxSpeed.SLOW} className="bg-slate-900">SLOW</option><option value={RobloxSpeed.MINS} className="bg-slate-900">MINS</option></select></div>
              </div>
              <div className="space-y-1.5"><label className={labelStyle}><ShieldCheck size={12} /> Protocol Status</label><select value={editForm.status} onChange={(e) => setEditForm({...editForm, status: e.target.value as TransactionStatus})} className={inputStyle.replace('pl-10', 'px-4')}>{Object.values(TransactionStatus).map(s => <option key={s} value={s} className="bg-slate-900">{s}</option>)}</select></div>
              <div className="space-y-1.5"><label className={labelStyle}><DollarSign size={12} /> Selling Price</label><div className="relative"><span className={`absolute left-5 top-1/2 -translate-y-1/2 font-black text-xs ${isAdminDarkMode ? 'text-brand-blue' : 'text-white'}`}>₱</span><input type="text" inputMode="decimal" value={editForm.price} onChange={(e) => setEditForm({...editForm, price: e.target.value.replace(/[^0-9.]/g, '')})} className={`${inputStyle} !pl-10 !py-3.5`} /></div></div>
            </div>
            <div className="flex flex-col gap-2 mt-8">
              <button onClick={handleSaveEdit} className={`w-full py-4 font-black rounded-xl shadow-lg transition-all active:scale-95 ${isAdminDarkMode ? 'bg-brand-blue text-white shadow-brand-blue/30' : 'bg-white text-brand-blue shadow-white/10'} uppercase text-[10px] tracking-widest`}>Update Registry</button>
              <button onClick={() => setEditingId(null)} className="w-full py-2.5 text-[9px] font-black uppercase tracking-widest text-white/40">Discard Changes</button>
            </div>
          </div>
        </div>
      )}

      {confirmModal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-slate-900/90 backdrop-blur-md animate-fadeIn">
          <div className={`rounded-3xl p-8 max-w-[340px] w-full shadow-2xl border text-center animate-scaleUp transition-all duration-700 ${isAdminDarkMode ? 'bg-slate-900 border-white/10' : 'bg-white/10 border-white/20 backdrop-blur-3xl'}`}>
             <h3 className="text-lg font-black mb-1 uppercase tracking-tight text-white">{confirmModal.type} Protocol?</h3>
             <p className="text-[8px] font-black opacity-40 uppercase tracking-widest mb-6 text-white/50">{confirmModal.username}</p>
             <div className="flex flex-col gap-2">
                <button onClick={handleConfirmAction} className="w-full py-4 bg-brand-blue text-white font-black rounded-xl uppercase text-[10px] tracking-widest active:scale-95">Confirm</button>
                <button onClick={() => setConfirmModal(null)} className="w-full py-3 font-black rounded-xl uppercase text-[9px] tracking-widest text-white/40">Abort</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatusBadge = ({ status }: { status: TransactionStatus }) => {
  const map: any = {
    DONE: 'text-emerald-400 bg-emerald-500/20 border-emerald-500/40',
    PROCESSING: 'text-brand-blue bg-brand-blue/20 border-brand-blue/40',
    UNPENDING: 'text-amber-400 bg-amber-500/20 border-amber-500/40',
    NOTED: 'text-indigo-400 bg-indigo-500/20 border-indigo-500/40',
    CANCELLED: 'text-white/30 bg-white/5 border-white/10',
    DELAY: 'text-rose-400 bg-rose-500/20 border-rose-500/40',
    ARCHIVED: 'text-slate-500 bg-white/5 border-white/10',
  };
  return <span className={`px-4 py-1.5 rounded-xl text-[7px] font-black uppercase tracking-widest border transition-all ${map[status] || 'bg-slate-100 text-slate-500'}`}>{status}</span>;
};

export default RobloxList;
