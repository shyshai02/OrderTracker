
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { CheckCircle } from 'lucide-react';
import { useApp } from '../../AppContext';
import {
  User, Package, Lock, History, Upload, Image as ImageIcon,
  Trash2, RefreshCw, Save, AlertTriangle,
  X, ShieldAlert, Key, Fingerprint,
  Gamepad2, Sword, PlusCircle, Palette, Sliders, Edit3, Camera,
  Mail, Smartphone, QrCode, Monitor, Layout, Send, Clock, UserCog
} from 'lucide-react';

type SettingsAction =
  | 'SYNC_PROFILE'
  | 'APPLY_BACKDROP'
  | 'DEPLOY_ASSETS'
  | 'UPDATE_USERNAME_REQUEST'
  | 'UPDATE_USERNAME_FINALIZE'
  | 'ROTATE_KEYS'
  | 'CLEAR_LOGS'
  | 'UPDATE_THEME'
  | 'VERIFY_GMAIL'
  | 'REMOVE_DEVICE';

interface PendingAction {
  type: SettingsAction;
  title: string;
  description: string;
  deviceId?: string;
}

type IdentitySubMode = 'PROFILE' | 'THEME' | 'BACKDROP';
type AssetsSubMode = 'ROBLOX' | 'ML' | 'OTHER';
type SecuritySubMode = 'CREDENTIALS' | 'GMAIL' | 'DEVICES';

