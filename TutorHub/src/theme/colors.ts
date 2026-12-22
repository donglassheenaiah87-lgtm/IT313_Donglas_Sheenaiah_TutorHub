export type ThemeMode = 'light' | 'dark';

export type ThemeColors = {
  primary: string;
  primaryPressed: string;
  primaryContrast: string;
  headerBg: string;
  headerText: string;
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  danger: string;
  dangerBg: string;
  dangerBorder: string;
  success: string;
  successBg: string;
  successText: string;
  warning: string;
  warningBg: string;
  warningBorder: string;
  warningText: string;
  info: string;
  infoBg: string;
  infoText: string;
  badgeBg: string;
  badgeText: string;
  inputBg: string;
  tabBarBg: string;
  tabBarBorder: string;
  tabInactive: string;
  overlay: string;
  switchTrackOff: string;
  switchTrackOn: string;
  shadowColor: string;
};

export const lightColors: ThemeColors = {
  primary: '#0F2A56',
  primaryPressed: '#091B38',
  primaryContrast: '#FFFFFF',
  headerBg: '#0F2A56',
  headerText: '#FFFFFF',
  background: '#F4F6FA',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceMuted: '#EBF0F7',
  border: '#D6DFEC',
  text: '#122038',
  textSecondary: '#475569',
  textMuted: '#64748B',
  danger: '#DC2626',
  dangerBg: '#FEF2F2',
  dangerBorder: '#FECACA',
  success: '#15803D',
  successBg: '#DCFCE7',
  successText: '#166534',
  warning: '#D97706',
  warningBg: '#FEF3C7',
  warningBorder: '#FCD34D',
  warningText: '#92400E',
  info: '#1D4ED8',
  infoBg: '#DBEAFE',
  infoText: '#1E40AF',
  badgeBg: '#DC2626',
  badgeText: '#FFFFFF',
  inputBg: '#FFFFFF',
  tabBarBg: '#FFFFFF',
  tabBarBorder: '#E2E8F0',
  tabInactive: '#64748B',
  overlay: 'rgba(15, 23, 42, 0.45)',
  switchTrackOff: '#CBD5E1',
  switchTrackOn: '#1E4B94',
  shadowColor: '#0F172A',
};

export const darkColors: ThemeColors = {
  primary: '#3B82F6',
  primaryPressed: '#2563EB',
  primaryContrast: '#FFFFFF',
  headerBg: '#0B162C',
  headerText: '#F8FAFC',
  background: '#0A1120',
  surface: '#111C33',
  surfaceElevated: '#172542',
  surfaceMuted: '#1E2F50',
  border: '#26385B',
  text: '#F1F5F9',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  danger: '#F87171',
  dangerBg: '#3B1519',
  dangerBorder: '#7F1D1D',
  success: '#4ADE80',
  successBg: '#123322',
  successText: '#86EFAC',
  warning: '#FBBF24',
  warningBg: '#3B2806',
  warningBorder: '#92400E',
  warningText: '#FDE68A',
  info: '#60A5FA',
  infoBg: '#172B4D',
  infoText: '#93C5FD',
  badgeBg: '#EF4444',
  badgeText: '#FFFFFF',
  inputBg: '#0E1729',
  tabBarBg: '#0B162C',
  tabBarBorder: '#1E2F50',
  tabInactive: '#94A3B8',
  overlay: 'rgba(0, 0, 0, 0.65)',
  switchTrackOff: '#334155',
  switchTrackOn: '#3B82F6',
  shadowColor: '#000000',
};
