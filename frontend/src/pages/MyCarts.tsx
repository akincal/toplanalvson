import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Box,
  Chip,
  Button,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
  Stack,
  Paper,
} from '@mui/material';
import { CartWithProduct } from '../types';
import apiService from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const MyCarts: React.FC = () => {
  const { user } = useAuth();
  const [carts, setCarts] = useState<CartWithProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCart, setSelectedCart] = useState<CartWithProduct | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    if (user) {
      loadCarts();
    }
  }, [user]);

  const loadCarts = async () => {
    try {
      setLoading(true);
      const cartsData = await apiService.getUserCarts();
      setCarts(cartsData);
    } catch (error) {
      console.error('Error loading carts:', error);
      toast.error('Sepetler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromCart = async (cartId: number) => {
    try {
      await apiService.removeFromCart(cartId);
      toast.success('Sepetten çıkarıldı');
      loadCarts();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Hata oluştu');
    }
  };

  const handleViewDetails = async (cart: CartWithProduct) => {
    try {
      const details = await apiService.getCartDetails(cart.cart_id);
      setSelectedCart(details);
      setDetailsOpen(true);
    } catch (error) {
      toast.error('Detaylar yüklenirken hata oluştu');
    }
  };

  if (!user) {
    return (
      <Container maxWidth="lg">
        <Paper
          sx={{
            mt: 6,
            p: 6,
            textAlign: 'center',
            borderRadius: 12,
            background: 'linear-gradient(135deg, rgba(93,62,188,0.08), rgba(255,209,0,0.12))',
            border: '1px solid rgba(93,62,188,0.08)'
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
            Toplanal sepetlerini görmek için giriş yapmalısın
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Oturum açarak dahil olduğun tüm toplu sepetleri tek panelden takip edebilirsin.
          </Typography>
        </Paper>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box
        sx={{
          mb: { xs: 5, md: 7 },
          display: 'grid',
          gap: 2
        }}
      >
        <Chip
          label="Sepetlerim"
          color="primary"
          sx={{ color: '#fff', alignSelf: 'flex-start', px: 2.5 }}
        />
        <Typography variant="h3" sx={{ fontWeight: 700 }}>
          Toplanal sepetlerini yönet
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 520 }}>
          İlerlemeyi takip et, katılımcıları gör ve hedef tamamlandığında siparişini toptan avantajla
          sonuçlandır.
        </Typography>
      </Box>

      {carts.length === 0 ? (
        <Paper
          sx={{
            p: 6,
            textAlign: 'center',
            borderRadius: 10,
            border: '1px dashed rgba(91,58,230,0.2)',
            backgroundColor: 'rgba(91,58,230,0.05)'
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
            Henüz sepetinizde ürün bulunmuyor.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Popüler ürünlere göz atarak ilk ortak sepetini hemen oluşturabilirsin.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {carts.map((cart) => (
            <Grid item xs={12} md={6} key={cart.cart_id}>
              <Card
                sx={{
                  borderRadius: 10,
                  border: '1px solid rgba(91,58,230,0.08)',
                  boxShadow: '0 18px 32px -22px rgba(50,38,110,0.28)',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%'
                }}
              >
                <CardMedia
                  component="img"
                  height="200"
                  image={
                    cart.image_url
                      ? cart.image_url
                      : cart.image_base64
                        ? `data:${cart.image_mime_type || 'image/jpeg'};base64,${cart.image_base64}`
                        : cart.product?.image_url
                          ? cart.product.image_url
                          : '/placeholder-image.jpg'
                  }
                  alt={cart.product_name}
                  sx={{ objectFit: 'cover' }}
                />
                <CardContent sx={{ display: 'grid', gap: 2 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {cart.product_name}
                    </Typography>
                    <Chip
                      label={cart.status === 'completed' ? 'Tamamlandı' : cart.status === 'active' ? 'Aktif' : 'Süre doldu'}
                      color={cart.status === 'completed' ? 'success' : cart.status === 'active' ? 'primary' : 'error'}
                      size="small"
                    />
                  </Stack>
                  
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      bgcolor: 'rgba(93,62,188,0.06)',
                      borderRadius: 8,
                      px: 2.5,
                      py: 1.5
                    }}
                  >
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Benim miktarım
                      </Typography>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {cart.user_quantity} adet
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Toptan Fiyat
                      </Typography>
                      <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>
                        ₺{cart.wholesale_price.toLocaleString()}
                      </Typography>
                    </Box>
                  </Box>

                  <Box
                    sx={{
                      bgcolor: 'rgba(122,91,239,0.08)',
                      borderRadius: 8,
                      p: 2
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {cart.current_quantity}/{cart.target_quantity} ürün toplandı
                      </Typography>
                      <Typography variant="body2" color="primary">
                        %{cart.progress_percentage.toFixed(1)}
                      </Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(cart.progress_percentage, 100)}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        '& .MuiLinearProgress-bar': {
                          borderRadius: 4,
                          backgroundColor: 'primary.main'
                        }
                      }}
                    />
                  </Box>

                  <Stack direction="row" spacing={1.5}>
                    <Button
                      variant="outlined"
                      fullWidth
                      onClick={() => handleViewDetails(cart)}
                      sx={{
                        borderRadius: 8,
                        borderColor: 'rgba(93,62,188,0.35)',
                        '&:hover': { borderColor: 'primary.main' }
                      }}
                    >
                      Detaylar
                    </Button>
                    <Button
                      variant="contained"
                      color="error"
                      fullWidth
                      onClick={() => handleRemoveFromCart(cart.cart_id)}
                      sx={{ borderRadius: 8 }}
                    >
                      Çıkar
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Cart Details Dialog */}
      <Dialog 
        open={detailsOpen} 
        onClose={() => setDetailsOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Sepet Detayları</DialogTitle>
        <DialogContent>
          {selectedCart && (
            <>
              <Typography variant="h6" gutterBottom>
                {selectedCart.product?.name}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                İlerleme: {selectedCart.current_quantity}/{selectedCart.target_quantity} adet
              </Typography>
              
              <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>
                Katılımcılar ({selectedCart.participant_count}):
              </Typography>
              
              <List dense>
                {selectedCart.participants?.map((participant, index) => (
                  <ListItem key={index}>
                    <ListItemText
                      primary={`${participant.first_name} ${participant.last_name}`}
                      secondary={`${participant.quantity} adet - ${new Date(participant.added_at).toLocaleDateString('tr-TR')}`}
                    />
                  </ListItem>
                ))}
              </List>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)}>Kapat</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default MyCarts;
