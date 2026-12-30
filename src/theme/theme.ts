export const theme = {
  colors: {
    primary: '#356859',
    background: '#F6F7F2',
    card: '#FFFFFF',
    text: '#20332D',
    secondaryText: '#6B7772',
    border: '#E2E8E4',
    danger: '#C0392B',
    success: '#2E8B57',
  },
  fontSize: {
    small: 12,
    body: 16,
    subtitle: 18,
    title: 24,
    heading: 30,
  },
  borderRadius: {
    small: 8,
    medium: 14,
    large: 22,
    round: 999,
  },
  spacing: {
    xsmall: 4,
    small: 8,
    medium: 16,
    large: 24,
    xlarge: 32,
  },
} as const;

export type AppTheme = typeof theme;
