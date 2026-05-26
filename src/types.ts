export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'user';
  createdAt: string;
}

export type AdStatus = 'pending_payment' | 'pending_approval' | 'active' | 'rejected' | 'completed';

export interface Ad {
  id: string;
  title: string;
  description: string;
  category: string;
  websiteUrl: string;
  companyName: string;
  userId: string;
  userName: string; // denormalized for admin viewing
  userPhone: string; // denormalized for admin viewing
  status: AdStatus;
  price: number;
  durationDays: number;
  packageName: string;
  createdAt: string;
  expiresAt?: string;
  paymentRef?: string;
  paymentCardMask?: string;
  paymentDate?: string;
  rejectionReason?: string;
}

export interface PricingPackage {
  id: string;
  name: string;
  price: number;
  description: string;
  durationDays: number;
  features: string[];
}

export interface EmailLog {
  id: string;
  to: string;
  subject: string;
  body: string;
  sentAt: string;
  type: 'signup_notification' | 'password_reset' | 'ad_status_change' | 'price_update' | 'payment_confirmation';
}

export interface PasswordResetRequest {
  id: string;
  email: string;
  token: string;
  status: 'pending' | 'resolved';
  requestedAt: string;
}
