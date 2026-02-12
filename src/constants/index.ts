export const Colors = {
  primary: '#2E7D32',       // GreenFlow green
  primaryLight: '#4CAF50',
  primaryDark: '#1B5E20',
  secondary: '#81C784',
  accent: '#A5D6A7',
  background: '#F5F9F5',
  surface: '#FFFFFF',
  text: '#1A1A1A',
  textSecondary: '#666666',
  textLight: '#999999',
  border: '#E0E0E0',
  error: '#D32F2F',
  warning: '#F57C00',
  success: '#388E3C',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(0,0,0,0.5)',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const FontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  title: 32,
};

export const BorderRadius = {
  sm: 6,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const VehicleTypes = {
  motorcycle: { label: 'Xe may', maxSeats: 1 },
  car: { label: 'O to', maxSeats: 4 },
} as const;

export const ChatPreferences = [
  { value: 'quiet', label: 'Thich yen tinh' },
  { value: 'chatty', label: 'Thich tro chuyen' },
  { value: 'no_preference', label: 'Khong co yeu cau' },
] as const;

export const GenderOptions = [
  { value: 'male', label: 'Nam' },
  { value: 'female', label: 'Nu' },
  { value: 'other', label: 'Khac' },
] as const;

export const DaysOfWeek = [
  { value: 1, label: 'T2', full: 'Thu Hai' },
  { value: 2, label: 'T3', full: 'Thu Ba' },
  { value: 3, label: 'T4', full: 'Thu Tu' },
  { value: 4, label: 'T5', full: 'Thu Nam' },
  { value: 5, label: 'T6', full: 'Thu Sau' },
  { value: 6, label: 'T7', full: 'Thu Bay' },
  { value: 7, label: 'CN', full: 'Chu Nhat' },
] as const;
