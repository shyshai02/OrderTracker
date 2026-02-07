
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  AppState, Client, RobloxTransaction, MLTransaction,
  ClientStatus, TransactionStatus, RobloxSpeed, SystemSettings, ActivityLog, MLType, AdminDevice
} from './types';
import { withRetry } from './utils/retry';

const SUPABASE_URL = 'https://jhlxvuozuglypqfmqgmq.supabase.co'; 
const SUPABASE_ANON_KEY = 'sb_publishable_tPFiwbyN6OIBJiiO62Tx0Q_1ZYWN_Og'; 

let supabase: any;
try {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} catch (e) {
  console.error("Critical: Supabase failed to initialize", e);
}

interface AppContextType {
  state: AppState;
  addClientRequest: (facebookName: string) => void;
  approveClient: (clientId: string) => void;
  declineClient: (clientId: string) => void;
  blockClient: (clientId: string) => void;
  unblockClient: (clientId: string) => void;
  removeClient: (clientId: string) => void;
  addRobloxTx: (tx: Omit<RobloxTransaction, 'id' | 'createdAt' | 'status'>) => void;
  updateRobloxTx: (id: string, updates: Partial<RobloxTransaction>) => void;
  deleteRobloxTx: (id: string) => void;
  addMLTx: (tx: Omit<MLTransaction, 'id' | 'createdAt' | 'status'>) => void;
  updateMLTx: (id: string, updates: Partial<MLTransaction>) => void;
  deleteMLTx: (id: string) => void;
  updateSettings: (updates: Partial<SystemSettings>) => void;
  logActivity: (action: string) => void;
  loginAdmin: (username: string) => boolean;
  loginClient: (fbName: string) => { success: boolean; message: string };
  logout: () => void;
  sendOTP: (email: string) => Promise<{ success: boolean; error?: string }>;
  verifyOTP: (email: string, token: string) => Promise<{ success: boolean; error?: string }>;
  isDeviceKnown: (deviceId: string) => boolean;
  addAdminDevice: (device: Omit<AdminDevice, 'id'>) => void;
  removeAdminDevice: (deviceId: string) => void;
  isAdminDarkMode: boolean;
  toggleAdminDarkMode: () => void;
  isClientDarkMode: boolean;
  toggleClientDarkMode: () => void;
  isDataLoaded: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const generateId = () => Math.random().toString(36).substring(2, 11);

const DEFAULT_SETTINGS: SystemSettings = {
  systemName: 'SHY SHAI BNS',
  themeColor: '#EC4899',
  backgroundUrl: '',
  backgroundType: 'image',
  adminProfilePic: '',
  adminUsername: 'admin',
  adminPasswordHash: 'admin123',
  robloxPriceListUrls: [],
  mlPriceListUrls: [],
  otherPriceListUrls: [],
  linkedGmail: '',
  isGmailVerified: false,
  version: 1
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAdminDarkMode, setIsAdminDarkMode] = useState(() => localStorage.getItem('adminTheme') !== 'light');
  const [isClientDarkMode, setIsClientDarkMode] = useState(() => localStorage.getItem('clientTheme') === 'dark');
  const [localDevOtp, setLocalDevOtp] = useState<string | null>(null);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  
  const [state, setState] = useState<AppState>(() => {
    const savedUser = localStorage.getItem('auth_session');
    return {
      clients: [],
      robloxTransactions: [],
      mlTransactions: [],
      activityLogs: [],
      adminDevices: [],
      settings: DEFAULT_SETTINGS,
      currentUser: savedUser ? JSON.parse(savedUser) : null,
      error: null,
    };
  });

  const fetchData = useCallback(async (targetTable?: string) => {
    if (!supabase) {
      setState(prev => ({ ...prev, error: 'Database connection failed' }));
      setIsDataLoaded(true);
      return;
    }
    try {
      if (targetTable) {
        const { data, error } = await supabase.from(targetTable).select('*');
        if (error) throw error;
        setState(prev => {
          const next = { ...prev, error: null };
          if (targetTable === 'clients') next.clients = data || [];
          else if (targetTable === 'roblox_transactions') next.robloxTransactions = data || [];
          else if (targetTable === 'ml_transactions') next.mlTransactions = data || [];
          else if (targetTable === 'settings') next.settings = data[0] || prev.settings;
          else if (targetTable === 'activity_logs') next.activityLogs = data || [];
          return next;
        });
      } else {
        const results = await Promise.all([
          supabase.from('clients').select('*'),
          supabase.from('roblox_transactions').select('*'),
          supabase.from('ml_transactions').select('*'),
          supabase.from('activity_logs').select('*').order('timestamp', { ascending: false }).limit(50),
          supabase.from('settings').select('*').eq('id', 1).maybeSingle(),
          supabase.from('admin_devices').select('*')
        ]);
        setState(prev => ({
          ...prev,
          clients: results[0].data || [],
          robloxTransactions: results[1].data || [],
          mlTransactions: results[2].data || [],
          activityLogs: results[3].data || [],
          settings: results[4].data || prev.settings,
          adminDevices: results[5].data || [],
          error: null
        }));
        setIsDataLoaded(true);
      }
    } catch (e) {
      console.error("Data synchronization failed", e);
      setState(prev => ({ ...prev, error: 'Failed to load data. Please refresh.' }));
      setIsDataLoaded(true);
    }
  }, []);

