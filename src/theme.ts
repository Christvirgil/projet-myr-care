export const colors = {
  background: '#FDF2F6',
  card: '#FFFFFF',
  primary: '#E91E63',
  primarySoft: '#F8BBD0',
  primarySoftest: '#FCE4EC',
  gold: '#C9A227',
  goldSoft: '#F3E5AB',
  brown: '#4E342E',
  brownSoft: '#8D6E63',
  danger: '#D32F2F',
  success: '#2E7D32',
  white: '#FFFFFF',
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
