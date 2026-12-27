export type Language = 'en' | 'ta';
export type UserRole = 'client' | 'admin';
export type PaymentFrequency = 'daily' | 'weekly' | 'monthly';
export type VoiceLangCode = 'ta-IN' | 'ml-IN' | 'te-IN' | 'kn-IN' | 'en-IN';
export type WorkspaceView = 'my-circles' | 'explore' | 'admin-console';
export type CircleTab = 'overview' | 'schedule' | 'feed' | 'members';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  paymentFrequency: PaymentFrequency;
  joinedDate: string;
  kycVerified?: boolean;
}

export interface ChitScheduleRow {
  month: number;
  labelEn: string;
  labelTa: string;
  installment: number;
  payout: number | null; // null for M1 Company chit
  isCompany?: boolean;
  winner?: string;
  dueDate: string;
}

export interface ChitMember {
  id: string;
  name: string;
  phone: string;
  joinedAt: string;
  frequency: PaymentFrequency;
  status: 'paid' | 'pending' | 'partial';
  paidAmount: number;
  lastPaidDate?: string;
  isAdmin?: boolean;
  isPrimaryAdmin?: boolean;
}

export interface FeedReply {
  id: string;
  senderName: string;
  senderRole: 'client' | 'admin';
  text: string;
  timestamp: string;
}

export interface MessageReplyRef {
  id: string;
  senderName: string;
  text: string;
}

export interface ChatMessage {
  id: string;
  senderName: string;
  senderRole: 'client' | 'admin' | 'system';
  type: 'text' | 'payment' | 'winner' | 'system' | 'bid-request' | 'schedule-share';
  text: string;
  amount?: number;
  frequency?: PaymentFrequency;
  timestamp: string;
  month?: number;
  replyTo?: MessageReplyRef;
  replies?: FeedReply[];
  reactions?: Record<string, number>;
  pinned?: boolean;
  deletedForEveryone?: boolean;
  hiddenForMe?: boolean;
  receiptRef?: string;
  receiptImage?: string;
  winnerName?: string;
  payoutAmount?: number;
  read?: boolean;
}

export interface GroupPermissions {
  sendMessages: 'all' | 'admins';
  editSettings: 'admins' | 'all';
  approveNewMembers: boolean;
}

export interface ChitGroup {
  id: string;
  code: string;
  icon: string;
  avatarBg: string;
  nameEn: string;
  nameTa: string;
  descriptionEn: string;
  descriptionTa: string;
  slabAmount: number;
  durationMonths: number;
  currentMonth: number;
  maxMembers: number;
  defaultFrequency: PaymentFrequency;
  joinedByClient: boolean;
  startDate: string;
  inviteCode: string;
  unreadCount: number;
  muted?: boolean;
  permissions: GroupPermissions;
  schedule: ChitScheduleRow[];
  members: ChitMember[];
  messages: ChatMessage[];
}

export interface CustomGroupRequest {
  id: string;
  groupName: string;
  icon: string;
  requestedBy: string;
  phone: string;
  targetAmount: number;
  durationMonths: number;
  frequency: PaymentFrequency;
  notes: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface Announcement {
  id: string;
  titleEn: string;
  titleTa: string;
  bodyEn: string;
  bodyTa: string;
  groupRef?: string;
  pinned: boolean;
  createdAt: string;
  author: string;
}
