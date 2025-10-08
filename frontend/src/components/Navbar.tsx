import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Badge,
  Container,
  Stack,
  Avatar,
} from '@mui/material';
import {
  ShoppingCart,
  Person,
  Logout,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import logoImg from '../assets/toplanal_taslak.png';

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <Box sx={{ pt: { xs: 2.5, md: 3.5 }, pb: { xs: 0, md: 1 } }}>
      <Container maxWidth="lg">
        <AppBar
          position="static"
          color="transparent"
          sx={{ borderRadius: 999, background: 'transparent' }}
        >
          <Toolbar
            sx={{
              px: { xs: 2, md: 3 },
              py: 1.5,
              borderRadius: 999,
              background:
                'linear-gradient(90deg, rgba(93,62,188,0.95) 0%, rgba(122,91,239,0.95) 100%)',
              boxShadow: '0 20px 40px -18px rgba(93, 62, 188, 0.45)'
            }}
          >
            <Stack
              direction="row"
              spacing={1.5}
              alignItems="center"
              onClick={() => navigate('/')}
              sx={{ cursor: 'pointer', flexGrow: 1 }}
            >
              <Avatar
                variant="rounded"
                src={logoImg}
                alt="Toplanal logo"
                sx={{
                  bgcolor: '#fff',
                  width: 52,
                  height: 52,
                  borderRadius: 20,
                  p: 0.5,
                  boxShadow: '0 10px 18px -12px rgba(31,31,61,0.55)',
                  '& img': {
                    objectFit: 'contain'
                  }
                }}
              />
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700, color: 'secondary.main' }}>
                  toplanal
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                  Birlikte Al, Avantajı Paylaş
                </Typography>
              </Box>
            </Stack>

            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center', display: { xs: 'none', md: 'flex' } }}
            >
              <Button
                color="secondary"
                variant="contained"
                onClick={() => navigate('/')}
              >
                Ana Sayfa
              </Button>
              <Button
                variant="text"
                sx={{ color: '#fff' }}
                onClick={() => navigate('/products')}
              >
                Ürünler
              </Button>
              <Button
                variant="text"
                sx={{ color: '#fff' }}
                onClick={() => navigate('/active-carts')}
              >
                Aktif Sepetler
              </Button>
            </Stack>

            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ ml: 2 }}
            >
              {user ? (
                <>
                  <IconButton
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.18)',
                      color: '#fff',
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' }
                    }}
                    onClick={() => navigate('/my-carts')}
                  >
                    <Badge color="secondary" overlap="circular">
                      <ShoppingCart />
                    </Badge>
                  </IconButton>
                  
                  <Button
                    variant="outlined"
                    sx={{
                      color: '#fff',
                      borderColor: 'rgba(255,255,255,0.4)',
                      '&:hover': { borderColor: '#fff', backgroundColor: 'rgba(255,255,255,0.1)' }
                    }}
                    startIcon={<Person />}
                    onClick={() => navigate('/profile')}
                  >
                    {user.first_name}
                  </Button>
                  
                  <IconButton
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.18)',
                      color: '#fff',
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' }
                    }}
                    onClick={handleLogout}
                  >
                    <Logout />
                  </IconButton>
                </>
              ) : (
                <>
                  <Button
                    variant="outlined"
                    sx={{
                      color: '#fff',
                      borderColor: 'rgba(255,255,255,0.4)',
                      '&:hover': { borderColor: '#fff', backgroundColor: 'rgba(255,255,255,0.15)' }
                    }}
                    onClick={() => navigate('/login')}
                  >
                    Giriş Yap
                  </Button>
                  <Button
                    color="secondary"
                    variant="contained"
                    onClick={() => navigate('/register')}
                  >
                    Kayıt Ol
                  </Button>
                </>
              )}
            </Stack>
          </Toolbar>
        </AppBar>
      </Container>
    </Box>
  );
};

export default Navbar;
