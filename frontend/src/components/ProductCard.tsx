import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Box,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  LinearProgress,
  Stack,
  Tooltip
} from '@mui/material';
import { ProductWithCart } from '../types';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import toast from 'react-hot-toast';

interface ProductCardProps {
  product: ProductWithCart;
  onAddToCart?: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Sepete eklemek için giriş yapmalısınız');
      return;
    }

    try {
      setLoading(true);
      await apiService.addToCart(product.product_id, quantity);
      toast.success('Ürün sepete eklendi!');
      setOpen(false);
      setQuantity(1);
      if (onAddToCart) onAddToCart();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Sepete eklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const targetQuantity = product.target_quantity ?? product.minimum_order_quantity ?? 0;
  const currentQuantityRaw = product.current_quantity ?? product.current_cart_quantity ?? 0;
  const computedProgress =
    targetQuantity > 0 ? (currentQuantityRaw / targetQuantity) * 100 : 0;
  const rawProgress = product.progress_percentage !== undefined
    ? product.progress_percentage
    : computedProgress;
  const progressPercentage = Number.isFinite(rawProgress) ? Math.max(rawProgress, 0) : 0;
  const clampedProgress = Math.min(progressPercentage, 100);
  const isCompleted = (product.cart_status === 'completed') || clampedProgress >= 100;
  const hasActiveCart = Boolean(product.cart_id) || currentQuantityRaw > 0;
  const progressChipLabel = isCompleted
    ? 'Toptan fiyat hazır!'
    : hasActiveCart
      ? 'Sepet oluşturuluyor'
      : 'İlk kaydı sen başlat';
  const progressChipColor: 'default' | 'primary' | 'success' = isCompleted
    ? 'success'
    : hasActiveCart
      ? 'primary'
      : 'default';
  const formattedCurrent = currentQuantityRaw.toLocaleString('tr-TR');
  const formattedTarget = targetQuantity > 0 ? targetQuantity.toLocaleString('tr-TR') : '—';
  const imageSrc = product.image_url
    ? product.image_url
    : product.image_base64
      ? `data:${product.image_mime_type || 'image/jpeg'};base64,${product.image_base64}`
      : '/placeholder-image.jpg';

  return (
    <>
      <Card
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background:
            'linear-gradient(180deg, rgba(93,62,188,0.12) 0%, rgba(255,255,255,0.95) 45%)',
          border: '1px solid rgba(93,62,188,0.08)',
          position: 'relative',
          borderRadius: 10
        }}
      >
        <Box sx={{ position: 'relative', px: 2, pt: 2 }}>
          <CardMedia
            component="img"
            height="210"
            image={imageSrc}
            alt={product.name}
            sx={{
              borderRadius: 8,
              objectFit: 'cover',
              boxShadow: '0 18px 35px -18px rgba(31,31,61,0.35)'
            }}
          />
          <Chip
            label={product.minimum_order_quantity + ' adet minimum'}
            size="small"
            sx={{
              position: 'absolute',
              top: 18,
              left: 28,
              bgcolor: 'secondary.main',
              color: 'primary.dark',
              fontWeight: 600,
              maxWidth: '75%',
              lineHeight: 1.3,
              whiteSpace: 'normal'
            }}
          />
        </Box>

        <CardContent
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            pt: 3
          }}
        >
          <Stack spacing={1}>
            <Typography
              variant="subtitle2"
              color="primary"
              sx={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
              {product.category_name || 'Popüler Ürün'}
            </Typography>
            <Tooltip title={product.description || ''} arrow disableHoverListener={!product.description}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  lineHeight: 1.25,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}
              >
                {product.name}
              </Typography>
            </Tooltip>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                lineHeight: 1.6,
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden'
              }}
            >
              {product.description || 'Toplu alımlarda avantajlı fiyatla hemen sipariş ver.'}
            </Typography>
          </Stack>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              bgcolor: 'rgba(93,62,188,0.08)',
              borderRadius: 8,
              px: 2.5,
              py: 1.5,
              gap: 2,
              flexWrap: 'wrap'
            }}
          >
            <Stack spacing={0.5}>
              <Typography variant="caption" color="text.secondary">
                Normal Fiyat
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                <s>₺{product.regular_price.toLocaleString()}</s>
              </Typography>
            </Stack>
            <Stack spacing={0.5}>
              <Typography variant="caption" color="secondary.dark" sx={{ fontWeight: 600 }}>
                Toptan Fiyat
              </Typography>
              <Typography variant="h5" color="primary" sx={{ fontWeight: 700 }}>
                ₺{product.wholesale_price.toLocaleString()}
              </Typography>
            </Stack>
          </Box>

          <Box
            sx={{
              bgcolor: 'rgba(122,91,239,0.08)',
              borderRadius: 8,
              p: 2
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                mb: 1,
                flexWrap: 'wrap',
                gap: 1
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 600, wordBreak: 'break-word' }}>
                İlerleme: {formattedCurrent}/{formattedTarget}
              </Typography>
              <Typography variant="body2" color="primary" sx={{ fontWeight: 600 }}>
                %{clampedProgress.toFixed(1)}
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={clampedProgress}
              sx={{
                height: 8,
                borderRadius: 4,
                '& .MuiLinearProgress-bar': {
                  borderRadius: 4,
                  backgroundColor: 'primary.main'
                }
              }}
            />
            <Chip
              label={progressChipLabel}
              size="small"
              color={progressChipColor}
              sx={{ mt: 1.5 }}
            />
          </Box>

          <Button
            variant="contained"
            fullWidth
            size="large"
            onClick={() => setOpen(true)}
            disabled={loading}
            sx={{
              mt: 'auto',
              borderRadius: 8,
              fontSize: '1rem'
            }}
          >
            Sepete Ekle
          </Button>
        </CardContent>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>Sepete Ekle</DialogTitle>
        <DialogContent>
          <Typography variant="h6" gutterBottom>
            {product.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {isCompleted ? 'Toptan Fiyat' : 'Normal Fiyat'}: ₺
            {(isCompleted ? product.wholesale_price : product.regular_price).toLocaleString()}
          </Typography>
          
          <TextField
            autoFocus
            margin="dense"
            label="Miktar"
            type="number"
            fullWidth
            variant="outlined"
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
            inputProps={{ min: 1 }}
          />
          
          <Typography variant="body2" sx={{ mt: 2 }}>
            Toplam: ₺{((isCompleted ? product.wholesale_price : product.regular_price) * quantity).toLocaleString()}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>İptal</Button>
          <Button onClick={handleAddToCart} disabled={loading}>
            Sepete Ekle
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default ProductCard;
