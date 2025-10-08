import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline, GlobalStyles, Box } from '@mui/material';
import { Toaster } from 'react-hot-toast';

import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Products from './pages/Products';
import MyCarts from './pages/MyCarts';

import theme from './theme';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles
        styles={{
          body: {
            backgroundColor: '#F8F7FF',
            backgroundImage:
              'radial-gradient(circle at 20% 20%, rgba(122, 91, 239, 0.25), transparent 45%), radial-gradient(circle at 80% -5%, rgba(255, 209, 0, 0.2), transparent 35%)',
            minHeight: '100vh'
          }
        }}
      />
      <AuthProvider>
        <Router>
          <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />
            <Box component="main" sx={{ flexGrow: 1, py: { xs: 4, md: 6 } }}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/products" element={<Products />} />
                <Route path="/active-carts" element={<Products />} />
                <Route path="/my-carts" element={<MyCarts />} />
              </Routes>
            </Box>
            <Toaster position="top-right" />
          </Box>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
