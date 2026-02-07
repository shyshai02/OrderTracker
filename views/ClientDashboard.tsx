
import React, { useState, useMemo, useEffect, useRef, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';
import { TransactionStatus, RobloxSpeed, MLPaymentStatus, ClientStatus, RobloxTransaction, MLTransaction } from '../types';

import { 
  LogOut as LogOutIcon, Search as SearchIcon, Sun as SunIcon, Moon as MoonIcon, 
  LayoutGrid as LayoutIcon, Activity as ActivityIcon,
  Info as InfoIcon, TrendingUp as TrendIcon,
  Gamepad2 as RobloxIcon, Sword as MLIcon, Package as OtherIcon, BookOpen as CatalogIcon,
  AlertTriangle as AlertIcon, ArrowRightLeft as SwipeIcon
} from 'lucide-react';

type ViewMode = 'ORDERS' | 'PRICES';

const ClientDashboard: React.FC = () => {
  const { state, logout, isClientDarkMode, toggleClientDarkMode } = useApp();
  const navigate = useNavigate();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  const [viewMode, setViewMode] = useState<ViewMode>('ORDERS');
  const [activeTab, setActiveTab] = useState<'ROBLOX' | 'ML'>('ROBLOX');
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | 'ALL'>(TransactionStatus.NOTED);
  const [searchTerm, setSearchTerm] = useState('');
  const [priceFilter, setPriceFilter] = useState<'roblox' | 'ml' | 'other'>('roblox');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const hasBg = !!state.settings.backgroundUrl;

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [viewMode, activeTab, priceFilter]);

  useEffect(() => {
    if (state.currentUser?.role === 'CLIENT') {
      const currentClient = state.clients.find(c => c.id === state.currentUser!.data.id);
      if (!currentClient || currentClient.status !== ClientStatus.APPROVED) {
        logout();
        navigate('/login');
      }
    }
  }, [state.clients, state.currentUser, logout, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const orderStatusOptions = useMemo(() => {
    const common = [
      { label: 'Noted', value: TransactionStatus.NOTED },
    ];
    
    if (activeTab === 'ROBLOX') {
      return [
        ...common,
        { label: 'Processing', value: TransactionStatus.PROCESSING },
        { label: 'Unpending', value: TransactionStatus.UNPENDING },
        { label: 'Done', value: TransactionStatus.DONE },
        { label: 'Delay', value: TransactionStatus.DELAY },
      ];
    }
    return [
      ...common,
      { label: 'Processing', value: TransactionStatus.PROCESSING },
      { label: 'Done', value: TransactionStatus.DONE },
      { label: 'Delay', value: TransactionStatus.DELAY },
    ];
  }, [activeTab]);

  const priceFilterOptions = [
    { label: 'ROBLOX', value: 'roblox', icon: RobloxIcon },
    { label: 'MLBB', value: 'ml', icon: MLIcon },
    { label: 'OTHER', value: 'other', icon: OtherIcon },
  ];

  const filteredOrders = useMemo(() => {
    const orders = activeTab === 'ROBLOX' ? state.robloxTransactions : state.mlTransactions;
    const restricted = [TransactionStatus.ARCHIVED, TransactionStatus.CANCELLED];

    return orders.filter(tx => {
      const targetName = activeTab === 'ROBLOX'
        ? (tx as RobloxTransaction).robloxUsername.toLowerCase()
        : (tx as MLTransaction).ign.toLowerCase();
      const clientName = activeTab === 'ROBLOX'
        ? (tx as RobloxTransaction).clientName.toLowerCase()
        : (tx as MLTransaction).clientFacebook.toLowerCase();

      const matchesSearch = targetName.includes(searchTerm.toLowerCase()) ||
                           clientName.includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'ALL'
        ? !restricted.includes(tx.status)
        : tx.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [activeTab, statusFilter, searchTerm, state.robloxTransactions, state.mlTransactions]);

  const glassStyle = isClientDarkMode 
    ? 'bg-slate-900/50 border-white/5 backdrop-blur-3xl shadow-2xl' 
    : 'bg-white/10 border-white/20 backdrop-blur-3xl shadow-2xl text-white';

  return (
    <div className={`h-screen flex flex-col transition-all duration-700 overflow-hidden ${
      isClientDarkMode ? 'dark text-white' : 'text-white'
    } ${hasBg ? 'bg-transparent' : (isClientDarkMode ? 'bg-slate-950' : 'bg-slate-900')}`}>
      
      <header className={`shrink-0 z-50 h-16 border-b flex items-center px-4 md:px-8 justify-between backdrop-blur-3xl transition-all duration-700 ${
        isClientDarkMode ? 'bg-slate-900/60 border-white/5' : 'bg-white/10 border-white/10'
      }`}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-blue rounded-lg flex items-center justify-center text-white shadow-lg shadow-brand-blue/30 transform rotate-3">
            <TrendIcon size={16} />
          </div>
          <div className="hidden sm:block">
            <h1 className="font-black text-[9px] uppercase tracking-tighter leading-none text-white">{state.settings.systemName}</h1>
            <span className="text-[7px] font-black text-brand-blue uppercase tracking-widest mt-0.5 block">Live Terminal</span>
          </div>
        </div>
        
        <div className="flex items-center gap-0.5">
          <button onClick={toggleClientDarkMode} className={`p-2 rounded-lg transition-all ${isClientDarkMode ? 'hover:bg-white/10' : 'hover:bg-white/10 text-white'}`} aria-label="Toggle theme" role="button">
            {isClientDarkMode ? <SunIcon size={14} /> : <MoonIcon size={14} className="text-white" />}
          </button>
          <button onClick={() => setShowLogoutConfirm(true)} className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all">
            <LogOutIcon size={14} />
          </button>
        </div>
      </header>

      <main 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-8 pb-32 no-scrollbar"
      >
        <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn flex flex-col items-center">
          {viewMode === 'ORDERS' ? (
            <div className="w-full space-y-6 flex flex-col items-center">
              <div className="text-center space-y-2">
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border mb-1 ${isClientDarkMode ? 'bg-brand-blue/10 text-brand-blue border-brand-blue/10' : 'bg-white/10 text-white border-white/20'}`}>
                   <ActivityIcon size={10} className="animate-pulse" />
                   <span className="text-[8px] font-black uppercase tracking-[0.2em]">Live Status Feed</span>
                </div>
                <h2 className="text-xl md:text-2xl font-black tracking-tighter uppercase leading-none drop-shadow-sm text-center text-white">Global Stream</h2>
                <p className={`text-[9px] font-black uppercase tracking-[0.4em] opacity-40 max-w-xs mx-auto text-center text-white/40`}>System registry log</p>
              </div>

              <div className={`inline-flex p-1 rounded-[1.5rem] border transition-all duration-700 ${isClientDarkMode ? 'bg-slate-950 border-white/5 shadow-inner' : 'bg-white/5 border-white/10 backdrop-blur-md'}`}>
                <button onClick={() => { setActiveTab('ROBLOX'); setStatusFilter(TransactionStatus.NOTED); }} className={`px-8 py-2.5 rounded-[1.2rem] text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === 'ROBLOX' ? (isClientDarkMode ? 'bg-slate-700 text-brand-blue' : 'bg-white text-brand-blue') + ' shadow-lg scale-105' : 'text-white/40 hover:text-white'}`} aria-label="Switch to Roblox tab" role="tab">Roblox</button>
                <button onClick={() => { setActiveTab('ML'); setStatusFilter(TransactionStatus.NOTED); }} className={`px-8 py-2.5 rounded-[1.2rem] text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === 'ML' ? (isClientDarkMode ? 'bg-slate-700 text-brand-blue' : 'bg-white text-brand-blue') + ' shadow-lg scale-105' : 'text-white/40 hover:text-white'}`} aria-label="Switch to MLBB tab" role="tab">MLBB</button>
              </div>
              
              <div className="w-full space-y-6 flex flex-col items-center">
                <div className="relative group w-full max-w-md">
                  <SearchIcon size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-white transition-colors" />
                  <input 
                    type="text" placeholder="Search handles..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                    className={`w-full pl-12 pr-6 py-4 rounded-[2rem] border outline-none text-[10px] font-black uppercase tracking-widest transition-all text-center ${
                      isClientDarkMode 
                        ? 'bg-slate-900 border-white/5 text-white focus:border-brand-blue/30 shadow-inner' 
                        : 'bg-white/5 border-white/20 text-white placeholder:text-white/40 backdrop-blur-xl focus:bg-white/10'
                    }`}
                  />
                </div>
                
                <div className="w-full overflow-x-auto no-scrollbar">
                  <div className="flex flex-wrap items-center justify-center gap-1.5 px-4 min-w-full">
                    {orderStatusOptions.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setStatusFilter(opt.value as any)}
                        className={`px-4 py-2 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all border duration-300 ${
                          statusFilter === opt.value
                            ? (isClientDarkMode ? 'bg-brand-blue border-brand-blue text-white shadow-md scale-105' : 'bg-white border-white text-brand-blue shadow-md scale-105')
                            : (isClientDarkMode ? 'bg-white/5 border-white/5 text-slate-400 hover:text-white' : 'bg-white/5 border-white/10 text-white/60 hover:text-white')
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Mobile Swipe Hint */}
              <div className="flex lg:hidden items-center justify-center gap-1.5 text-white/40 animate-pulse">
                <SwipeIcon size={10} />
                <span className="text-[8px] font-black uppercase tracking-widest">Swipe for full record</span>
              </div>

              <div className="w-full animate-fadeIn">
                 {activeTab === 'ROBLOX' ? (
                    <div className={`rounded-[2rem] border overflow-hidden transition-all duration-700 ${glassStyle}`}>
                      <div className="overflow-x-auto scrollbar-thin">
                        <table className="w-full text-left min-w-[800px]">
                          <thead>
                            <tr className={`border-b transition-colors duration-700 ${isClientDarkMode ? 'bg-white/5 border-white/10' : 'bg-white/5 border-white/10'}`}>
                              <th className={`px-6 py-4 text-[8px] font-black uppercase tracking-widest text-white/60`}>Date Order</th>
                              <th className={`px-6 py-4 text-[8px] font-black uppercase tracking-widest text-white/60`}>Username</th>
                              <th className={`px-6 py-4 text-[8px] font-black uppercase tracking-widest text-white/60`}>Amount</th>
                              <th className={`px-6 py-4 text-[8px] font-black uppercase tracking-widest text-white/60`}>Stream</th>
                              <th className={`px-6 py-4 text-[8px] font-black uppercase tracking-widest text-center text-white/60`}>Status</th>
                            </tr>
                          </thead>
                          <tbody className={`divide-y transition-colors duration-700 ${isClientDarkMode ? 'divide-white/10' : 'divide-white/10'}`}>
                            {filteredOrders.map(tx => {
                              const robloxTx = tx as RobloxTransaction;
                              return (
                                <tr key={tx.id} className="transition-all hover:bg-white/5 group">
                                  <td className="px-6 py-4">
                                    <span className={`text-[9px] font-bold font-mono transition-colors duration-700 text-white/40`}>{new Date(robloxTx.date).toLocaleDateString()}</span>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="flex flex-col">
                                      <span className={`font-black tracking-tight text-[11px] text-white`}>{robloxTx.robloxUsername}</span>
                                      <span className={`text-[8px] font-bold uppercase mt-0.5 text-white/30`}>By {robloxTx.clientName}</span>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                      <span className="text-[11px] font-black text-white">{robloxTx.amount.toLocaleString()} <span className="text-[8px] opacity-40">R$</span></span>
                                      <span className={`px-1.5 py-0.5 rounded-[4px] text-[7px] font-black tracking-widest border transition-all ${
                                        robloxTx.paymentMethod === 'CT'
                                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                                          : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                                      }`}>
                                        {robloxTx.paymentMethod}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="flex items-center gap-1.5">
                                      <div className={`w-1.5 h-1.5 rounded-full ${robloxTx.speed === RobloxSpeed.FAST ? 'bg-orange-500' : 'bg-brand-blue'}`}></div>
                                      <span className={`text-[9px] font-black uppercase tracking-widest text-white/60`}>{robloxTx.speed}</span>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                    <StatusBadge status={tx.status} isDark={true} />
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                 ) : (
                    <div className={`rounded-[2rem] border overflow-hidden transition-all duration-700 ${glassStyle}`}>
                      <div className="overflow-x-auto scrollbar-thin">
                        <table className="w-full text-left min-w-[800px]">
                          <thead>
                            <tr className={`border-b transition-colors duration-700 ${isClientDarkMode ? 'bg-white/5 border-white/10' : 'bg-white/5 border-white/10'}`}>
                              <th className={`px-6 py-4 text-[8px] font-black uppercase tracking-widest text-white/60`}>Date Order</th>
                              <th className={`px-6 py-4 text-[8px] font-black uppercase tracking-widest text-white/60`}>Identity / UID</th>
                              <th className={`px-6 py-4 text-[8px] font-black uppercase tracking-widest text-white/60`}>Price & Status</th>
                              <th className={`px-6 py-4 text-[8px] font-black uppercase tracking-widest text-white/60`}>Service</th>
                              <th className={`px-6 py-4 text-[8px] font-black uppercase tracking-widest text-center text-white/60`}>Status</th>
                            </tr>
                          </thead>
                          <tbody className={`divide-y transition-colors duration-700 ${isClientDarkMode ? 'divide-white/10' : 'divide-white/10'}`}>
                            {filteredOrders.map(tx => {
                              const mlTx = tx as MLTransaction;
                              return (
                                <tr key={tx.id} className="transition-all hover:bg-white/5 group">
                                  <td className="px-6 py-4">
                                    <span className={`text-[9px] font-bold font-mono transition-colors duration-700 text-white/40`}>{new Date(mlTx.orderDate).toLocaleDateString()}</span>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="flex flex-col">
                                      <span className={`font-black tracking-tight text-[11px] text-white`}>{mlTx.ign}</span>
                                      <span className={`text-[8px] font-bold mt-0.5 text-white/30`}>{mlTx.mlId} ({mlTx.serverId})</span>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                      <span className="text-[11px] font-black text-white">₱{mlTx.price.toLocaleString()}</span>
                                      <span className={`px-1.5 py-0.5 rounded-[4px] text-[7px] font-black tracking-widest border transition-all ${
                                        mlTx.paymentStatus === MLPaymentStatus.PAID
                                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                                          : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                                      }`}>
                                        {mlTx.paymentStatus}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4">
                                     <span className={`text-[9px] font-black uppercase tracking-widest text-white/60`}>{mlTx.type}</span>
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                    <StatusBadge status={tx.status} isDark={true} />
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                 )}
              </div>
            </div>
          ) : (
            <div className="space-y-8 animate-fadeIn flex flex-col items-center w-full">
              <div className="text-center space-y-2">
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border mb-1 ${isClientDarkMode ? 'bg-brand-blue/10 text-brand-blue border-brand-blue/10' : 'bg-white/10 text-white border-white/20'}`}>
                   <CatalogIcon size={10} />
                   <span className="text-[8px] font-black uppercase tracking-[0.2em]">Asset Library</span>
                </div>
                <h2 className="text-xl md:text-2xl font-black tracking-tighter uppercase leading-none text-center text-white">Price Sheets</h2>
                <p className={`text-[9px] font-black uppercase tracking-[0.4em] opacity-40 max-w-xs mx-auto text-center text-white/40`}>Official catalogs</p>
              </div>

              <div className="w-full flex justify-center">
                <div className={`flex p-1 rounded-[1.8rem] border transition-all duration-700 ${isClientDarkMode ? 'bg-slate-950 border-white/5 shadow-inner' : 'bg-white/5 border-white/10 backdrop-blur-md'}`}>
                  {priceFilterOptions.map((opt) => (
                    <button 
                      key={opt.value}
                      onClick={() => setPriceFilter(opt.value as any)}
                      className={`flex items-center gap-2 px-6 py-3 rounded-[1.4rem] font-black text-[9px] uppercase tracking-widest transition-all duration-500 ${
                        priceFilter === opt.value 
                          ? (isClientDarkMode ? 'bg-brand-blue text-white shadow-md scale-105' : 'bg-white text-brand-blue shadow-md scale-105') 
                          : (isClientDarkMode ? 'text-white/40 hover:text-white' : 'text-white/40 hover:text-white')
                      }`}
                    >
                      <opt.icon size={14} /> <span className="hidden xs:inline">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-6 w-full px-4">
                 {priceFilter === 'roblox' && state.settings.robloxPriceListUrls.map((url, i) => (
                   <PriceCard key={`r-${i}`} url={url} title="Roblox Service" />
                 ))}
                 {priceFilter === 'ml' && state.settings.mlPriceListUrls.map((url, i) => (
                   <PriceCard key={`m-${i}`} url={url} title="MLBB Service" />
                 ))}
                 {priceFilter === 'other' && state.settings.otherPriceListUrls.map((url, i) => (
                   <PriceCard key={`o-${i}`} url={url} title="Package Info" />
                 ))}

                 {((priceFilter === 'roblox' && state.settings.robloxPriceListUrls.length === 0) ||
                  (priceFilter === 'ml' && state.settings.mlPriceListUrls.length === 0) ||
                  (priceFilter === 'other' && state.settings.otherPriceListUrls.length === 0)) && (
                   <div className={`col-span-full py-24 border border-dashed rounded-[2.5rem] flex flex-col items-center justify-center opacity-30 w-full animate-fadeIn transition-all duration-700 ${isClientDarkMode ? 'border-white/10' : 'border-white/20 backdrop-blur-md'}`}>
                      <div className="p-6 rounded-[1.5rem] bg-white/5 mb-4">
                         <CatalogIcon size={32} className="stroke-[1] text-white" />
                      </div>
                      <p className="text-[10px] font-black uppercase tracking-[0.5em] text-white">No assets found</p>
                   </div>
                 )}
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-4rem)] max-w-[280px]">
        <div className={`flex items-center justify-around h-16 rounded-[2rem] border shadow-2xl backdrop-blur-3xl px-6 transition-all duration-700 ${
          isClientDarkMode ? 'bg-slate-900/90 border-white/10' : 'bg-white/10 border-white/20'
        }`}>
          <button onClick={() => setViewMode('ORDERS')} className={`flex flex-col items-center gap-1 transition-all ${viewMode === 'ORDERS' ? 'text-brand-blue scale-110' : 'text-white/40'}`}>
            <ActivityIcon size={18} />
            <span className="text-[7px] font-black uppercase tracking-[0.2em]">Orders</span>
          </button>
          <div className="w-px h-6 bg-white/10" />
          <button onClick={() => setViewMode('PRICES')} className={`flex flex-col items-center gap-1 transition-all ${viewMode === 'PRICES' ? 'text-brand-blue scale-110' : 'text-white/40'}`}>
            <LayoutIcon size={18} />
            <span className="text-[7px] font-black uppercase tracking-[0.2em]">Catalogs</span>
          </button>
        </div>
      </footer>

      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className={`rounded-[2.5rem] p-8 max-w-[340px] w-full border text-center animate-scaleUp transition-all duration-700 ${isClientDarkMode ? 'bg-slate-900 border-white/10 shadow-3xl' : 'bg-white/10 border-white/20 backdrop-blur-3xl'}`}>
            <div className="w-16 h-16 bg-rose-500/10 text-rose-500 rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-inner">
              <AlertIcon size={28} />
            </div>
            <h3 className="text-lg font-black mb-1 uppercase tracking-tight text-white">Logout?</h3>
            <p className="text-[9px] font-black opacity-40 mb-8 uppercase tracking-widest text-white/60">Terminate session</p>
            <div className="flex flex-col gap-2">
              <button onClick={handleLogout} className="w-full py-4 bg-rose-600 text-white font-black rounded-xl text-[10px] uppercase tracking-widest shadow-lg shadow-rose-600/20 transition-all active:scale-95">Yes, Exit</button>
              <button onClick={() => setShowLogoutConfirm(false)} className="w-full py-3 text-white/40 font-black text-[9px] uppercase tracking-widest transition-opacity hover:opacity-100 opacity-50">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const PriceCard: React.FC<{ url: string, title: string }> = ({ url, title }) => (
  <div 
    className={`w-full max-w-[320px] rounded-[2.5rem] border overflow-hidden transition-all duration-700 shadow-2xl bg-white/5 border-white/10 backdrop-blur-xl shadow-xl shadow-black/10`}
  >
    <div className="aspect-[3/4] overflow-hidden relative flex items-center justify-center bg-black/20">
      <img src={url} className="max-w-full max-h-full object-contain" alt={title} />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-6">
        <span className="text-[10px] font-black uppercase tracking-widest block text-white">{title}</span>
      </div>
    </div>
  </div>
);

const StatusBadge: React.FC<{ status: TransactionStatus, isDark?: boolean }> = ({ status, isDark }) => {
  const map: any = {
    DONE: 'text-emerald-400 bg-emerald-500/20 border-emerald-500/40',
    PROCESSING: 'text-brand-blue bg-brand-blue/20 border-brand-blue/40',
    UNPENDING: 'text-amber-400 bg-emerald-500/20 border-emerald-500/40',
    NOTED: 'text-indigo-400 bg-indigo-500/20 border-indigo-500/40',
    DELAY: 'text-rose-400 bg-rose-500/20 border-rose-500/40',
  };
  return <span className={`px-3 py-1.5 rounded-xl text-[8px] font-black uppercase tracking-widest border shadow-sm transition-all duration-300 ${map[status] || 'bg-slate-100 text-slate-500'}`}>{status}</span>;
};

export default memo(ClientDashboard);
