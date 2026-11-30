import { createTheme, alpha } from '@mui/material/styles'

// Muted palette anchored on the incumbent teal (Dashboard / pageStyles)
const colors = {
  primary: {
    main: '#2d6a6f',
    light: '#3d8a8f',
    dark: '#235558',
    contrastText: '#ffffff',
  },
  secondary: {
    main: '#d97706',
    light: '#f59e0b',
    dark: '#b45309',
    contrastText: '#ffffff',
  },
  success: {
    main: '#10b981',
    light: '#34d399',
    dark: '#059669',
  },
  warning: {
    main: '#f59e0b',
    light: '#fbbf24',
    dark: '#d97706',
  },
  error: {
    main: '#ef4444',
    light: '#f87171',
    dark: '#dc2626',
  },
  info: {
    main: '#3b82f6',
    light: '#60a5fa',
    dark: '#2563eb',
  },
  grey: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
  },
}

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: colors.primary,
    secondary: colors.secondary,
    success: colors.success,
    warning: colors.warning,
    error: colors.error,
    info: colors.info,
    grey: colors.grey,
    background: {
      default: '#f8fafc',
      paper: '#ffffff',
    },
    text: {
      primary: colors.grey[900],
      secondary: colors.grey[600],
    },
    divider: colors.grey[200],
  },
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: { fontWeight: 700, letterSpacing: '-0.025em', lineHeight: 1.1 },
    h2: { fontWeight: 600, letterSpacing: '-0.025em', lineHeight: 1.2 },
    h3: { fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.3 },
    h4: { fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.35 },
    h5: { fontWeight: 600, letterSpacing: '-0.01em' },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 500, lineHeight: 1.5 },
    subtitle2: { fontWeight: 500, lineHeight: 1.5 },
    body1: { lineHeight: 1.6 },
    body2: { lineHeight: 1.6 },
    button: { textTransform: 'none', fontWeight: 600 },
    caption: { fontWeight: 500 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          scrollbarWidth: 'thin',
          '&::-webkit-scrollbar': { width: '8px', height: '8px' },
          '&::-webkit-scrollbar-track': { background: colors.grey[100] },
          '&::-webkit-scrollbar-thumb': { background: colors.grey[300], borderRadius: '4px' },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '10px 24px',
          fontSize: '0.9375rem',
          boxShadow: 'none',
          transition: 'background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease',
          '&:hover': { boxShadow: 'none' },
        },
        contained: { boxShadow: '0 1px 2px rgba(15, 23, 42, 0.1)' },
        containedPrimary: {
          background: colors.primary.main,
          '&:hover': { background: colors.primary.dark, boxShadow: '0 1px 2px rgba(15, 23, 42, 0.1)' },
        },
        outlined: { borderWidth: '1px', '&:hover': { borderWidth: '1px' } },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none', borderRadius: 12 },
        elevation1: { boxShadow: '0 1px 2px rgba(15, 23, 42, 0.05)' },
        elevation2: { boxShadow: '0 2px 4px -1px rgba(15, 23, 42, 0.06)' },
        elevation3: { boxShadow: '0 4px 8px -2px rgba(15, 23, 42, 0.06)' },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
        },
      },
    },
    MuiCardContent: {
      styleOverrides: { root: { padding: 24, '&:last-child': { paddingBottom: 24 } } },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
            transition: 'box-shadow 0.15s ease, border-color 0.15s ease',
            '&:hover': { boxShadow: '0 0 0 3px rgba(45, 106, 111, 0.06)' },
            '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(45, 106, 111, 0.12)' },
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: colors.grey[200] },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: colors.grey[400] },
        },
      },
    },
    MuiTableContainer: { styleOverrides: { root: { borderRadius: 12, border: '1px solid #e2e8f0' } } },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: colors.grey[100], padding: '16px 20px' },
        head: { fontWeight: 600, backgroundColor: colors.grey[50], color: colors.grey[700], fontSize: '0.8125rem', textTransform: 'uppercase', letterSpacing: '0.05em' },
      },
    },
    MuiTableRow: {
      styleOverrides: { root: { transition: 'background-color 0.15s ease', '&:hover': { backgroundColor: 'rgba(45, 106, 111, 0.04)' } } },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, borderRadius: 8 },
        colorPrimary: { background: 'rgba(45, 106, 111, 0.1)', color: colors.primary.dark },
        colorSuccess: { background: 'rgba(16, 185, 129, 0.1)', color: colors.success.dark },
        colorWarning: { background: 'rgba(245, 158, 11, 0.1)', color: colors.warning.dark },
        colorError: { background: 'rgba(239, 68, 68, 0.1)', color: colors.error.dark },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 12, fontWeight: 500 },
        standardSuccess: { backgroundColor: 'rgba(16, 185, 129, 0.08)', color: colors.success.dark },
        standardError: { backgroundColor: 'rgba(239, 68, 68, 0.08)', color: colors.error.dark },
        standardWarning: { backgroundColor: 'rgba(245, 158, 11, 0.08)', color: colors.warning.dark },
        standardInfo: { backgroundColor: 'rgba(59, 130, 246, 0.08)', color: colors.info.dark },
      },
    },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 14, boxShadow: '0 12px 32px -12px rgba(15, 23, 42, 0.18)' } } },
    MuiDialogTitle: { styleOverrides: { root: { fontWeight: 700, fontSize: '1.25rem', padding: '24px 24px 16px' } } },
    MuiDrawer: { styleOverrides: { paper: { border: 'none' } } },
    MuiAppBar: { styleOverrides: { root: { boxShadow: '0 1px 3px rgba(0,0,0,0.05)' } } },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          margin: '2px 8px',
          transition: 'background-color 0.15s ease',
          '&:hover': { backgroundColor: 'rgba(45, 106, 111, 0.07)' },
          '&.Mui-selected': { backgroundColor: 'rgba(45, 106, 111, 0.12)', '&:hover': { backgroundColor: 'rgba(45, 106, 111, 0.15)' } },
        },
      },
    },
    MuiMenu: { styleOverrides: { paper: { borderRadius: 10, boxShadow: '0 8px 24px -8px rgba(15, 23, 42, 0.16)', border: '1px solid #e2e8f0' } } },
    MuiMenuItem: { styleOverrides: { root: { borderRadius: 8, margin: '2px 8px', padding: '10px 16px' } } },
    MuiTooltip: { styleOverrides: { tooltip: { borderRadius: 8, fontWeight: 500, padding: '8px 14px', backgroundColor: colors.grey[800] } } },
    MuiIconButton: { styleOverrides: { root: { transition: 'background-color 0.15s ease, color 0.15s ease' } } },
    MuiDivider: { styleOverrides: { root: { borderColor: colors.grey[100] } } },
  },
})

export default theme
export { colors }