  useEffect(() => {
    fetchData();
    if (!supabase) return;
    const channel = supabase.channel('fast-sync-channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'clients' }, () => fetchData('clients'))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'roblox_transactions' }, () => fetchData('roblox_transactions'))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ml_transactions' }, () => fetchData('ml_transactions'))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, () => fetchData('settings'))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'activity_logs' }, () => fetchData('activity_logs'))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'admin_devices' }, () => fetchData('admin_devices'))
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [fetchData]);

  const sendOTP = async (email: string) => {
    if (!supabase) return { success: false, error: 'Database connection failure' };
    try {
      await withRetry(async () => {
        const { error } = await supabase.auth.signInWithOtp({ email });
        if (error) throw error;
      }, { maxAttempts: 2, delay: 500 });
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  };

  const verifyOTP = async (email: string, token: string) => {
    if (localDevOtp && token === localDevOtp) {
      setLocalDevOtp(null);
      return { success: true };
    }
    if (!supabase) return { success: false, error: 'Database offline' };
    let response = await supabase.auth.verifyOtp({ email, token, type: 'email' });
    if (response.error) response = await supabase.auth.verifyOtp({ email, token, type: 'signup' });
    if (response.error) return { success: false, error: "Verification failed." };
    return { success: true };
  };

  const logActivity = async (action: string) => {
    if (!supabase) return;
    const newLog: ActivityLog = { id: generateId(), action, timestamp: Date.now() };
    await supabase.from('activity_logs').insert(newLog);
  };

  const approveClient = async (clientId: string) => {
    if (!supabase) return;
    const client = state.clients.find(c => c.id === clientId);
    await supabase.from('clients').update({ status: ClientStatus.APPROVED }).eq('id', clientId);
    logActivity(`Approved: ${client?.facebookName}`);
  };

  const declineClient = async (clientId: string) => {
    if (!supabase) return;
    const client = state.clients.find(c => c.id === clientId);
    await supabase.from('clients').update({ status: ClientStatus.REJECTED }).eq('id', clientId);
    logActivity(`Declined: ${client?.facebookName}`);
  };

  const blockClient = async (clientId: string) => {
    if (!supabase) return;
    const client = state.clients.find(c => c.id === clientId);
    await supabase.from('clients').update({ status: ClientStatus.BLOCKED }).eq('id', clientId);
    logActivity(`Blocked: ${client?.facebookName}`);
  };

  const unblockClient = async (clientId: string) => {
    if (!supabase) return;
    const client = state.clients.find(c => c.id === clientId);
    await supabase.from('clients').update({ status: ClientStatus.APPROVED }).eq('id', clientId);
    logActivity(`Unblocked: ${client?.facebookName}`);
  };

  const removeClient = async (clientId: string) => {
    if (!supabase) return;
    const client = state.clients.find(c => c.id === clientId);
    await supabase.from('clients').delete().eq('id', clientId);
    logActivity(`Removed: ${client?.facebookName}`);
  };

  const updateRobloxTx = async (id: string, updates: Partial<RobloxTransaction>) => {
    // Store original state for rollback
    const originalTx = state.robloxTransactions.find(t => t.id === id);
    if (!originalTx) return;

    // Optimistic local update for instant feedback
    setState(prev => ({
      ...prev,
      robloxTransactions: prev.robloxTransactions.map(t => t.id === id ? { ...t, ...updates, version: (t.version || 1) + 1 } : t)
    }));

    if (!supabase) {
      setState(prev => ({ ...prev, error: 'Database offline' }));
      return;
    }

    try {
      // Check version for concurrency control with retry
      const { data: currentTx, error: fetchError } = await withRetry(async () => {
        const result = await supabase
          .from('roblox_transactions')
          .select('version')
          .eq('id', id)
          .single();
        if (result.error) throw result.error;
        return result;
      });

      if (currentTx.version !== originalTx.version) {
        // Conflict detected - revert and show error
        setState(prev => ({
          ...prev,
          robloxTransactions: prev.robloxTransactions.map(t => t.id === id ? originalTx : t),
          error: 'Transaction was modified by another user. Please refresh and try again.'
        }));
        return;
      }

      await withRetry(async () => {
        const { error } = await supabase
          .from('roblox_transactions')
          .update({ ...updates, version: (originalTx.version || 1) + 1 })
          .eq('id', id)
          .eq('version', originalTx.version);
        if (error) throw error;
      });

      if (updates.status) logActivity(`Roblox [${id}] status updated to ${updates.status}.`);
    } catch (e) {
      console.error("Roblox update failed:", e);
      // Rollback on error
      setState(prev => ({
        ...prev,
        robloxTransactions: prev.robloxTransactions.map(t => t.id === id ? originalTx : t),
        error: 'Update failed. Changes reverted.'
      }));
    }
  };

  const deleteRobloxTx = async (id: string) => {
    setState(prev => ({
      ...prev,
      robloxTransactions: prev.robloxTransactions.filter(t => t.id !== id)
    }));
    if (!supabase) return;
    await supabase.from('roblox_transactions').delete().eq('id', id);
    logActivity(`Deleted Roblox Transaction ${id}`);
  };

  const updateMLTx = async (id: string, updates: Partial<MLTransaction>) => {
    // Optimistic local update for instant feedback
    setState(prev => ({
      ...prev,
      mlTransactions: prev.mlTransactions.map(t => t.id === id ? { ...t, ...updates } : t)
    }));
    if (!supabase) return;
    const { error } = await supabase.from('ml_transactions').update(updates).eq('id', id);
    if (error) console.error("ML update failed:", error);
    if (updates.status) logActivity(`MLBB [${id}] status updated to ${updates.status}.`);
  };

  const deleteMLTx = async (id: string) => {
    setState(prev => ({
      ...prev,
      mlTransactions: prev.mlTransactions.filter(t => t.id !== id)
    }));
    if (!supabase) return;
    await supabase.from('ml_transactions').delete().eq('id', id);
    logActivity(`Deleted MLBB Transaction ${id}`);
  };

  const updateSettings = async (updates: Partial<SystemSettings>) => {
    if (!supabase) {
      setState(prev => ({ ...prev, error: 'Database offline' }));
      return;
    }

    // Store original settings for rollback
    const originalSettings = state.settings;

    // Optimistic local update
    setState(prev => ({
      ...prev,
      settings: { ...prev.settings, ...updates, version: (prev.settings.version || 1) + 1 }
    }));

    try {
      // Check version for concurrency control
      const { data: currentSettings, error: fetchError } = await supabase
        .from('settings')
        .select('version')
        .eq('id', 1)
        .single();

      if (fetchError) throw fetchError;

      if (currentSettings.version !== originalSettings.version) {
        // Conflict detected - revert and show error
        setState(prev => ({
          ...prev,
          settings: originalSettings,
          error: 'Settings were modified by another user. Please refresh and try again.'
        }));
        return;
      }

      await supabase
        .from('settings')
        .update({ ...updates, version: (originalSettings.version || 1) + 1 })
        .eq('id', 1)
        .eq('version', originalSettings.version);

      logActivity(`System Settings Updated`);
    } catch (e) {
      console.error("Settings update failed:", e);
      // Rollback on error
      setState(prev => ({
        ...prev,
        settings: originalSettings,
        error: 'Settings update failed.'
      }));
    }
  };

  const toggleAdminDarkMode = () => {
    setIsAdminDarkMode(prev => {
      const next = !prev;
      localStorage.setItem('adminTheme', next ? 'dark' : 'light');
      return next;
    });
  };

  const toggleClientDarkMode = () => {
    setIsClientDarkMode(prev => {
      const next = !prev;
      localStorage.setItem('clientTheme', next ? 'dark' : 'light');
      return next;
    });
  };

  const loginAdmin = (username: string) => {
    if (username === state.settings.adminUsername) {
      const userSession = { role: 'ADMIN' as const };
      setState(prev => ({ ...prev, currentUser: userSession }));
      localStorage.setItem('auth_session', JSON.stringify(userSession));
      return true;
    }
    return false;
  };

  const isDeviceKnown = (deviceId: string) => {
    return state.adminDevices.some(device => device.deviceId === deviceId);
  };

  const addAdminDevice = async (device: Omit<AdminDevice, 'id'>) => {
    if (!supabase) return;
    const newDevice: AdminDevice = { ...device, id: generateId() };
    const existingIndex = state.adminDevices.findIndex(d => d.deviceId === device.deviceId);
    const isExisting = existingIndex !== -1;
    // Optimistic local update
    setState(prev => {
      if (isExisting) {
        // Update lastLogin for existing device
        const updated = [...prev.adminDevices];
        updated[existingIndex] = { ...updated[existingIndex], lastLogin: device.lastLogin };
        return { ...prev, adminDevices: updated };
      } else {
        // Add new device
        return { ...prev, adminDevices: [...prev.adminDevices, newDevice] };
      }
    });
    const { error } = await supabase.from('admin_devices').upsert(newDevice, { onConflict: 'deviceId' });
    if (error) {
      console.error("Device add failed:", error);
      // Revert on error
      setState(prev => {
        if (isExisting) {
          // Revert lastLogin
          const reverted = [...prev.adminDevices];
          reverted[existingIndex] = { ...reverted[existingIndex], lastLogin: state.adminDevices[existingIndex].lastLogin };
          return { ...prev, adminDevices: reverted };
        } else {
          // Remove added device
          return { ...prev, adminDevices: prev.adminDevices.filter(d => d.id !== newDevice.id) };
        }
      });
    }
  };

  const removeAdminDevice = async (deviceId: string) => {
    // Find the device to remove for potential revert
    const deviceToRemove = state.adminDevices.find(d => d.deviceId === deviceId);
    if (!deviceToRemove) return;

    // Optimistic local update
    setState(prev => ({
      ...prev,
      adminDevices: prev.adminDevices.filter(d => d.deviceId !== deviceId)
    }));
    if (!supabase) return;
    const { error } = await supabase.from('admin_devices').delete().eq('deviceId', deviceId);
    if (error) {
      console.error("Device removal failed:", error);
      // Revert on error
      setState(prev => ({
        ...prev,
        adminDevices: [...prev.adminDevices, deviceToRemove]
      }));
    }
  };

  const loginClient = (fbName: string) => {
    const client = state.clients.find(c => c.facebookName.toLowerCase() === fbName.trim().toLowerCase());
    if (!client) return { success: false, message: "Request access first." };
    if (client.status === ClientStatus.BLOCKED) return { success: false, message: "Account blocked." };
    if (client.status === ClientStatus.PENDING) return { success: false, message: "Approval pending." };
    if (client.status === ClientStatus.REJECTED) return { success: false, message: "Access denied." };
    const userSession = { role: 'CLIENT' as const, data: client };
    setState(prev => ({ ...prev, currentUser: userSession }));
    localStorage.setItem('auth_session', JSON.stringify(userSession));
    return { success: true, message: "Welcome!" };
  };

  const logout = () => {
    setState(prev => ({ ...prev, currentUser: null }));
    localStorage.removeItem('auth_session');
  };

  const addClientRequest = async (facebookName: string) => {
    if (!supabase) return;
    const newClient: Client = { id: generateId(), facebookName, status: ClientStatus.PENDING, requestedAt: Date.now() };
    await supabase.from('clients').insert(newClient);
  };

  const addRobloxTx = async (tx: Omit<RobloxTransaction, 'id' | 'createdAt' | 'status'>) => {
    if (!supabase) return;
    const newTx: RobloxTransaction = { ...tx, id: generateId(), createdAt: Date.now(), status: TransactionStatus.NOTED, version: 1 };
    await supabase.from('roblox_transactions').insert(newTx);
  };

  const addMLTx = async (tx: Omit<MLTransaction, 'id' | 'createdAt' | 'status' | 'version'>) => {
    if (!supabase) return;
    const newTx: MLTransaction = { ...tx, id: generateId(), createdAt: Date.now(), status: TransactionStatus.NOTED, version: 1 };
    await supabase.from('ml_transactions').insert(newTx);
  };

  return (
    <AppContext.Provider value={{
      state, addClientRequest, approveClient, declineClient,
      blockClient, unblockClient, removeClient, addRobloxTx, updateRobloxTx, deleteRobloxTx, addMLTx, updateMLTx, deleteMLTx,
      updateSettings, logActivity, loginAdmin, loginClient, logout, sendOTP, verifyOTP,
      isDeviceKnown, addAdminDevice, removeAdminDevice,
      isAdminDarkMode, toggleAdminDarkMode, isClientDarkMode, toggleClientDarkMode, isDataLoaded
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
