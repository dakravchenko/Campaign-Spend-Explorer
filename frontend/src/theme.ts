import { createTheme } from '@mui/material/styles'

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#5ee1c2', contrastText: '#082a29' },
    background: { default: '#0b1120', paper: '#121e32' },
    text: { primary: '#f1f5fb', secondary: '#aebed4' },
    divider: '#30415a',
  },
  typography: {
    fontFamily: 'Inter, system-ui, sans-serif',
    h1: { fontSize: 'clamp(1.75rem, 4vw, 2.25rem)', fontWeight: 700, letterSpacing: '-0.035em' },
    h2: { fontSize: '1.375rem', fontWeight: 650 },
    subtitle1: { fontSize: '1.1rem', fontWeight: 650 },
    button: { textTransform: 'none', fontWeight: 650 },
    caption: { fontSize: '0.8125rem' },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          minHeight: '100vh',
          backgroundImage: 'radial-gradient(ellipse at 15% 10%, #2563eb25, transparent 45%)',
        },
      },
    },
    MuiAppBar: {
      defaultProps: { position: 'static', elevation: 0 },
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: theme.palette.background.default,
          borderBottom: '1px solid ' + theme.palette.divider,
        }),
      },
    },
    MuiPaper: {
      styleOverrides: { outlined: { borderRadius: 16 } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { minHeight: 44, paddingInline: 20 } },
    },
    MuiTextField: { defaultProps: { fullWidth: true } },
    MuiButtonBase: {
      styleOverrides: {
        root: ({ theme }) => ({
          '&.Mui-focusVisible': { outline: '2px solid ' + theme.palette.primary.main, outlineOffset: 3 },
        }),
      },
    },
  },
})
