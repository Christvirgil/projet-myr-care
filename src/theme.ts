export const colors = {
  background: '#FDF2F6',
  card: '#FFFFFF',
  primary: '#E91E63',
  primarySoft: '#F8BBD0',
  primarySoftest: '#FCE4EC',
  gold: '#C9A227',
  goldDeep: '#A97B1F',
  goldSoft: '#F3E5AB',
  goldLight: '#F7EBC8',
  brown: '#4E342E',
  brownSoft: '#8D6E63',
  danger: '#D32F2F',
  success: '#2E7D32',
  white: '#FFFFFF',
};

export const gradients = {
  hero: ['#F6B9C6', '#EC8CA3'] as const,
  tile: ['#F3DFAE', '#D9A83C'] as const,
  goldButton: ['#E3C25C', '#B98A2F'] as const,
  dangerButton: ['#E53935', '#B71C1C'] as const,
};

export const spacing = {
  xs: 4,
  s: 8,
  m: 16,
  l: 24,
  xl: 32,
};

export const radius = {
  s: 8,
  m: 16,
  l: 24,
  round: 999,
};

export const typography = {
  title: { fontSize: 24, fontWeight: '700' as const, color: colors.brown },
  heading: { fontSize: 18, fontWeight: '700' as const, color: colors.brown },
  body: { fontSize: 15, color: colors.brown },
  small: { fontSize: 13, color: colors.brownSoft },
};
