export type AppThemeId =
  | 'cobalt'
  | 'emerald'
  | 'sunset'
  | 'indigo'
  | 'berry'
  | 'teal';

export interface AppThemeConfig {
  id: AppThemeId;
  name: string;
  nameTa: string;
  swatchHex: string;
  secondaryHex: string;
  cssVars: {
    '--theme-primary': string;
    '--theme-primary-hover': string;
    '--theme-secondary': string;
    '--theme-soft-bg': string;
    '--theme-soft-border': string;
    '--theme-soft-text': string;
    '--theme-gradient-from': string;
    '--theme-gradient-to': string;
  };
}

export const APP_THEMES: AppThemeConfig[] = [
  {
    id: 'cobalt',
    name: 'Cobalt Campus',
    nameTa: 'நீல வளாகம்',
    swatchHex: '#1D4ED8',
    secondaryHex: '#0EA5E9',
    cssVars: {
      '--theme-primary': '#1D4ED8',
      '--theme-primary-hover': '#1E40AF',
      '--theme-secondary': '#0284C7',
      '--theme-soft-bg': '#EFF6FF',
      '--theme-soft-border': '#BFDBFE',
      '--theme-soft-text': '#1E40AF',
      '--theme-gradient-from': '#1D4ED8',
      '--theme-gradient-to': '#0284C7',
    },
  },
  {
    id: 'emerald',
    name: 'Emerald Grove',
    nameTa: 'மரகதப் பசுமை',
    swatchHex: '#047857',
    secondaryHex: '#10B981',
    cssVars: {
      '--theme-primary': '#047857',
      '--theme-primary-hover': '#065F46',
      '--theme-secondary': '#0D9488',
      '--theme-soft-bg': '#ECFDF5',
      '--theme-soft-border': '#A7F3D0',
      '--theme-soft-text': '#065F46',
      '--theme-gradient-from': '#047857',
      '--theme-gradient-to': '#0D9488',
    },
  },
  {
    id: 'sunset',
    name: 'Sunset Coral',
    nameTa: 'சூரிய ஆரஞ்சு',
    swatchHex: '#C2410C',
    secondaryHex: '#F59E0B',
    cssVars: {
      '--theme-primary': '#C2410C',
      '--theme-primary-hover': '#9A3412',
      '--theme-secondary': '#D97706',
      '--theme-soft-bg': '#FFF7ED',
      '--theme-soft-border': '#FED7AA',
      '--theme-soft-text': '#9A3412',
      '--theme-gradient-from': '#C2410C',
      '--theme-gradient-to': '#D97706',
    },
  },
  {
    id: 'indigo',
    name: 'Royal Indigo',
    nameTa: 'இளநீல ஒளி',
    swatchHex: '#4338CA',
    secondaryHex: '#7C3AED',
    cssVars: {
      '--theme-primary': '#4338CA',
      '--theme-primary-hover': '#3730A3',
      '--theme-secondary': '#6D28D9',
      '--theme-soft-bg': '#EEF2FF',
      '--theme-soft-border': '#C7D2FE',
      '--theme-soft-text': '#3730A3',
      '--theme-gradient-from': '#4338CA',
      '--theme-gradient-to': '#6D28D9',
    },
  },
  {
    id: 'berry',
    name: 'Berry Magenta',
    nameTa: 'செம்பருத்தி சிவப்பு',
    swatchHex: '#BE185D',
    secondaryHex: '#E11D48',
    cssVars: {
      '--theme-primary': '#BE185D',
      '--theme-primary-hover': '#9D174D',
      '--theme-secondary': '#E11D48',
      '--theme-soft-bg': '#FDF2F8',
      '--theme-soft-border': '#FBCFE8',
      '--theme-soft-text': '#9D174D',
      '--theme-gradient-from': '#BE185D',
      '--theme-gradient-to': '#E11D48',
    },
  },
  {
    id: 'teal',
    name: 'Teal Horizon',
    nameTa: 'கடல் நீலம்',
    swatchHex: '#0F766E',
    secondaryHex: '#0891B2',
    cssVars: {
      '--theme-primary': '#0F766E',
      '--theme-primary-hover': '#115E59',
      '--theme-secondary': '#0E7490',
      '--theme-soft-bg': '#F0FDFA',
      '--theme-soft-border': '#99F6E4',
      '--theme-soft-text': '#115E59',
      '--theme-gradient-from': '#0F766E',
      '--theme-gradient-to': '#0E7490',
    },
  },
];

export interface SubjectColorStyle {
  accentHex: string;
  softBgClass: string;
  textClass: string;
  borderClass: string;
  buttonBgClass: string;
}

export const SUBJECT_COLOR_STYLES: Record<string, SubjectColorStyle> = {
  Mathematics: {
    accentHex: '#1D4ED8',
    softBgClass: 'bg-blue-50',
    textClass: 'text-blue-800',
    borderClass: 'border-blue-200',
    buttonBgClass: 'bg-blue-700 hover:bg-blue-800',
  },
  Science: {
    accentHex: '#047857',
    softBgClass: 'bg-emerald-50',
    textClass: 'text-emerald-800',
    borderClass: 'border-emerald-200',
    buttonBgClass: 'bg-emerald-700 hover:bg-emerald-800',
  },
  'Computer Science': {
    accentHex: '#6D28D9',
    softBgClass: 'bg-violet-50',
    textClass: 'text-violet-800',
    borderClass: 'border-violet-200',
    buttonBgClass: 'bg-violet-700 hover:bg-violet-800',
  },
  English: {
    accentHex: '#0E7490',
    softBgClass: 'bg-cyan-50',
    textClass: 'text-cyan-800',
    borderClass: 'border-cyan-200',
    buttonBgClass: 'bg-cyan-700 hover:bg-cyan-800',
  },
  Tamil: {
    accentHex: '#C2410C',
    softBgClass: 'bg-orange-50',
    textClass: 'text-orange-800',
    borderClass: 'border-orange-200',
    buttonBgClass: 'bg-orange-700 hover:bg-orange-800',
  },
  'Hindi / Tamil': {
    accentHex: '#C2410C',
    softBgClass: 'bg-orange-50',
    textClass: 'text-orange-800',
    borderClass: 'border-orange-200',
    buttonBgClass: 'bg-orange-700 hover:bg-orange-800',
  },
  'Social Science': {
    accentHex: '#BE185D',
    softBgClass: 'bg-pink-50',
    textClass: 'text-pink-800',
    borderClass: 'border-pink-200',
    buttonBgClass: 'bg-pink-700 hover:bg-pink-800',
  },
};

export function getSubjectColorStyle(subject: string): SubjectColorStyle {
  return (
    SUBJECT_COLOR_STYLES[subject] || {
      accentHex: '#1D4ED8',
      softBgClass: 'bg-slate-100',
      textClass: 'text-slate-800',
      borderClass: 'border-slate-200',
      buttonBgClass: 'bg-slate-800 hover:bg-slate-900',
    }
  );
}
