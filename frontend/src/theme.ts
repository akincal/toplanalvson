import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#5D3EBC',
      light: '#7a5bef',
      dark: '#402889'
    },
    secondary: {
      main: '#FFD100',
      light: '#FFE24D',
      dark: '#E5BB00'
    },
    background: {
      default: '#F8F7FF',
      paper: '#FFFFFF'
    },
    text: {
      primary: '#1F1F3D',
      secondary: '#52527A'
    }
  },
  typography: {
    fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      letterSpacing: -0.5
    },
    h2: {
      fontWeight: 700,
      letterSpacing: -0.3
    },
    h3: {
      fontWeight: 600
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
    borderRadius: 18
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: 'none'
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          padding: '10px 22px'
        }
      },
      defaultProps: {
        disableElevation: true
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 24,
          boxShadow: '0 24px 40px -20px rgba(93, 62, 188, 0.25)'
        }
      }
    }
  }
});

export default theme;
