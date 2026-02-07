
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';
import { ClientStatus } from '../types';
import { usernameSchema, otpSchema, validateSchema, sanitizeInput } from '../utils/validation';
import {
  User, ChevronRight,
  Clock, ArrowRight, ShieldAlert,
  Mail, RefreshCw, CheckCircle,
  Activity, Lock, Database, Loader2
} from 'lucide-react';

function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36);
}

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [step, setStep] = useState<'IDENTIFY' | 'VERIFY_ADMIN' | 'CLIENT_PENDING'>('IDENTIFY');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const navigate = useNavigate();
  const { loginAdmin, loginClient, addClientRequest, state, sendOTP, verifyOTP, isDataLoaded, isDeviceKnown, addAdminDevice } = useApp();
  const { settings } = state;

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  useEffect(() => {
    let interval: any;
    if (resendTimer > 0) {
      interval = setInterval(() => setResendTimer(prev => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleIdentify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDataLoaded) return;

    const cleanUser = username.trim();
    if (!cleanUser) {
      setError('Please enter your username.');
      return;
    }

    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));

    if (cleanUser === settings.adminUsername) {
      if (!settings.isGmailVerified || !settings.linkedGmail) {
        setError('Security Error: System email not linked.');
        setLoading(false);
        return;
      }

      // Check if device is already known
      const deviceId = simpleHash(navigator.userAgent + screen.width + screen.height);
      if (isDeviceKnown(deviceId)) {
        // Skip OTP for known device
        if (loginAdmin(settings.adminUsername)) {
          navigate('/admin/dashboard');
        } else {
          setError('Login failed.');
        }
        setLoading(false);
        return;
      }

      // Send OTP for unknown device
      const res = await sendOTP(settings.linkedGmail);
      if (res.success) {
        setStep('VERIFY_ADMIN');
        setResendTimer(30); // Reduced from 60 to 30 seconds for faster retry
        setLoading(false);
      } else {
        setError(res.error || 'Login error.');
        setLoading(false);
      }
      return;
    }

    const loginResult = loginClient(cleanUser);
    if (loginResult.success) {
      navigate('/client/dashboard');
    } else {
      setError(loginResult.message);
      setLoading(false);
    }
  };

  const handleVerifyAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const validation = validateSchema(otpSchema, otpCode);
    if (!validation.success) {
      setError(validation.error || 'Invalid OTP.');
      setLoading(false);
      return;
    }

    const res = await verifyOTP(settings.linkedGmail!, otpCode);
    if (res.success) {
      if (loginAdmin(settings.adminUsername)) {
        // Add device to known devices after successful OTP verification
        const deviceId = simpleHash(navigator.userAgent + screen.width + screen.height);
        await addAdminDevice({
          deviceId,
          lastLogin: Date.now(),
          userAgent: navigator.userAgent
        });
        navigate('/admin/dashboard');
      } else {
        setError('Login failed.');
      }
    } else {
      setError(res.error || 'Invalid code.');
    }
    setLoading(false);
  };

  const handleRequestAccess = () => {
    if (!isDataLoaded) {
      setError('Loading...');
      return;
    }

    const sanitizedUsername = sanitizeInput(username);
    const validation = validateSchema(usernameSchema, sanitizedUsername);
    if (!validation.success) {
      setError(validation.error || 'Invalid username.');
      return;
    }
    const cleanUser = validation.data!;

    const existingClient = state.clients.find(c => c.facebookName.toLowerCase() === cleanUser.toLowerCase());
    if (existingClient) {
      if (existingClient.status === ClientStatus.APPROVED) {
        setError('Account already approved.');
        return;
      }
      if (existingClient.status === ClientStatus.PENDING) {
        setError('Request already submitted.');
        return;
      }
      if (existingClient.status === ClientStatus.BLOCKED) {
        setError('Account is blocked.');
        return;
      }
      if (existingClient.status === ClientStatus.REJECTED) {
        setError('Access denied.');
        return;
      }
    }

    addClientRequest(cleanUser);
    setStep('CLIENT_PENDING');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden bg-slate-50">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[60%] h-[60%] rounded-full blur-[120px] bg-brand-blue/10 animate-pulse"></div>
        <div className="absolute -bottom-[10%] -right-[10%] w-[50%] h-[50%] rounded-full blur-[100px] bg-brand-blue/5"></div>
      </div>

      <div className="w-full max-w-[420px] z-10 animate-fadeIn">
        <div className="text-center mb-8 space-y-4">
          <div className="relative inline-flex">
            <div className="absolute inset-0 blur-3xl rounded-full scale-150 opacity-20 bg-brand-blue"></div>
            <div className="relative w-24 h-24 bg-white shadow-2xl rounded-[3rem] border border-slate-100 flex items-center justify-center transition-transform hover:scale-105 duration-500 overflow-hidden">
               {!isDataLoaded ? <Loader2 size={36} className="text-brand-blue animate-spin" /> : (
                 settings.adminProfilePic ? <img src={settings.adminProfilePic} className="w-full h-full object-cover" /> : <User size={40} className="text-brand-blue" />
               )}
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tighter uppercase text-slate-900">{settings.systemName}</h1>
            <p className="text-[10px] font-black uppercase tracking-[0.5em] mt-2 text-slate-400">Order Tracker</p>
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur-2xl rounded-[3.5rem] border border-slate-200 shadow-2xl p-10 md:p-14 space-y-8 animate-scaleUp">
          {error && (
            <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl text-[10px] font-black uppercase tracking-tight animate-bounce">
              <ShieldAlert size={16} />
              <span>{error}</span>
            </div>
          )}

          {step === 'IDENTIFY' && (
            <form onSubmit={handleIdentify} className="space-y-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Username</label>
                <div className="relative group">
                  <User size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-brand-blue transition-colors" />
                  <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(sanitizeInput(e.target.value))}
                    className="w-full pl-16 pr-8 py-5 bg-slate-50 border border-slate-100 rounded-[1.8rem] outline-none focus:bg-white focus:border-brand-blue transition-all font-black text-sm text-slate-900"
                    disabled={!isDataLoaded}
                    aria-label="Username input"
                    role="textbox"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !isDataLoaded}
                className="w-full py-6 bg-brand-blue hover:bg-pink-600 text-white font-black rounded-[2rem] shadow-xl shadow-brand-blue/20 transition-all active:scale-95 disabled:opacity-50 text-[12px] uppercase tracking-[0.2em] flex items-center justify-center gap-3"
                aria-label="Log in button"
                role="button"
              >
                {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : (
                  <><span>Log in</span><ArrowRight size={20} /></>
                )}
              </button>

              <button 
                type="button" 
                onClick={handleRequestAccess}
                className="w-full py-4 text-[9px] font-black uppercase tracking-widest text-slate-400 border border-dashed border-slate-200 rounded-2xl hover:border-brand-blue hover:text-brand-blue transition-all"
              >
                Request Access
              </button>
            </form>
          )}

          {step === 'VERIFY_ADMIN' && (
            <form onSubmit={handleVerifyAdmin} className="space-y-8 animate-scaleUp">
              <div className="text-center p-8 rounded-[2.5rem] bg-brand-blue/5 border border-brand-blue/10">
                <p className="text-[10px] font-black uppercase tracking-widest text-brand-blue/60 mb-6">Verification</p>
                <input
                  type="text" maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full bg-transparent outline-none text-center text-4xl font-mono font-black tracking-[0.6em] text-slate-900"
                  placeholder="000000"
                  autoFocus
                  aria-label="OTP input"
                  role="textbox"
                />
              </div>

              <button 
                type="submit" 
                disabled={loading || otpCode.length !== 6}
                className="w-full py-6 bg-emerald-500 hover:bg-emerald-600 text-white font-black rounded-[2rem] shadow-xl shadow-emerald-500/20 active:scale-95 text-[12px] uppercase tracking-widest flex items-center justify-center gap-2"
              >
                {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <span>Verify</span>}
              </button>
              
              <button
                type="button"
                onClick={() => setStep('IDENTIFY')}
                className="w-full text-[9px] font-black uppercase tracking-widest text-slate-400 text-center hover:text-rose-500"
                aria-label="Cancel verification button"
                role="button"
              >
                Cancel
              </button>
            </form>
          )}

          {step === 'CLIENT_PENDING' && (
            <div className="flex flex-col items-center gap-8 text-center animate-scaleUp">
               <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-[2.5rem] flex items-center justify-center">
                  <CheckCircle size={48} className="animate-pulse" />
               </div>
               <div className="space-y-2">
                  <h4 className="text-xl font-black uppercase tracking-tighter text-slate-900">Request Dispatched</h4>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight leading-relaxed">Your request for "{username}" is pending approval.</p>
               </div>
              <button onClick={() => setStep('IDENTIFY')} className="w-full py-5 bg-slate-900 text-white font-black rounded-3xl uppercase text-[11px] tracking-widest" aria-label="Back to login button" role="button">Back to Login</button>
            </div>
          )}
        </div>

        <div className="mt-12 text-center opacity-30 italic text-slate-400 text-[10px] font-black uppercase tracking-[0.5em]">
          Order Tracker v2.5
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
