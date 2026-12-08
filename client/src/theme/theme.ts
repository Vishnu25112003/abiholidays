import { createTheme } from '@mui/material/styles';

// Brand colours from the ABI Holidays logo, laid out in the editorial travel format
// the client chose: deep navy fields, a warm gold accent and cream section grounds.
export const brand = {
  navy: '#1E3A5F',
  navyDark: '#132840',
  navyDeep: '#0E1F33',
  teal: '#1F7A8C',
  tealLight: '#2A9BB0',
  gold: '#C9A55C',
  goldDark: '#A9843B', // gold text on light grounds (passes contrast at small sizes)
  goldLight: '#E0C68A',
  offWhite: '#F5F3EE',
  cream: '#F1EADF',
  creamLight: '#F7F3EC',
  ink: '#1B2430',
  muted: '#5E6773',
} as const;

export const fonts = {
  display: '"Outfit Variable", "Outfit", "Segoe UI", sans-serif',
  body: '"Raleway", "Segoe UI", sans-serif',
} as const;

/** Small uppercase label used above section headings and on cards. */
export const labelSx = {
  fontFamily: fonts.display,
  fontSize: 12,
  fontWeight: 600,
  letterSpacing: '0.16em',
  textTransform: 'uppercase',
} as const;

const easeOut = 'cubic-bezier(0.16, 1, 0.3, 1)';
export const motion = { easeOut } as const;

export const theme = createTheme({
  palette: {
    primary: { main: brand.navy, dark: brand.navyDark, contrastText: '#FFFFFF' },
    secondary: { main: brand.teal, light: brand.tealLight, contrastText: '#FFFFFF' },
    warning: { main: brand.gold, light: brand.goldLight, contrastText: brand.navyDeep },
    background: { default: brand.creamLight, paper: '#FFFFFF' },
    text: { primary: brand.ink, secondary: brand.muted },
  },
  shape: { borderRadius: 2 },
  typography: {
    fontFamily: fonts.body,
    h1: {
      fontFamily: fonts.display,
      fontWeight: 700,
      textTransform: 'uppercase',
      letterSpacing: '-0.02em',
      lineHeight: 1,
    },
    h2: {
      fontFamily: fonts.display,
      fontWeight: 700,
      textTransform: 'uppercase',
      letterSpacing: '-0.02em',
      lineHeight: 1.02,
    },
    h3: { fontFamily: fonts.display, fontWeight: 600, lineHeight: 1.15 },
    h4: { fontFamily: fonts.display, fontWeight: 600 },
    h5: { fontFamily: fonts.display, fontWeight: 600 },
    h6: { fontFamily: fonts.display, fontWeight: 600 },
    subtitle1: { fontFamily: fonts.display },
    subtitle2: { fontFamily: fonts.display },
    button: { fontFamily: fonts.display, fontWeight: 600, letterSpacing: '0.12em' },
    overline: { fontFamily: fonts.display },
    body1: { lineHeight: 1.7 },
    body2: { lineHeight: 1.7 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 999,
          paddingInline: 26,
          paddingBlock: 10,
          fontSize: 13,
          textTransform: 'uppercase',
          transition: `background-color 200ms ${easeOut}, color 200ms ${easeOut}, border-color 200ms ${easeOut}, transform 200ms ${easeOut}`,
          '&:active': { transform: 'translateY(1px)' },
        },
        sizeSmall: { paddingInline: 18, paddingBlock: 6, fontSize: 12 },
        sizeLarge: { paddingInline: 34, paddingBlock: 14, fontSize: 14 },
        outlined: { borderWidth: 1.5, '&:hover': { borderWidth: 1.5 } },
      },
    },
    MuiCard: {
      styleOverrides: { root: { borderRadius: 4 } },
    },
    MuiChip: {
      styleOverrides: { root: { fontFamily: fonts.display, fontWeight: 500 } },
    },
  },
});

/** Admin panel: same colours and faces, quieter controls for daily work. */
export const adminTheme = createTheme(theme, {
  palette: { background: { default: brand.offWhite } },
  typography: {
    fontFamily: fonts.body,
    h1: { textTransform: 'none', letterSpacing: '-0.01em' },
    h2: { textTransform: 'none', letterSpacing: '-0.01em' },
    button: { letterSpacing: '0.02em' },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 6, textTransform: 'none', fontSize: 14, paddingInline: 18, paddingBlock: 8 },
        sizeSmall: { paddingInline: 12, paddingBlock: 4, fontSize: 13 },
        sizeLarge: { paddingInline: 24, paddingBlock: 11, fontSize: 15 },
      },
    },
  },
});