const Settings: React.FC = () => {
  const { state, updateSettings, isAdminDarkMode, sendOTP, verifyOTP, removeAdminDevice } = useApp();
  const { settings } = state;
  
  const [activeTab, setActiveTab] = useState<'IDENTITY' | 'ASSETS' | 'SECURITY' | 'LOGS'>('IDENTITY');
  const [identityMode, setIdentityMode] = useState<IdentitySubMode>('PROFILE');
  const [assetsMode, setAssetsMode] = useState<AssetsSubMode>('ROBLOX');
  const [securityMode, setSecurityMode] = useState<SecuritySubMode>('CREDENTIALS');

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error', msg: string } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [pendingAssetRemoval, setPendingAssetRemoval] = useState<{ mode: string, index: number, url: string } | null>(null);
  const [resendTimer, setResendTimer] = useState(0);

  // Form States
  const [profileForm, setProfileForm] = useState({
    systemName: settings.systemName,
    adminProfilePic: settings.adminProfilePic,
    backgroundUrl: settings.backgroundUrl,
    themeColor: settings.themeColor || '#EC4899',
  });

  const [assetUrls, setAssetUrls] = useState({
    roblox: settings.robloxPriceListUrls || [],
    ml: settings.mlPriceListUrls || [],
    other: settings.otherPriceListUrls || []
  });

  const [securityForm, setSecurityForm] = useState({
    adminUsername: settings.adminUsername,
    usernameOtp: ''
  });

  const [usernameStep, setUsernameStep] = useState<'IDLE' | 'VERIFY'>('IDLE');
  const [gmailInput, setGmailInput] = useState(settings.linkedGmail || '');
  const [gmailOtp, setGmailOtp] = useState('');
  const [gmailStep, setGmailStep] = useState<'IDLE' | 'VERIFY'>(settings.isGmailVerified ? 'IDLE' : 'IDLE');

  useEffect(() => {
    let interval: any;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const notify = (type: 'success' | 'error', msg: string) => {
    setFeedback({ type, msg });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleAssetRemoval = () => {
    if (!pendingAssetRemoval) return;
    const { mode, index } = pendingAssetRemoval;
    const key = mode.toLowerCase() as keyof typeof assetUrls;
    const next = [...assetUrls[key]];
    next.splice(index, 1);
    setAssetUrls(p => ({ ...p, [key]: next }));
    setPendingAssetRemoval(null);
    notify('success', 'Asset removed');
  };

  const executeAction = async () => {
    if (!pendingAction) return;
    setIsProcessing(true);
    
    try {
      switch (pendingAction.type) {
        case 'SYNC_PROFILE':
          await updateSettings({ systemName: profileForm.systemName, adminProfilePic: profileForm.adminProfilePic });
          notify('success', 'Profile updated');
          break;
        case 'UPDATE_THEME':
          await updateSettings({ themeColor: profileForm.themeColor });
          notify('success', 'Theme updated');
          break;
        case 'APPLY_BACKDROP':
          await updateSettings({ backgroundUrl: profileForm.backgroundUrl });
          notify('success', 'Backdrop updated');
          break;
        case 'DEPLOY_ASSETS':
          await updateSettings({
            robloxPriceListUrls: assetUrls.roblox,
            mlPriceListUrls: assetUrls.ml,
            otherPriceListUrls: assetUrls.other
          });
          notify('success', 'Assets synced');
          break;
        case 'UPDATE_USERNAME_REQUEST':
          const sendRes = await sendOTP(settings.linkedGmail!);
          if (sendRes.success) {
            setUsernameStep('VERIFY');
            setResendTimer(60);
            notify('success', 'Token sent');
          }
          break;
        case 'UPDATE_USERNAME_FINALIZE':
          const verifyRes = await verifyOTP(settings.linkedGmail || '', securityForm.usernameOtp);
          if (verifyRes.success) {
            await updateSettings({ adminUsername: securityForm.adminUsername });
            notify('success', 'Handle updated');
            setUsernameStep('IDLE');
          }
          break;
        case 'VERIFY_GMAIL':
          const res = await verifyOTP(gmailInput, gmailOtp.trim());
          if (res.success) {
            await updateSettings({ linkedGmail: gmailInput, isGmailVerified: true });
            notify('success', 'Verified');
            setGmailStep('IDLE');
          }
          break;
        case 'CLEAR_LOGS':
          notify('success', 'Logs cleared');
          break;
        case 'REMOVE_DEVICE':
          if (pendingAction.deviceId) {
            await removeAdminDevice(pendingAction.deviceId);
            notify('success', 'Device removed');
          }
          break;
      }
    } catch (e) {
      notify('error', 'Action failed');
    }
    
    setIsProcessing(false);
    setPendingAction(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, mode: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (mode === 'PROFILE_PIC') setProfileForm(p => ({ ...p, adminProfilePic: result }));
      else if (mode === 'BACKDROP') setProfileForm(p => ({ ...p, backgroundUrl: result }));
      else if (mode === 'ROBLOX') setAssetUrls(a => ({ ...a, roblox: [...a.roblox, result] }));
      else if (mode === 'ML') setAssetUrls(a => ({ ...a, ml: [...a.ml, result] }));
      else if (mode === 'OTHER') setAssetUrls(a => ({ ...a, other: [...a.other, result] }));
      setIsProcessing(false);
      notify('success', 'Asset loaded');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const cardStyle = `p-4 md:p-6 rounded-[1.2rem] border transition-all duration-300 animate-fadeIn ${
    isAdminDarkMode ? 'bg-slate-900/40 border-white/5 shadow-xl backdrop-blur-xl' : 'bg-white/10 border-white/10 backdrop-blur-xl text-white'
  }`;

  const inputStyle = `w-full px-4 py-2.5 rounded-xl border outline-none text-[11px] font-bold transition-all ${
    isAdminDarkMode ? 'bg-slate-950/40 border-white/5 text-white focus:border-brand-blue/30' : 'bg-white/5 border-white/10 text-white focus:bg-white/10'
  }`;

  const subBtnStyle = (active: boolean) => `px-4 py-2 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all ${
    active ? (isAdminDarkMode ? 'bg-brand-blue text-white' : 'bg-white text-brand-blue shadow-md') : 'text-white/30 hover:text-white'
  } touch-manipulation`;

  const primaryBtn = `w-full py-3 font-black rounded-xl text-[9px] uppercase tracking-widest shadow-md transition-all active:scale-95 disabled:opacity-30 ${
    isAdminDarkMode ? 'bg-brand-blue text-white shadow-brand-blue/10' : 'bg-white text-brand-blue shadow-white/5'
  } touch-manipulation`;

  return (
    <div className={`max-w-xl mx-auto space-y-6 animate-fadeIn pb-24 px-4`}>
      <div className="text-center space-y-4">
        <div>
          <h2 className="text-lg md:text-xl font-black tracking-tight uppercase text-white">Kernel</h2>
          <p className="text-[8px] font-black uppercase tracking-[0.4em] text-white/20">Operational Root</p>
        </div>
        
        <div className={`inline-flex p-1 rounded-2xl border transition-all ${isAdminDarkMode ? 'bg-slate-950 border-white/5' : 'bg-white/5 border-white/10'}`}>
          {[
            { id: 'IDENTITY', icon: User },
            { id: 'ASSETS', icon: Package },
            { id: 'SECURITY', icon: Lock },
            { id: 'LOGS', icon: History }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`p-2.5 px-5 rounded-xl transition-all ${activeTab === t.id ? (isAdminDarkMode ? 'bg-brand-blue text-white shadow-md' : 'bg-white text-brand-blue shadow-md') : 'text-white/20'}`}
            >
              <t.icon size={14} />
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {activeTab === 'IDENTITY' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex justify-center">
              <div className={`p-1 rounded-xl border flex gap-1 ${isAdminDarkMode ? 'bg-slate-950/50 border-white/5' : 'bg-white/5 border-white/10'}`}>
                {[{ id: 'PROFILE', label: 'ID' }, { id: 'THEME', label: 'THEME' }, { id: 'BACKDROP', label: 'BG' }].map(m => (
                  <button key={m.id} onClick={() => setIdentityMode(m.id as any)} className={subBtnStyle(identityMode === m.id)}>{m.label}</button>
                ))}
              </div>
            </div>

            <div className={cardStyle}>
              {identityMode === 'PROFILE' && (
                <div className="flex flex-col items-center gap-6">
                  <div className="relative group">
                    <div className={`w-20 h-20 rounded-2xl overflow-hidden border transition-all ${isAdminDarkMode ? 'border-brand-blue/20 bg-slate-950' : 'border-white/20 bg-white/5'} flex items-center justify-center`}>
                      {profileForm.adminProfilePic ? <img src={profileForm.adminProfilePic} className="w-full h-full object-cover" /> : <User size={24} className="opacity-10" />}
                      <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity rounded-2xl">
                        <Camera size={18} className="text-white" /><input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'PROFILE_PIC')} />
                      </label>
                    </div>
                  </div>
                  <div className="w-full space-y-4">
                    <input type="text" value={profileForm.systemName} onChange={e => setProfileForm({...profileForm, systemName: e.target.value})} className={`${inputStyle} text-center`} placeholder="System Name" />
                    <button onClick={() => setPendingAction({ type: 'SYNC_PROFILE', title: 'Update ID', description: 'Confirm identity update.' })} className={primaryBtn}>Sync Handle</button>
                  </div>
                </div>
              )}

              {identityMode === 'THEME' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <input type="color" value={profileForm.themeColor} onChange={e => setProfileForm({...profileForm, themeColor: e.target.value})} className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-none" />
                    <input type="text" value={profileForm.themeColor} readOnly className={`${inputStyle} font-mono`} />
                  </div>
                  <button onClick={() => setPendingAction({ type: 'UPDATE_THEME', title: 'Save Theme', description: 'Commit visual branding.' })} className={primaryBtn}>Apply Color</button>
                </div>
              )}

              {identityMode === 'BACKDROP' && (
                <div className="space-y-4 flex flex-col items-center">
                  <label className={`w-full py-8 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer ${isAdminDarkMode ? 'border-white/5' : 'border-white/10'} group`}>
                    <Upload size={18} className="opacity-20 group-hover:opacity-100 transition-opacity" />
                    <span className="text-[7px] font-black uppercase mt-2 text-white/20">Binary Load</span>
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'BACKDROP')} />
                  </label>
                  {profileForm.backgroundUrl && <img src={profileForm.backgroundUrl} className="w-full h-20 object-cover rounded-xl" />}
                  <button onClick={() => setPendingAction({ type: 'APPLY_BACKDROP', title: 'Deploy BG', description: 'Update system backdrop.' })} className={primaryBtn}>Deploy Canvas</button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'ASSETS' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex justify-center">
              <div className={`p-1 rounded-xl border flex gap-1 ${isAdminDarkMode ? 'bg-slate-950/50 border-white/5' : 'bg-white/5 border-white/10'}`}>
                {['ROBLOX', 'ML', 'OTHER'].map(m => (
                  <button key={m} onClick={() => setAssetsMode(m as any)} className={subBtnStyle(assetsMode === m)}>{m}</button>
                ))}
              </div>
            </div>

            <div className={cardStyle}>
              <label className={`w-full py-4 mb-4 rounded-xl flex items-center justify-center gap-2 text-[8px] font-black uppercase tracking-widest cursor-pointer shadow-sm ${isAdminDarkMode ? 'bg-brand-blue text-white' : 'bg-white text-brand-blue'}`}>
                <PlusCircle size={14} /> Add Asset<input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, assetsMode)} />
              </label>
              <div className="grid grid-cols-4 gap-2">
                {(assetUrls as any)[assetsMode.toLowerCase()].map((url: string, i: number) => (
                  <div key={i} className="group aspect-square rounded-lg overflow-hidden relative border border-white/5">
                    <img src={url} className="w-full h-full object-cover" />
                    <button onClick={() => setPendingAssetRemoval({ mode: assetsMode, index: i, url })} className="absolute inset-0 bg-rose-600/90 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white"><Trash2 size={16}/></button>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-6 border-t border-white/5">
                <button onClick={() => setPendingAction({ type: 'DEPLOY_ASSETS', title: 'Sync Assets', description: 'Commit catalog changes.' })} className={primaryBtn}>Save Registry</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'SECURITY' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex justify-center">
              <div className={`p-1 rounded-xl border flex gap-1 ${isAdminDarkMode ? 'bg-slate-950/50 border-white/5' : 'bg-white/5 border-white/10'}`}>
                {[{ id: 'CREDENTIALS', label: 'ID' }, { id: 'GMAIL', label: 'MAIL' }, { id: 'DEVICES', label: 'DEVICES' }].map(m => (
                  <button key={m.id} onClick={() => setSecurityMode(m.id as any)} className={subBtnStyle(securityMode === m.id)}>{m.label}</button>
                ))}
              </div>
            </div>

            {securityMode === 'CREDENTIALS' && (
              <div className={cardStyle}>
                 <div className="space-y-4">
                    <div className="text-center pb-2">
                       <h3 className="text-[10px] font-black uppercase tracking-widest text-white/40">Credential Hub</h3>
                    </div>
                    <input type="text" value={securityForm.adminUsername} onChange={e => setSecurityForm({...securityForm, adminUsername: e.target.value})} className={`${inputStyle} text-center`} disabled={usernameStep === 'VERIFY'} />
                    {usernameStep === 'VERIFY' && <input type="text" maxLength={6} value={securityForm.usernameOtp} onChange={e => setSecurityForm({...securityForm, usernameOtp: e.target.value.replace(/[^0-9]/g, '')})} className={`${inputStyle} text-center tracking-[0.5em] text-lg`} placeholder="CODE" />}
                    <button onClick={() => {
                        if (usernameStep === 'IDLE') setPendingAction({ type: 'UPDATE_USERNAME_REQUEST', title: 'Rotate ID', description: 'Request handle rotation.' });
                        else setPendingAction({ type: 'UPDATE_USERNAME_FINALIZE', title: 'Commit ID', description: 'Finalize rotation.' });
                    }} className={primaryBtn}>{usernameStep === 'IDLE' ? 'Rotate Identity' : 'Confirm Rotation'}</button>
                 </div>
              </div>
            )}

            {securityMode === 'GMAIL' && (
              <div className={cardStyle}>
                <div className="space-y-4">
                  <div className="text-center pb-2">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-white/40">Gmail Integration</h3>
                  </div>
                  {settings.isGmailVerified ? (
                    <div className="text-center space-y-4">
                      <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto">
                        <CheckCircle size={24} className="text-emerald-500" />
                      </div>
                      <p className="text-[9px] font-black uppercase text-white/60">Verified: {settings.linkedGmail}</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <input
                        type="email"
                        value={gmailInput}
                        onChange={e => setGmailInput(e.target.value)}
                        className={`${inputStyle} text-center`}
                        placeholder="Enter Gmail address"
                        disabled={gmailStep === 'VERIFY'}
                      />
                      {gmailStep === 'VERIFY' && (
                        <input
                          type="text"
                          maxLength={6}
                          value={gmailOtp}
                          onChange={e => setGmailOtp(e.target.value.replace(/[^0-9]/g, ''))}
                          className={`${inputStyle} text-center tracking-[0.5em] text-lg`}
                          placeholder="000000"
                        />
                      )}
                      <button
                        onClick={() => {
                          if (gmailStep === 'IDLE') {
                            setPendingAction({ type: 'VERIFY_GMAIL', title: 'Send Code', description: 'Send verification code to Gmail.' });
                          } else {
                            setPendingAction({ type: 'VERIFY_GMAIL', title: 'Verify Code', description: 'Verify the entered code.' });
                          }
                        }}
                        className={primaryBtn}
                        disabled={!gmailInput || (gmailStep === 'VERIFY' && gmailOtp.length !== 6)}
                      >
                        {gmailStep === 'IDLE' ? 'Send Code' : 'Verify'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {securityMode === 'DEVICES' && (
              <div className={cardStyle}>
                <div className="space-y-4">
                  <div className="text-center pb-2">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-white/40">Trusted Devices</h3>
                  </div>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto no-scrollbar">
                    {state.adminDevices.map(device => (
                      <div key={device.id} className="p-3 rounded-lg border border-white/5 bg-white/5 flex items-center justify-between gap-4">
                        <div className="flex-1">
                          <p className="text-[9px] font-black uppercase text-white/60">{device.userAgent.split(' ').slice(0, 3).join(' ')}...</p>
                          <span className="text-[7px] font-black opacity-10 text-white font-mono">{new Date(device.lastLogin).toLocaleDateString()}</span>
                        </div>
                        <button onClick={() => setPendingAction({ type: 'REMOVE_DEVICE', title: 'Remove Device', description: 'Remove this trusted device.', deviceId: device.deviceId })} className="text-rose-500 hover:opacity-50 transition-opacity">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'LOGS' && (
          <div className={cardStyle}>
            <div className="flex items-center justify-between mb-4 px-2">
               <span className="text-[9px] font-black text-white/20 uppercase tracking-widest">Audit Trail</span>
               <button onClick={() => setPendingAction({ type: 'CLEAR_LOGS', title: 'Purge Logs', description: 'Wipe all records.' })} className="text-rose-500 hover:opacity-50 transition-opacity"><Trash2 size={14} /></button>
            </div>
            <div className="space-y-1.5 max-h-[300px] overflow-y-auto no-scrollbar">
              {state.activityLogs.map(log => (
                <div key={log.id} className="p-2.5 px-3 rounded-lg border border-white/5 bg-white/5 flex items-center justify-between gap-4">
                   <p className="text-[9px] font-black uppercase text-white/60">{log.action}</p>
                   <span className="text-[7px] font-black opacity-10 text-white font-mono">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {pendingAssetRemoval && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-6 bg-slate-950/95 backdrop-blur-xl animate-fadeIn">
          <div className={`rounded-3xl p-6 max-w-[280px] w-full border text-center animate-scaleUp ${isAdminDarkMode ? 'bg-slate-900 border-white/10 shadow-2xl' : 'bg-white/10 border-white/20 backdrop-blur-3xl'}`}>
            <h3 className="text-sm font-black mb-1 text-white">PURGE?</h3>
            <img src={pendingAssetRemoval.url} className="w-full aspect-square object-cover rounded-xl my-4 border border-white/5 shadow-lg" />
            <div className="flex flex-col gap-2">
              <button onClick={handleAssetRemoval} className="w-full py-3 font-black rounded-xl bg-rose-600 text-white text-[9px] uppercase">Confirm Purge</button>
              <button onClick={() => setPendingAssetRemoval(null)} className="w-full py-2.5 text-[8px] font-black uppercase text-white/30">Abort</button>
            </div>
          </div>
        </div>
      )}

      {pendingAction && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-slate-950/95 backdrop-blur-xl animate-fadeIn">
          <div className={`rounded-3xl p-6 max-w-[280px] w-full border text-center animate-scaleUp ${isAdminDarkMode ? 'bg-slate-900 border-white/10 shadow-2xl' : 'bg-white/10 border-white/20 backdrop-blur-3xl'}`}>
            <h3 className="text-sm font-black mb-1 text-white uppercase">{pendingAction.title}</h3>
            <p className="text-[8px] font-bold mb-6 text-white/30 uppercase leading-relaxed">{pendingAction.description}</p>
            <div className="flex flex-col gap-2">
              <button onClick={executeAction} className={`w-full py-3 font-black rounded-xl text-[9px] uppercase ${pendingAction.type === 'CLEAR_LOGS' ? 'bg-rose-600' : 'bg-brand-blue'} text-white`}>Confirm Operation</button>
              <button onClick={() => setPendingAction(null)} className="w-full py-2 text-[8px] font-black uppercase text-white/30">Discard</button>
            </div>
          </div>
        </div>
      )}

      {feedback && (
        <div className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-2 px-6 py-3 rounded-full shadow-lg animate-slideUp backdrop-blur-xl border ${feedback.type === 'success' ? 'bg-emerald-600/90 border-emerald-500' : 'bg-rose-600/90 border-rose-500'} text-white`}>
          <span className="text-[8px] font-black uppercase tracking-widest">{feedback.msg}</span>
        </div>
      )}
    </div>
  );
};

export default Settings;
