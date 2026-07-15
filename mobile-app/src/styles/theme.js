export const COLORS = {
  bg: '#0B1220',
  panel: '#111B2E',
  border: '#1E2D45',
  green: '#00C076',
  red: '#FF4D4F',
  warning: '#F5A524',
  blue: '#4DA6FF',
  textPrimary: '#E6EDF7',
  textSecondary: '#8FA3BF',
  panelHover: '#162338',
};

export const FONTS = {
  mono: 'monospace',
  sans: 'System',
};

export const commonStyles = {
  panel: {
    backgroundColor: COLORS.panel,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
  },
  sectionTitle: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.mono,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  monoText: {
    fontFamily: FONTS.mono,
  },
};
