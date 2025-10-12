import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#5B3AE6',
      light: '#8770f2',
      dark: '#3922a8'
    },
    secondary: {
      main: '#FFB800',
      light: '#FFD454',
      dark: '#C88E00'
    },
    background: {
      default: '#F5F4FF',
      paper: '#FFFFFF'
    },
    text: {
      primary: '#1F1F3D',
      secondary: '#5C5C84'
    }
  },
  typography: {
    fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      letterSpacing: -0.5,
      lineHeight: 1.1
    },
    h2: {
      fontWeight: 700,
      letterSpacing: -0.3,
      lineHeight: 1.15
    },
    h3: {
      fontWeight: 600,
      letterSpacing: -0.2
    },
    h4: {
      fontWeight: 600
    },
    button: {
      textTransform: 'none',
      fontWeight: 600
    }
  },
  shape: {
    borderRadius: 8
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: 'none',
          background: 'linear-gradient(90deg, rgba(91,58,230,0.95) 0%, rgba(71,41,195,0.95) 100%)'
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '10px 22px',
          fontWeight: 600,
          letterSpacing: 0.2
        },
        containedSecondary: {
          color: '#1F1F3D'
        }
      },
      defaultProps: {
        disableElevation: true
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 18px 36px -28px rgba(50, 38, 110, 0.35)',
          border: '1px solid rgba(91,58,230,0.08)'
        }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          fontWeight: 600,
          letterSpacing: 0.3
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12
        }
      }
    },
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#F5F4FF',
          backgroundImage:
            'radial-gradient(600px at 20% 20%, rgba(91,58,230,0.12), transparent 55%), radial-gradient(500px at 80% 0%, rgba(255,184,0,0.15), transparent 65%)',
          minHeight: '100vh'
        }
      }
    }
  }
});

export default theme;
