import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#514B7D',
      light: '#7A73A8',
      dark: '#252538',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#252538',
      light: '#57586A',
      dark: '#14142B',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#FBF8FD',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#252538',
      secondary: '#57586A',
      disabled: '#8E90A3',
    },
    error: {
      main: '#C84B31',
      light: '#F8E7E2',
    },
    warning: {
      main: '#B98726',
      light: '#FFFBF3',
    },
    info: {
      main: '#514B7D',
      light: '#F2EEFA',
    },
    success: {
      main: '#305F4E',
      light: '#E1EEE7',
      dark: '#1E3E33',
      contrastText: '#FFFFFF',
    },
    divider: 'rgba(81, 75, 125, 0.12)',
  },
  shape: {
    borderRadius: 14,
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h1: {
      fontFamily: '"Plus Jakarta Sans", sans-serif',
      fontSize: 'clamp(2.3rem, 4.6vw, 3.75rem)',
      fontWeight: 700,
      lineHeight: 1.12,
      letterSpacing: '-0.03em',
      color: '#252538',
    },
    h2: {
      fontFamily: '"Plus Jakarta Sans", sans-serif',
      fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
      fontWeight: 650,
      lineHeight: 1.2,
      letterSpacing: '-0.025em',
      color: '#252538',
    },
    h3: {
      fontFamily: '"Plus Jakarta Sans", sans-serif',
      fontSize: '1.5rem',
      fontWeight: 600,
      lineHeight: 1.25,
      letterSpacing: '-0.02em',
      color: '#252538',
    },
    h4: {
      fontFamily: '"Plus Jakarta Sans", sans-serif',
      fontSize: '1.25rem',
      fontWeight: 600,
      lineHeight: 1.3,
      color: '#252538',
    },
    body1: {
      fontFamily: '"Inter", sans-serif',
      fontSize: '0.975rem',
      lineHeight: 1.65,
      color: '#57586A',
    },
    body2: {
      fontFamily: '"Inter", sans-serif',
      fontSize: '0.875rem',
      lineHeight: 1.6,
      color: '#57586A',
    },
    button: {
      fontFamily: '"Inter", sans-serif',
      fontWeight: 650,
      textTransform: 'none',
      letterSpacing: '-0.01em',
    },
  },
  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 10,
          paddingInline: 22,
          paddingBlock: 10,
          fontSize: '0.925rem',
        },
        containedPrimary: {
          backgroundColor: '#514B7D',
          color: '#FFFFFF',
          '&:hover': {
            backgroundColor: '#3F3A64',
          },
        },
        outlinedPrimary: {
          borderColor: 'rgba(81, 75, 125, 0.28)',
          color: '#514B7D',
          '&:hover': {
            borderColor: '#514B7D',
            backgroundColor: 'rgba(81, 75, 125, 0.04)',
          },
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: '1px solid rgba(81, 75, 125, 0.12)',
          backgroundColor: '#FFFFFF',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 8,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: '#FFFFFF',
          '& fieldset': {
            borderColor: 'rgba(81, 75, 125, 0.18)',
          },
          '&:hover fieldset': {
            borderColor: '#514B7D',
          },
        },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        html: { scrollBehavior: 'smooth' },
        a: { color: 'inherit', textDecoration: 'none' },
      },
    },
  },
});

export default theme;
