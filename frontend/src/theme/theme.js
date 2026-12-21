import { createTheme } from '@mui/material/styles';

/**
 * Custom MUI dark theme mirroring the CSS variables declared in `tokens.css`.
 * Keeps strict 8px spacing harmony, rounded cards/buttons, and subtle focus glows.
 */
const theme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#090B17',
      paper: '#0E1322',
    },
    primary: {
      main: '#1F7BFF',
      dark: '#1B4EB7',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#2A3358',
      contrastText: '#FFFFFF',
    },
    error: {
      main: '#FF5C6C',
    },
    success: {
      main: '#1FB57A',
    },
    warning: {
      main: '#E0A100',
    },
    text: {
      primary: '#FFFFFF',
      secondary: '#A9B0C5',
      disabled: '#6B7390',
    },
    divider: '#252E4F',
  },
  spacing: 8,
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    h1: { fontSize: '1.75rem', fontWeight: 700, lineHeight: 1.25, letterSpacing: '-0.02em' },
    h2: { fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.3, letterSpacing: '-0.02em' },
    h3: { fontSize: '1.25rem', fontWeight: 700, lineHeight: 1.35, letterSpacing: '-0.01em' },
    h4: { fontSize: '1.125rem', fontWeight: 600, lineHeight: 1.35 },
    body1: { fontSize: '0.96875rem', fontWeight: 400, lineHeight: 1.6 },
    body2: { fontSize: '0.875rem', fontWeight: 400, lineHeight: 1.55 },
    button: { fontSize: '0.875rem', fontWeight: 600, textTransform: 'none' },
    caption: { fontSize: '0.8125rem', lineHeight: 1.4, color: '#6B7390' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#090B17',
          color: '#FFFFFF',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: '#0E1322',
          border: '1.5px solid #252E4F',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          minHeight: 44,
          paddingInline: 16,
          transition: 'background-color 160ms ease, border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease',
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #1F7BFF, #1B4EB7)',
          boxShadow: 'none',
          '&:hover': {
            background: 'linear-gradient(135deg, #3589FF, #1F5AD1)',
            boxShadow: '0 0 0 3px rgba(31, 123, 255, 0.22)',
          },
          '&:disabled': {
            background: '#141B30',
            color: '#6B7390',
            border: '1px solid #1E2540',
          },
        },
        outlined: {
          borderWidth: 1.5,
          borderColor: '#34416D',
          '&:hover': {
            borderWidth: 1.5,
            borderColor: '#1F7BFF',
            backgroundColor: 'rgba(31, 123, 255, 0.12)',
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          transition: 'background-color 160ms ease, color 160ms ease, transform 160ms ease',
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: '#141B30',
          borderRadius: 12,
          transition: 'box-shadow 160ms ease, border-color 160ms ease',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: '#1E2540',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#2A3358',
          },
          '&.Mui-focused': {
            boxShadow: '0 0 0 3px rgba(31, 123, 255, 0.18)',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#1F7BFF',
            borderWidth: 1,
          },
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backgroundColor: '#141B30',
          border: '1px solid #2A3358',
          borderRadius: 16,
          boxShadow: '0 16px 40px rgba(0, 0, 0, 0.55)',
          backgroundImage: 'none',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: '#0E1322',
          border: '1px solid #2A3358',
          borderRadius: 20,
          backgroundImage: 'none',
        },
      },
    },
    MuiPopover: {
      styleOverrides: {
        paper: {
          backgroundColor: '#141B30',
          border: '1px solid #2A3358',
          borderRadius: 14,
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.5)',
          backgroundImage: 'none',
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: '#1E2540',
        },
      },
    },
    MuiSkeleton: {
      styleOverrides: {
        root: {
          backgroundColor: '#141B30',
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
  },
});

export default theme;
