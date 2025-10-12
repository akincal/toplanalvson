import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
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
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import logoImg from '../assets/toplanal_taslak.png';

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const buttonsContainerRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState({ left: 0, width: 0, opacity: 0 });

  const navItems = useMemo(() => {
    const base = [
      {
        label: 'Ana Sayfa',
        path: '/',
        matches: (pathname: string) => pathname === '/'
      },
      {
        label: 'Ürünler',
        path: '/products',
        matches: (pathname: string) => pathname === '/products' || pathname.startsWith('/products/')
      },
      {
        label: 'Aktif Sepetler',
        path: '/active-carts',
        matches: (pathname: string) =>
          pathname === '/active-carts' || pathname.startsWith('/active-carts')
      }
    ];

    if (user?.is_admin) {
      base.push({
        label: 'Yönetim',
        path: '/admin',
        matches: (pathname: string) => pathname.startsWith('/admin')
      });
    }

    return base;
  }, [user?.is_admin]);

  const activeItem = useMemo(
    () => navItems.find((item) => item.matches(location.pathname)),
    [location.pathname, navItems]
  );

  const updateIndicator = useCallback(() => {
    if (!activeItem) {
      setIndicator((prev) => ({ ...prev, opacity: 0 }));
      return;
    }

    const container = buttonsContainerRef.current;
    const activeButton = buttonRefs.current[activeItem.path];

    if (!container || !activeButton) {
      setIndicator((prev) => ({ ...prev, opacity: 0 }));
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const buttonRect = activeButton.getBoundingClientRect();
    const width = buttonRect.width;

    if (!width) {
      setIndicator((prev) => ({ ...prev, opacity: 0 }));
      return;
    }

    setIndicator({
      left: buttonRect.left - containerRect.left,
      width,
      opacity: 1
    });
  }, [activeItem]);

  useLayoutEffect(() => {
    updateIndicator();
  }, [updateIndicator]);

  useLayoutEffect(() => {
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [updateIndicator]);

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
          sx={{ borderRadius: 12, background: 'transparent' }}
        >
          <Toolbar
            sx={{
              px: { xs: 2, md: 3 },
              py: 1.5,
              borderRadius: 12,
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
                  borderRadius: 10,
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

            <Box
              ref={buttonsContainerRef}
              sx={{
                position: 'relative',
                display: { xs: 'none', md: 'flex' },
                alignItems: 'center',
                gap: 1,
                px: 0.5
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  top: 4,
                  bottom: 4,
                  borderRadius: 8,
                  backgroundColor: 'secondary.main',
                  transition: 'transform 0.3s ease, width 0.3s ease, opacity 0.2s ease',
                  transform: `translateX(${indicator.left}px)`,
                  width: indicator.width,
                  opacity: indicator.opacity,
                  pointerEvents: 'none'
                }}
              />
              {navItems.map((item) => {
                const isActive = item.path === activeItem?.path;
                return (
                  <Button
                    key={item.path}
                    ref={(el) => {
                      buttonRefs.current[item.path] = el;
                    }}
                    onClick={() => navigate(item.path)}
                    color="inherit"
                    disableRipple
                    sx={{
                      color: isActive ? 'primary.dark' : '#fff',
                      fontWeight: 600,
                      px: 2,
                      py: 0.75,
                      borderRadius: 8,
                      textTransform: 'none',
                      zIndex: 1,
                      transition: 'color 0.2s ease'
                    }}
                  >
                    {item.label}
                  </Button>
                );
              })}
            </Box>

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
                  {user.is_admin && (
                    <Button
                      variant="contained"
                      color="secondary"
                      onClick={() => navigate('/admin')}
                    >
                      Admin Paneli
                    </Button>
                  )}
                  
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
