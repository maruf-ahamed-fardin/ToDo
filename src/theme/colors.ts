export interface AppColors {
  isDark: boolean;
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  border: string;
  borderSubtle: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primarySoft: string;
  primaryBorder: string;
  accent: string;
  accentText: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  tabBarBg: string;
}

export const LIGHT_COLORS: AppColors = {
  isDark: false,
  background: '#F4F4F6',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceMuted: '#EAEAEF',
  border: '#E2E2E8',
  borderSubtle: '#EFEFF3',
  textPrimary: '#121215',
  textSecondary: '#5E5E66',
  textMuted: '#9898A2',
  primary: '#18181B',
  primarySoft: '#ECECF0',
  primaryBorder: '#D4D4DC',
  accent: '#0D9488',
  accentText: '#FFFFFF',
  danger: '#DC2626',
  dangerSoft: '#FEF2F2',
  success: '#059669',
  successSoft: '#ECFDF5',
  warning: '#D97706',
  warningSoft: '#FFFBEB',
  tabBarBg: '#FFFFFF',
};

export const DARK_COLORS: AppColors = {
  isDark: true,
  background: '#09090B',
  surface: '#141417',
  surfaceElevated: '#1C1C21',
  surfaceMuted: '#1A1A1F',
  border: '#27272E',
  borderSubtle: '#1E1E24',
  textPrimary: '#F4F4F6',
  textSecondary: '#9A9AA6',
  textMuted: '#5C5C66',
  primary: '#0D9488',
  primarySoft: 'rgba(20, 184, 166, 0.14)',
  primaryBorder: 'rgba(20, 184, 166, 0.32)',
  accent: '#14B8A6',
  accentText: '#09090B',
  danger: '#F87171',
  dangerSoft: 'rgba(248, 113, 113, 0.14)',
  success: '#34D399',
  successSoft: 'rgba(52, 211, 153, 0.14)',
  warning: '#FBBF24',
  warningSoft: 'rgba(251, 191, 36, 0.14)',
  tabBarBg: '#111114',
};
