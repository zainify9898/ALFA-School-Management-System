export interface Student {
  id: string;
  name: string;
  studentId: string;
  class: string;
  section: string;
  rollNo: string;
  phone: string;
  parentName: string;
  address: string;
  status: 'Active' | 'Left';
  admissionDate: string;
  monthlyFee: number;
}

export interface FurnitureItem {
  id: string;
  name: string;
  category: string;
  total: number;
  good: number;
  repair: number;
  replacement: number;
  location: string;
  notes: string;
  lastUpdated: string;
}

export interface StationeryItem {
  id: string;
  name: string;
  category: string;
  type: string;
  quantity: number;
  minimumStock: number;
  notes: string;
  lastUpdated: string;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  month: string;
  year: string;
  monthlyFee: number;
  previousDue: number;
  paid: number;
  paymentDate: string;
  receiptNo: string;
  notes: string;
  paymentHistory: PaymentEntry[];
}

export interface PaymentEntry {
  amount: number;
  date: string;
  receiptNo: string;
  notes: string;
}

export interface AdminSettings {
  adminName: string;
  adminEmail: string;
  schoolName: string;
  schoolAddress: string;
  schoolPhone: string;
  schoolEmail: string;
  sessionYear: string;
  currentPassword: string;
}

export type Page =
  | 'login'
  | 'dashboard'
  | 'students'
  | 'furniture'
  | 'stationery'
  | 'fees'
  | 'manage'
  | 'settings';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning';
}
