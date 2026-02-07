
export enum ClientStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  BLOCKED = 'BLOCKED',
  REJECTED = 'REJECTED'
}

export enum TransactionStatus {
  NOTED = 'NOTED',
  PROCESSING = 'PROCESSING',
  UNPENDING = 'UNPENDING',
  DONE = 'DONE',
  CANCELLED = 'CANCELLED',
  DELAY = 'DELAY',
  ARCHIVED = 'ARCHIVED'
}

export enum RobloxSpeed {
  FAST = 'FAST', // 3 days
  SLOW = 'SLOW', // 7 days
  MINS = 'MINS'  // 24 hours
}

export enum MLType {
  SKIN = 'SKIN',
  STARLIGHT = 'STARLIGHT',
  EMOTES = 'EMOTES',
  OTHER = 'OTHER'
}

export enum MLPaymentStatus {
  PAID = 'PAID',
  HALF_PAID = 'HALF_PAID',
  NOT_PAID = 'NOT_PAID'
}

export interface Client {
  id: string;
  facebookName: string;
  status: ClientStatus;
  requestedAt: number;
}

export interface RobloxTransaction {
  id: string;
  date: number;
  clientName: string; // 'Admin' or existing Client ID
  robloxUsername: string;
  amount: number;
  paymentMethod: 'CT' | 'NCT';
  speed: RobloxSpeed;
  price: number;
  status: TransactionStatus;
  createdAt: number;
  processingStartedAt?: number;
  version: number; // For concurrency control
}

export interface MLTransaction {
  id: string;
  orderDate: number;
  clientFacebook: string;
  mlId: string;
  ign: string;
  serverId: string;
  type: MLType;
  paymentStatus: MLPaymentStatus;
  price: number;
  status: TransactionStatus;
  createdAt: number;
  processingStartedAt?: number;
  version: number; // For concurrency control
}

export interface AdminDevice {
  id: string;
  deviceId: string;
  lastLogin: number;
  userAgent: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  timestamp: number;
}

export interface SystemSettings {
  systemName: string;
  themeColor: string;
  backgroundUrl: string;
  backgroundType: 'image';
  adminProfilePic: string;
  adminUsername: string;
  adminPasswordHash: string;
  robloxPriceListUrls: string[];
  mlPriceListUrls: string[];
  otherPriceListUrls: string[];
  linkedGmail?: string;
  isGmailVerified?: boolean;
  version: number; // For concurrency control
}

export interface AppState {
  clients: Client[];
  robloxTransactions: RobloxTransaction[];
  mlTransactions: MLTransaction[];
  activityLogs: ActivityLog[];
  adminDevices: AdminDevice[];
  settings: SystemSettings;
  currentUser: {
    role: 'ADMIN' | 'CLIENT';
    data?: any;
  } | null;
  error: string | null;
}
