import { createTheme } from '@mui/material/styles';

// Brand colors taken from the ABI Holidays logo.
export const brand = {
  navy: '#1E3A5F',
  navyDark: '#132840',
  teal: '#1F7A8C',
  tealLight: '#2A9BB0',
  gold: '#C9A55C',
  goldLight: '#E0C68A',
  offWhite: '#F5F3EE',
  ink: '#1B2430',
  muted: '#6B7480',
} as const;

const headingFont = '"Montserrat", "Segoe UI", sans-serif';

export const theme = createTheme({
  palette: {
    primary: { main: brand.navy, dark: brand.navyDark, contrastText: '#FFFFFF' },
    secondary: { main: brand.teal, light: brand.tealLight, contrastText: '#FFFFFF' },
    warning: { main: brand.gold, light: brand.goldLight },
    background: { default: brand.offWhite, paper: '#FFFFFF' },
    text: { primary: brand.ink, secondary: brand.muted },
  },
  shape: { borderRadius: 2 },
  typography: {
    fontFamily: headingFont,
    h1: { fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.01em', lineHeight: 1.05 },
    h2: { fontWeight: 800, textTransform: 'uppercase', lineHeight: 1.1 },
    h3: { fontWeight: 700, lineHeight: 1.2 },
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    button: { fontWeight: 700, letterSpacing: '0.04em' },
    body1: { lineHeight: 1.7 },
    body2: { lineHeight: 1.7 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 2, paddingInline: 24, paddingBlock: 10 },
      },
    },
    MuiCard: {
      styleOverrides: { root: { borderRadius: 2 } },
    },
  },
});
