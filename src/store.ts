import type { Student, FurnitureItem, StationeryItem, FeeRecord, AdminSettings } from './types';

const KEY_STUDENTS = 'alfa_students';
const KEY_FURNITURE = 'alfa_furniture';
const KEY_STATIONERY = 'alfa_stationery';
const KEY_FEES = 'alfa_fees';
const KEY_SETTINGS = 'alfa_settings';
const KEY_RECEIPT_COUNTER = 'alfa_receipt_counter';

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {}
  return fallback;
}

function save<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// Seed data
const seedStudents: Student[] = [
  { id: 's1', studentId: 'ALFA-2024-001', name: 'Ahmed Ali Khan', class: '9', section: 'A', rollNo: '01', phone: '03001234567', parentName: 'Ali Khan', address: '123 Main Street, Lahore', status: 'Active', admissionDate: '2024-01-15', monthlyFee: 3000 },
  { id: 's2', studentId: 'ALFA-2024-002', name: 'Sara Fatima', class: '9', section: 'A', rollNo: '02', phone: '03009876543', parentName: 'Muhammad Fatima', address: '45 Garden Town, Lahore', status: 'Active', admissionDate: '2024-01-15', monthlyFee: 3000 },
  { id: 's3', studentId: 'ALFA-2024-003', name: 'Usman Tariq', class: '10', section: 'B', rollNo: '03', phone: '03011112222', parentName: 'Tariq Mehmood', address: '78 Model Town, Lahore', status: 'Active', admissionDate: '2024-02-01', monthlyFee: 3500 },
  { id: 's4', studentId: 'ALFA-2024-004', name: 'Ayesha Malik', class: '8', section: 'A', rollNo: '04', phone: '03033334444', parentName: 'Malik Rashid', address: '22 Gulberg, Lahore', status: 'Active', admissionDate: '2024-02-10', monthlyFee: 2500 },
  { id: 's5', studentId: 'ALFA-2024-005', name: 'Bilal Hassan', class: '10', section: 'A', rollNo: '05', phone: '03055556666', parentName: 'Hassan Ahmed', address: '56 DHA Phase 5, Lahore', status: 'Left', admissionDate: '2023-04-01', monthlyFee: 3500 },
];

const seedFurniture: FurnitureItem[] = [
  { id: 'f1', name: 'Student Chairs', category: 'Seating', total: 120, good: 100, repair: 15, replacement: 5, location: 'Classrooms', notes: '5 chairs need urgent replacement', lastUpdated: '2024-12-01' },
  { id: 'f2', name: 'Student Desks', category: 'Desks', total: 60, good: 52, repair: 6, replacement: 2, location: 'Classrooms', notes: '', lastUpdated: '2024-12-01' },
  { id: 'f3', name: 'Teacher Tables', category: 'Tables', total: 12, good: 11, repair: 1, replacement: 0, location: 'Classrooms', notes: '', lastUpdated: '2024-11-15' },
  { id: 'f4', name: 'Cupboards', category: 'Storage', total: 8, good: 7, repair: 1, replacement: 0, location: 'Staff Room & Store', notes: '', lastUpdated: '2024-11-20' },
  { id: 'f5', name: 'Benches', category: 'Seating', total: 40, good: 35, repair: 4, replacement: 1, location: 'Assembly Hall', notes: 'Outdoor benches', lastUpdated: '2024-12-05' },
];

const seedStationery: StationeryItem[] = [
  { id: 'st1', name: 'Notebooks (A4)', category: 'Books', type: 'Ruled', quantity: 200, minimumStock: 50, notes: '', lastUpdated: '2024-12-01' },
  { id: 'st2', name: 'Blue Pens', category: 'Pens', type: 'Ballpoint', quantity: 8, minimumStock: 50, notes: 'Running low', lastUpdated: '2024-12-05' },
  { id: 'st3', name: 'HB Pencils', category: 'Pencils', type: 'HB', quantity: 150, minimumStock: 40, notes: '', lastUpdated: '2024-11-30' },
  { id: 'st4', name: 'A4 Paper Reams', category: 'Paper', type: 'White 80gsm', quantity: 15, minimumStock: 20, notes: 'Reorder needed', lastUpdated: '2024-12-05' },
  { id: 'st5', name: 'Register Files', category: 'Files', type: 'Hard Cover', quantity: 30, minimumStock: 10, notes: '', lastUpdated: '2024-11-25' },
  { id: 'st6', name: 'Markers (Black)', category: 'Markers', type: 'Whiteboard', quantity: 5, minimumStock: 15, notes: '', lastUpdated: '2024-12-05' },
];

const seedFees: FeeRecord[] = [
  { id: 'fee1', studentId: 's1', month: 'November', year: '2024', monthlyFee: 3000, previousDue: 0, paid: 3000, paymentDate: '2024-11-05', receiptNo: 'RCP-2024-001', notes: '', paymentHistory: [{ amount: 3000, date: '2024-11-05', receiptNo: 'RCP-2024-001', notes: 'Full payment' }] },
  { id: 'fee2', studentId: 's2', month: 'November', year: '2024', monthlyFee: 3000, previousDue: 1500, paid: 3000, paymentDate: '2024-11-10', receiptNo: 'RCP-2024-002', notes: '', paymentHistory: [{ amount: 3000, date: '2024-11-10', receiptNo: 'RCP-2024-002', notes: 'Partial payment' }] },
  { id: 'fee3', studentId: 's3', month: 'November', year: '2024', monthlyFee: 3500, previousDue: 0, paid: 0, paymentDate: '', receiptNo: '', notes: '', paymentHistory: [] },
  { id: 'fee4', studentId: 's4', month: 'November', year: '2024', monthlyFee: 2500, previousDue: 2500, paid: 1500, paymentDate: '2024-11-20', receiptNo: 'RCP-2024-003', notes: '', paymentHistory: [{ amount: 1500, date: '2024-11-20', receiptNo: 'RCP-2024-003', notes: 'Partial' }] },
];

const defaultSettings: AdminSettings = {
  adminName: 'Admin User',
  adminEmail: 'admin@alfaschools.edu.pk',
  schoolName: 'ALFA SCHOOL',
  schoolAddress: '123 Education Road, Lahore, Pakistan',
  schoolPhone: '042-12345678',
  schoolEmail: 'info@alfaschools.edu.pk',
  sessionYear: '2024-2025',
  currentPassword: 'admin123',
};

export const store = {
  getStudents: (): Student[] => load(KEY_STUDENTS, seedStudents),
  saveStudents: (data: Student[]) => save(KEY_STUDENTS, data),

  getFurniture: (): FurnitureItem[] => load(KEY_FURNITURE, seedFurniture),
  saveFurniture: (data: FurnitureItem[]) => save(KEY_FURNITURE, data),

  getStationery: (): StationeryItem[] => load(KEY_STATIONERY, seedStationery),
  saveStationery: (data: StationeryItem[]) => save(KEY_STATIONERY, data),

  getFees: (): FeeRecord[] => load(KEY_FEES, seedFees),
  saveFees: (data: FeeRecord[]) => save(KEY_FEES, data),

  getSettings: (): AdminSettings => load(KEY_SETTINGS, defaultSettings),
  saveSettings: (data: AdminSettings) => save(KEY_SETTINGS, data),

  nextReceiptNo: (): string => {
    const counter = load<number>(KEY_RECEIPT_COUNTER, 3);
    const next = counter + 1;
    save(KEY_RECEIPT_COUNTER, next);
    return `RCP-2024-${String(next).padStart(3, '0')}`;
  },
};
