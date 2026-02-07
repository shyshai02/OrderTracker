
import React, { useState, useEffect } from 'react';
import { useApp } from '../../AppContext';
import { 
  Image as ImageIcon, Gamepad2, Sword, Package, 
  ZoomIn, X, Download, Info, 
  AlignStartVertical, AlignCenterVertical, AlignEndVertical 
} from 'lucide-react';

const VisualLists: React.FC = () => {
  const { state, isAdminDarkMode } = useApp();
  const { settings } = state;
  const [activeFilter, setActiveFilter] = useState<'roblox' | 'ml' | 'other'>('roblox');
  const [zoomImage, setZoomImage] = useState<{ url: string, title: string, category: string } | null>(null);
  const [modalPos, setModalPos] = useState<'start' | 'center' | 'end'>('center');

  // Comprehensive scroll lock for asset viewing
  useEffect(() => {
    if (zoomImage) {
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      const scrollY = document.body.style.top;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      if (scrollY) {
        window.scrollTo(0, parseInt(scrollY || '0') * -1);
      }
    }
    return () => {
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [zoomImage]);

  const handleImageClick = (url: string, title: string, category: string) => {
    // Only allow viewing on desktop (width >= 768px)
    if (window.innerWidth >= 768) {
      setZoomImage({ url, title, category });
    }
  };

  const categories = [
    { 
      id: 'roblox', 
      title: 'Roblox Catalog', 
      urls: settings.robloxPriceListUrls || [], 
      icon: Gamepad2, 
      color: 'blue'
    },
    { 
      id: 'ml', 
      title: 'MLBB Collection', 
      urls: settings.mlPriceListUrls || [], 
      icon: Sword, 
      color: 'indigo'
    },
    { 
      id: 'other', 
      title: 'Other Services', 
      urls: settings.otherPriceListUrls || [], 
      icon: Package, 
      color: 'amber'
    },
  ];

  const filteredCategories = categories.filter(c => c.id === activeFilter);

  const filterOptions = [
    { label: 'ROBLOX', value: 'roblox', icon: Gamepad2 },
    { label: 'MLBB', value: 'ml', icon: Sword },
    { label: 'OTHER', value: 'other', icon: Package },
  ];

  const glassStyle = isAdminDarkMode 
    ? 'bg-slate-900/60 border-white/5 backdrop-blur-2xl shadow-2xl' 
    : 'bg-white/10 border-white/20 backdrop-blur-2xl shadow-xl text-white';

  return (
    <div className="space-y-8 animate-fadeIn w-full max-w-7xl mx-auto pb-20">
      <div className={`flex flex-col items-center justify-center gap-6 border-b pb-8 transition-colors duration-700 ${isAdminDarkMode ? 'border-white/5' : 'border-white/10'}`}>
        <div className="space-y-1.5 text-center">
          <div className="flex flex-col items-center gap-3">
            <div className={`w-10 h-10 bg-brand-blue rounded-xl flex items-center justify-center text-white shadow-md`}>
              <ImageIcon size={20} />
            </div>
            <h1 className="text-lg md:text-xl font-black tracking-tighter uppercase text-white leading-none">Visual Asset Hub</h1>
          </div>
          <p className={`text-[8px] font-black uppercase tracking-[0.3em] opacity-40 flex items-center justify-center gap-1.5 text-white/40`}>
             Registry graphics log.
          </p>
        </div>

        <div className={`p-1 rounded-[1.5rem] border flex gap-1 transition-all duration-700 ${isAdminDarkMode ? 'bg-slate-950 border-white/5' : 'bg-white/5 border-white/10 backdrop-blur-3xl'}`}>
          {filterOptions.map((opt) => (
            <button 
              key={opt.value}
              onClick={() => setActiveFilter(opt.value as any)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-[1.2rem] font-black text-[9px] uppercase tracking-widest transition-all duration-300 ${
                activeFilter === opt.value 
                  ? 'bg-brand-blue text-white shadow-md scale-105' 
                  : (isAdminDarkMode ? 'text-slate-500 hover:text-white' : 'text-white/40 hover:text-white')
              }`}
            >
              <opt.icon size={12} /> <span className="hidden lg:inline">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-10">
        {filteredCategories.map((cat) => (
          <section key={cat.id} className="space-y-5 animate-fadeIn">
            <div className="flex justify-center px-2">
              <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3 text-center sm:text-left">
                <div className={`p-2.5 rounded-lg transition-all ${
                  cat.id === 'roblox' ? 'bg-brand-blue/10 text-brand-blue' :
                  cat.id === 'ml' ? 'bg-indigo-500/10 text-indigo-400' :
                  'bg-amber-500/10 text-amber-400'
                }`}>
                  <cat.icon size={16} />
                </div>
                <div className="flex flex-col items-center sm:items-start">
                  <h2 className="text-base font-black tracking-tight uppercase leading-none text-white">{cat.title}</h2>
                  <p className={`text-[7px] font-black uppercase tracking-[0.2em] mt-0.5 text-white/30`}>{cat.urls.length} Protocol Assets</p>
                </div>
              </div>
            </div>

            {cat.urls.length > 0 ? (
              <div className="flex flex-wrap justify-center gap-6">
                {cat.urls.map((url, idx) => (
                  <div 
                    key={idx} 
                    className={`group relative rounded-[2rem] border overflow-hidden transition-all md:hover:scale-[1.02] md:cursor-pointer shadow-lg duration-500 w-full sm:w-[280px] ${glassStyle}`}
                    onClick={() => handleImageClick(url, `${cat.title} #${idx + 1}`, cat.title)}
                  >
                    <div className="aspect-[3/4] overflow-hidden relative flex items-center justify-center bg-black/5">
                      <img 
                        src={url} 
                        alt={`${cat.title} ${idx}`} 
                        className="max-w-full max-h-full object-contain transition-transform duration-1000 md:group-hover:scale-105 p-3" 
                      />
                      {/* Only show Preview Overlay on Desktop */}
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-blue/80 via-transparent to-transparent opacity-0 md:group-hover:opacity-100 transition-all duration-500 hidden md:flex flex-col justify-end p-6">
                        <div className="flex items-center gap-2.5 text-white transform translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                          <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-md flex items-center justify-center shadow-xl">
                            <ZoomIn size={14} />
                          </div>
                          <span className="text-[9px] font-black uppercase tracking-[0.1em] block">Preview Asset</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={`rounded-[2rem] border-2 border-dashed py-16 text-center transition-all duration-700 ${isAdminDarkMode ? 'bg-slate-950/50 border-white/5' : 'bg-white/5 border-white/10 backdrop-blur-xl'}`}>
                <h3 className="text-xs font-black uppercase tracking-tight mb-0.5 opacity-60 text-white">Registry Empty</h3>
                <p className="text-white/20 font-bold text-[7px] uppercase tracking-[0.3em]">No initialized assets.</p>
              </div>
            )}
          </section>
        ))}
      </div>

      {zoomImage && (
        <div 
          className={`fixed inset-0 z-[120] hidden md:flex ${
            modalPos === 'start' ? 'items-start pt-6' : 
            modalPos === 'end' ? 'items-end pb-6' : 
            'items-center'
          } justify-center p-4 bg-slate-950/90 backdrop-blur-sm animate-fadeIn overflow-hidden touch-none`}
          onClick={() => setZoomImage(null)}
        >
          <div 
            className="w-full max-w-[90vw] md:max-w-lg bg-slate-900 rounded-[2rem] border border-white/10 shadow-2xl relative overflow-hidden animate-scaleIn flex flex-col transition-all duration-500"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header with Vertical Alignment Controller */}
            <div className="flex items-center justify-between p-4 border-b border-white/5 bg-white/5 shrink-0">
              <div className="flex flex-col">
                <span className="text-[7px] font-black text-brand-blue uppercase tracking-widest leading-none mb-1">ASSET VIEW</span>
                <span className="text-[10px] font-black text-white uppercase tracking-tight leading-none">{zoomImage.title}</span>
              </div>
              
              <div className="flex items-center gap-1.5 px-2 py-1 bg-black/20 rounded-xl border border-white/5">
                <button 
                  title="Align Top"
                  onClick={() => setModalPos('start')} 
                  className={`p-1.5 rounded-lg transition-all ${modalPos === 'start' ? 'bg-brand-blue text-white' : 'text-white/20 hover:text-white'}`}
                >
                  <AlignStartVertical size={14}/>
                </button>
                <button 
                  title="Align Center"
                  onClick={() => setModalPos('center')} 
                  className={`p-1.5 rounded-lg transition-all ${modalPos === 'center' ? 'bg-brand-blue text-white' : 'text-white/20 hover:text-white'}`}
                >
                  <AlignCenterVertical size={14}/>
                </button>
                <button 
                  title="Align Bottom"
                  onClick={() => setModalPos('end')} 
                  className={`p-1.5 rounded-lg transition-all ${modalPos === 'end' ? 'bg-brand-blue text-white' : 'text-white/20 hover:text-white'}`}
                >
                  <AlignEndVertical size={14}/>
                </button>
              </div>

              <button 
                onClick={() => setZoomImage(null)} 
                className="w-8 h-8 flex items-center justify-center bg-white/5 text-white/60 hover:text-white hover:bg-rose-500 rounded-lg transition-all"
              >
                <X size={18} />
              </button>
            </div>
            
            {/* Body */}
            <div className="flex-1 p-4 flex flex-col overflow-hidden min-h-0 bg-black/20 justify-center items-center">
              <img 
                src={zoomImage.url} 
                alt="Asset" 
                className="max-w-full max-h-[65vh] object-contain rounded-xl shadow-lg"
                draggable={false}
              />
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-white/5 flex items-center justify-between bg-white/5 shrink-0">
              <div className="flex items-center gap-2">
                <Info size={12} className="text-brand-blue" />
                <span className="text-[8px] font-black text-white/40 uppercase tracking-widest leading-none">{zoomImage.category}</span>
              </div>
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-blue text-white text-[8px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-md">
                <Download size={10} /> Export
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VisualLists;
