
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../AppContext';
import { RobloxSpeed, MLType, MLPaymentStatus } from '../../types';
import { 
  CheckCircle, Gamepad2, Sword, User, Hash, 
  CreditCard, Zap, ShieldCheck, DollarSign, 
  Layers, ArrowRight, X, Cpu, Activity, PlusCircle,
  Wallet, ChevronRight, Clock
} from 'lucide-react';

type PendingOrder = {
  type: 'ROBLOX' | 'ML';
  data: any;
};

const AddTransaction: React.FC = () => {
  const { state, addRobloxTx, addMLTx, isAdminDarkMode } = useApp();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'ROBLOX' | 'ML'>('ROBLOX');
  const [success, setSuccess] = useState('');
  const [pendingOrder, setPendingOrder] = useState<PendingOrder | null>(null);

  useEffect(() => {
    if (pendingOrder) {
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
      document.body.style.overflow = 'hidden';
    } else {
      const scrollY = document.body.style.top;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
      if (scrollY) window.scrollTo(0, parseInt(scrollY || '0') * -1);
    }
  }, [pendingOrder]);

  const [roblox, setRoblox] = useState({
    clientName: 'Admin',
    robloxUsername: '',
    amount: '',
    paymentMethod: 'CT' as 'CT' | 'NCT',
    speed: RobloxSpeed.FAST,
    price: ''
  });

  const [ml, setMl] = useState({
    clientFacebook: 'Admin',
    mlId: '',
    ign: '',
    serverId: '',
    type: MLType.SKIN,
    paymentStatus: MLPaymentStatus.PAID,
    price: ''
  });

  const handlePriceChange = (val: string, setter: React.Dispatch<React.SetStateAction<any>>) => {
    const sanitized = val.replace(/[^0-9.]/g, '');
    setter((prev: any) => ({ ...prev, price: sanitized }));
  };

  const glassStyle = isAdminDarkMode 
    ? 'bg-slate-900/60 border-white/5 shadow-2xl backdrop-blur-xl' 
    : 'bg-white/10 border-white/20 backdrop-blur-xl shadow-xl text-white';

  const inputStyle = `w-full pl-12 pr-6 py-4 border rounded-2xl outline-none transition-all font-bold text-sm tracking-tight transition-all duration-700 ${
    isAdminDarkMode 
      ? 'bg-slate-950/50 border-white/5 text-white focus:border-brand-blue/50' 
      : 'bg-white/5 border-white/30 text-white placeholder:text-white/40 focus:bg-white/10'
  }`;

  const labelStyle = `text-[10px] font-black uppercase tracking-widest mb-2.5 ml-1 flex items-center gap-2 opacity-60 transition-colors duration-700 ${
    isAdminDarkMode ? 'text-slate-400' : 'text-white/80'
  }`;

  const handleRobloxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountVal = parseFloat(roblox.amount) || 0;
    const priceVal = parseFloat(roblox.price) || 0;
    setPendingOrder({
      type: 'ROBLOX',
      data: { ...roblox, amount: amountVal, price: priceVal }
    });
  };

  const handleMLSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const priceVal = parseFloat(ml.price) || 0;
    setPendingOrder({
      type: 'ML',
      data: { ...ml, price: priceVal }
    });
  };

  const executeDeployment = () => {
    if (!pendingOrder) return;
    
    if (pendingOrder.type === 'ROBLOX') {
      addRobloxTx({
        clientName: pendingOrder.data.clientName,
        robloxUsername: pendingOrder.data.robloxUsername,
        amount: pendingOrder.data.amount,
        paymentMethod: pendingOrder.data.paymentMethod,
        speed: pendingOrder.data.speed,
        price: pendingOrder.data.price,
        date: Date.now(),
        version: 1
      });
      setSuccess('ROBLOX TRANSACTION ADDED');
      setRoblox({ clientName: 'Admin', robloxUsername: '', amount: '', paymentMethod: 'CT', speed: RobloxSpeed.FAST, price: '' });
      setPendingOrder(null);
      setTimeout(() => navigate('/admin/roblox'), 1000);
    } else {
      addMLTx({
        clientFacebook: pendingOrder.data.clientFacebook,
        mlId: pendingOrder.data.mlId,
        ign: pendingOrder.data.ign,
        serverId: pendingOrder.data.serverId,
        type: pendingOrder.data.type,
        paymentStatus: pendingOrder.data.paymentStatus,
        price: pendingOrder.data.price,
        orderDate: Date.now(),
        version: 1
      });
      setSuccess('MLBB TRANSACTION ADDED');
      setMl({ clientFacebook: 'Admin', mlId: '', ign: '', serverId: '', type: MLType.SKIN, paymentStatus: MLPaymentStatus.PAID, price: '' });
      setPendingOrder(null);
      setTimeout(() => navigate('/admin/ml'), 1000);
    }
  };

  return (
    <div className="max-w-3xl mx-auto w-full space-y-8 animate-fadeIn pb-24 px-4 md:px-0">
      <div className="text-center space-y-6">
        <div className={`inline-flex p-1.5 rounded-3xl border shadow-inner transition-all duration-700 ${isAdminDarkMode ? 'bg-slate-950 border-white/5' : 'bg-white/10 border-white/20'}`}>
          <button type="button" onClick={() => setActiveTab('ROBLOX')} className={`flex items-center gap-3 px-8 py-3.5 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${activeTab === 'ROBLOX' ? (isAdminDarkMode ? 'bg-brand-blue text-white shadow-lg' : 'bg-white text-brand-blue shadow-lg') : 'text-white/40 hover:text-white'}`}>
            <Gamepad2 size={18} /> Roblox
          </button>
          <button type="button" onClick={() => setActiveTab('ML')} className={`flex items-center gap-3 px-8 py-3.5 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${activeTab === 'ML' ? (isAdminDarkMode ? 'bg-brand-blue text-white shadow-lg' : 'bg-white text-brand-blue shadow-lg') : 'text-white/40 hover:text-white'}`}>
            <Sword size={18} /> MLBB
          </button>
        </div>
        <div className="space-y-1">
          <h2 className="text-2xl font-black uppercase tracking-tighter text-white">New Transaction</h2>
          <p className={`text-[10px] font-black uppercase tracking-widest transition-colors duration-700 ${isAdminDarkMode ? 'text-slate-400 opacity-40' : 'text-white/40'}`}>Registry entry protocol</p>
        </div>
      </div>

      {success && (
        <div className="p-6 rounded-3xl bg-emerald-500 text-white flex items-center justify-between animate-scaleUp shadow-xl shadow-emerald-500/20">
          <div className="flex items-center gap-4">
            <CheckCircle size={24} />
            <span className="text-xs font-black uppercase tracking-widest">{success}</span>
          </div>
          <button onClick={() => setSuccess('')}><X size={20}/></button>
        </div>
      )}

      <div className={`rounded-[2.5rem] border p-8 md:p-12 transition-all duration-700 ${glassStyle}`}>
        <form onSubmit={activeTab === 'ROBLOX' ? handleRobloxSubmit : handleMLSubmit} className="space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className={labelStyle}><User size={14} /> Authorized Client</label>
              <select value={activeTab === 'ROBLOX' ? roblox.clientName : ml.clientFacebook} onChange={(e) => activeTab === 'ROBLOX' ? setRoblox(prev => ({...prev, clientName: e.target.value})) : setMl(prev => ({...prev, clientFacebook: e.target.value}))} className={inputStyle}>
                <option value="Admin" className="bg-slate-900">SYSTEM ADMIN</option>
                {state.clients.filter(c => c.status === 'APPROVED').map(c => <option key={c.id} value={c.facebookName} className="bg-slate-900">{c.facebookName}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className={labelStyle}><Hash size={14} /> {activeTab === 'ROBLOX' ? 'Roblox Username' : 'In-Game Name (IGN)'}</label>
              <input type="text" required placeholder="Identifier..." value={activeTab === 'ROBLOX' ? roblox.robloxUsername : ml.ign} onChange={(e) => activeTab === 'ROBLOX' ? setRoblox(prev => ({...prev, robloxUsername: e.target.value})) : setMl(prev => ({...prev, ign: e.target.value}))} className={inputStyle} />
            </div>
            {activeTab === 'ML' && (
              <>
                <div className="space-y-2"><label className={labelStyle}>User ID (UID)</label><input type="text" required value={ml.mlId} onChange={(e) => setMl(prev => ({...prev, mlId: e.target.value}))} className={inputStyle} /></div>
                <div className="space-y-2"><label className={labelStyle}>Server/Zone</label><input type="text" required value={ml.serverId} onChange={(e) => setMl(prev => ({...prev, serverId: e.target.value}))} className={inputStyle} /></div>
              </>
            )}
            <div className="space-y-2">
              <label className={labelStyle}><Layers size={14} /> {activeTab === 'ROBLOX' ? 'Robux Amount' : 'Service Type'}</label>
              {activeTab === 'ROBLOX' ? (
                <input type="number" required value={roblox.amount} onChange={(e) => setRoblox(prev => ({...prev, amount: e.target.value}))} className={inputStyle} />
              ) : (
                <select value={ml.type} onChange={(e) => setMl(prev => ({...prev, type: e.target.value as MLType}))} className={inputStyle}>
                  {Object.values(MLType).map(v => <option key={v} value={v} className="bg-slate-900">{v}</option>)}
                </select>
              )}
            </div>
            <div className="space-y-2">
              <label className={labelStyle}><CreditCard size={14} /> {activeTab === 'ROBLOX' ? 'Tax Status' : 'Payment Protocol'}</label>
              <select value={activeTab === 'ROBLOX' ? roblox.paymentMethod : ml.paymentStatus} onChange={(e) => activeTab === 'ROBLOX' ? setRoblox(prev => ({...prev, paymentMethod: e.target.value as any})) : setMl(prev => ({...prev, paymentStatus: e.target.value as any}))} className={inputStyle}>
                {activeTab === 'ROBLOX' ? (
                  <>
                    <option value="CT" className="bg-slate-900">Covered Tax (CT)</option>
                    <option value="NCT" className="bg-slate-900">Non-Tax (NCT)</option>
                  </>
                ) : (
                  <>
                    <option value={MLPaymentStatus.PAID} className="bg-slate-900">Paid</option>
                    <option value={MLPaymentStatus.HALF_PAID} className="bg-slate-900">Half Paid</option>
                    <option value={MLPaymentStatus.NOT_PAID} className="bg-slate-900">Not Paid</option>
                  </>
                )}
              </select>
            </div>
            {activeTab === 'ROBLOX' && (
              <div className="space-y-2">
                <label className={labelStyle}><Clock size={14} /> Deployment Speed</label>
                <select value={roblox.speed} onChange={(e) => setRoblox(prev => ({...prev, speed: e.target.value as RobloxSpeed}))} className={inputStyle}>
                  <option value={RobloxSpeed.FAST} className="bg-slate-900">FAST (3 Days)</option>
                  <option value={RobloxSpeed.SLOW} className="bg-slate-900">SLOW (7 Days)</option>
                  <option value={RobloxSpeed.MINS} className="bg-slate-900">MINS (Instant/24h)</option>
                </select>
              </div>
            )}
          </div>
          <div className="space-y-2">
            <label className={labelStyle}><Wallet size={14} /> Selling Price (PHP)</label>
            <div className="relative">
              <span className={`absolute left-6 top-1/2 -translate-y-1/2 font-black text-xl ${isAdminDarkMode ? 'text-brand-blue' : 'text-white'}`}>₱</span>
              <input type="text" inputMode="decimal" required placeholder="0.00" value={activeTab === 'ROBLOX' ? roblox.price : ml.price} onChange={(e) => activeTab === 'ROBLOX' ? handlePriceChange(e.target.value, setRoblox) : handlePriceChange(e.target.value, setMl)} className={`${inputStyle} !pl-12 !py-5 text-xl transition-all duration-700 ${isAdminDarkMode ? 'bg-brand-blue/10 border-brand-blue/30' : 'bg-white/10 border-white/20'}`} />
            </div>
          </div>
          <div className="pt-6">
            <button type="submit" className={`w-full py-5 font-black rounded-2xl shadow-xl transition-all active:scale-95 text-[12px] uppercase tracking-widest flex items-center justify-center gap-3 ${isAdminDarkMode ? 'bg-brand-blue text-white shadow-brand-blue/20' : 'bg-white text-brand-blue shadow-white/10'}`}>
              Commit Entry <ArrowRight size={18} />
            </button>
          </div>
        </form>
      </div>

      {pendingOrder && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-950/90 backdrop-blur-md animate-fadeIn overflow-y-auto no-scrollbar" onClick={() => setPendingOrder(null)}>
          <div className={`rounded-3xl p-10 max-w-[450px] w-full shadow-2xl border text-center animate-scaleUp transition-all duration-700 relative z-[210] my-auto ${isAdminDarkMode ? 'bg-slate-900 border-white/10' : 'bg-white/10 border-white/20 backdrop-blur-3xl'}`} onClick={e => e.stopPropagation()}>
            <div className={`w-20 h-20 rounded-3xl mx-auto mb-8 flex items-center justify-center ${isAdminDarkMode ? 'bg-brand-blue/10 text-brand-blue' : 'bg-white/10 text-white'}`}>
              {pendingOrder.type === 'ROBLOX' ? <Gamepad2 size={36} /> : <Sword size={36} />}
            </div>
            <h3 className="text-xl font-black mb-2 uppercase tracking-tight text-white">Final Review</h3>
            <p className="text-[10px] font-black opacity-40 uppercase tracking-widest mb-8 text-white/60">Registry verification required</p>
            <div className={`text-left p-6 rounded-2xl space-y-3 mb-8 text-xs font-bold uppercase tracking-tight transition-all duration-700 ${isAdminDarkMode ? 'bg-white/5' : 'bg-white/10'} text-white`}>
              <div className="flex justify-between"><span className="opacity-40">Client</span><span>{pendingOrder.data.clientName || pendingOrder.data.clientFacebook}</span></div>
              <div className="flex justify-between"><span className="opacity-40">Target</span><span className={isAdminDarkMode ? 'text-brand-blue' : 'text-white'}>{pendingOrder.data.robloxUsername || pendingOrder.data.ign}</span></div>
              <div className={`flex justify-between border-t pt-3 mt-3 transition-colors duration-700 ${isAdminDarkMode ? 'border-white/5' : 'border-white/10'}`}>
                <span className="opacity-40">Price</span>
                <span className={`text-lg font-black ${isAdminDarkMode ? 'text-brand-blue' : 'text-white'}`}>₱{Number(pendingOrder.data.price).toLocaleString()}</span>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <button onClick={executeDeployment} className={`w-full py-4 font-black rounded-xl uppercase text-[11px] tracking-widest shadow-lg transition-all active:scale-95 ${isAdminDarkMode ? 'bg-brand-blue text-white shadow-brand-blue/20' : 'bg-white text-brand-blue shadow-white/10'}`}>Commit to Database</button>
              <button onClick={() => setPendingOrder(null)} className="w-full py-4 font-black rounded-xl uppercase text-[10px] tracking-widest transition-opacity text-white/60 hover:text-white">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddTransaction;
