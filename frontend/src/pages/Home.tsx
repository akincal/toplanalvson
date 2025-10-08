import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  Stack,
  Chip,
  Divider,
  Avatar,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ProductWithCart } from '../types';
import apiService from '../services/api';
import ProductCard from '../components/ProductCard';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [featuredProducts, setFeaturedProducts] = useState<ProductWithCart[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFeaturedProducts();
  }, []);

  const loadFeaturedProducts = async () => {
    try {
      const products = await apiService.getProductsWithActiveCarts();
      setFeaturedProducts(products.slice(0, 6));
    } catch (error) {
      console.error('Error loading featured products:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg">
      <Box
        sx={{
          position: 'relative',
          borderRadius: 32,
          px: { xs: 4, md: 6 },
          py: { xs: 7, md: 9 },
          mb: { xs: 6, md: 8 },
          background:
            'linear-gradient(120deg, rgba(93,62,188,0.95) 0%, rgba(39,24,82,0.95) 100%)',
          color: '#fff',
          minHeight: { xs: 'auto', md: 420 }
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 20% 20%, rgba(255,209,0,0.2), transparent 55%), radial-gradient(circle at 85% 25%, rgba(255,209,0,0.15), transparent 60%)',
            borderRadius: 'inherit',
            pointerEvents: 'none',
            zIndex: 0
          }}
        />

        <Grid
          container
          spacing={6}
          alignItems="center"
          sx={{ position: 'relative', zIndex: 1 }}
        >
          <Grid item xs={12} md={7}>
            <Stack spacing={3} sx={{ position: 'relative', zIndex: 1 }}>
              <Chip
                label="Dakikalar içinde ortak sepet oluştur"
                sx={{
                  alignSelf: 'flex-start',
                  bgcolor: 'rgba(255,255,255,0.16)',
                  color: '#fff',
                  fontWeight: 500,
                  lineHeight: 1.3,
                  whiteSpace: 'normal',
                  px: 2,
                  py: 0.75,
                  maxWidth: { xs: '100%', sm: 320 }
                }}
              />
              <Typography
                variant="h2"
                sx={{
                  fontWeight: 700,
                  lineHeight: 1.1,
                  wordBreak: 'break-word',
                  hyphens: 'auto',
                  fontSize: { xs: '2.45rem', sm: '3.2rem', md: '3.6rem' }
                }}
              >
                Birlikte Al, <br /> Toptan Fiyatı Kaçırma!
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  maxWidth: { xs: '100%', md: 520 },
                  color: 'rgba(255,255,255,0.8)',
                  lineHeight: 1.6
                }}
              >
                Getir deneyiminden ilham alan yeni nesil toplu alım platformu.
                Favori ürünlerini arkadaşlarınla paylaş, hedef adede ulaşınca
                ekstra indirimleri yakala.
              </Typography>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                sx={{
                  pt: 1,
                  flexWrap: 'wrap',
                  rowGap: 2
                }}
              >
                <Button
                  variant="contained"
                  color="secondary"
                  size="large"
                  onClick={() => navigate('/products')}
                  sx={{
                    color: 'primary.dark',
                    fontWeight: 700,
                    px: 4,
                    py: 1.5
                  }}
                >
                  Ürünleri İncele
                </Button>
                <Button
                  variant="outlined"
                  color="secondary"
                  size="large"
                  onClick={() => navigate('/active-carts')}
                  sx={{
                    borderColor: 'rgba(255,255,255,0.4)',
                    color: '#fff',
                    px: 4,
                    py: 1.5,
                    '&:hover': { borderColor: '#fff' }
                  }}
                >
                  Aktif Sepetleri Gör
                </Button>
              </Stack>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={3}
                sx={{
                  pt: 3,
                  flexWrap: 'wrap',
                  rowGap: 2.5
                }}
              >
                {[
                  { value: '12K+', label: 'Mutlu kullanıcı' },
                  { value: '4.8', label: 'Ortalama değerlendirme' },
                  { value: '850+', label: 'Aktif ürün' }
                ].map((item) => (
                  <Box key={item.label} sx={{ minWidth: 140 }}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: 'secondary.main' }}>
                      {item.value}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.75)' }}>
                      {item.label}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Stack>
          </Grid>

          <Grid item xs={12} md={5}>
            <Box
              sx={{
                position: 'relative',
                zIndex: 1,
                bgcolor: 'rgba(255,255,255,0.07)',
                borderRadius: 28,
                px: 3,
                py: 4,
                backdropFilter: 'blur(14px)',
                display: 'grid',
                gap: 3
              }}
            >
              {[
                {
                  title: 'Dakikalar içinde teslim',
                  desc: 'Anlaştığın satıcılardan hızlı kargo ile ayrılma'
                },
                {
                  title: 'Ortak toptan avantajı',
                  desc: 'Topluluktaki herkes aynı indirimli fiyata erişir'
                },
                {
                  title: 'Anlık ilerleme takibi',
                  desc: 'Sepet durumu gerçek zamanlı güncellenir'
                }
              ].map((feature) => (
              <Stack
                key={feature.title}
                direction="row"
                spacing={2}
                alignItems="flex-start"
                sx={{ flexWrap: 'wrap', rowGap: 1.5 }}
              >
                <Avatar
                  sx={{
                    bgcolor: 'secondary.main',
                    color: 'primary.dark',
                    width: 48,
                      height: 48,
                      fontWeight: 700
                    }}
                  >
                    ✓
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: 600, wordBreak: 'break-word' }}
                    >
                      {feature.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.5 }}
                    >
                      {feature.desc}
                    </Typography>
                  </Box>
                </Stack>
              ))}
            </Box>
          </Grid>
        </Grid>
      </Box>

      <Grid container spacing={3} sx={{ mb: { xs: 6, md: 8 } }}>
        {[
          {
            step: '01',
            title: 'Ürününü seç',
            desc: 'Binlerce üründen istediğini seç, hedef adedi belirle.'
          },
          {
            step: '02',
            title: 'Sepeti paylaş',
            desc: 'Arkadaşlarınla veya toplulukla paylaş, kısa sürede tamamla.'
          },
          {
            step: '03',
            title: 'Avantajı yakala',
            desc: 'Minimum adede ulaşınca indirimli fiyatla sipariş ver.'
          }
        ].map((item) => (
          <Grid item xs={12} md={4} key={item.step}>
            <Card
              sx={{
                height: '100%',
                borderRadius: 28,
                backgroundColor: '#fff',
                border: '1px solid rgba(93,62,188,0.08)',
                boxShadow: '0 18px 36px -20px rgba(31,31,61,0.25)'
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Chip
                  label={item.step}
                  sx={{
                    mb: 2,
                    bgcolor: 'primary.main',
                    color: '#fff',
                    fontWeight: 600
                  }}
                />
                <Typography
                  variant="h5"
                  sx={{ fontWeight: 700, mb: 1.5, wordBreak: 'break-word', hyphens: 'auto' }}
                >
                  {item.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  {item.desc}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 3,
          flexWrap: 'wrap',
          gap: 2
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{ fontWeight: 700, wordBreak: 'break-word', hyphens: 'auto' }}
          >
            Öne Çıkan Ürünler
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Aktif sepetlerde kaçırılmayacak fırsatlar seni bekliyor.
          </Typography>
        </Box>
        <Button
          variant="text"
          color="primary"
          onClick={() => navigate('/products')}
          sx={{ fontWeight: 600 }}
        >
          Tümünü Gör
        </Button>
      </Box>

      {loading ? (
        <Typography>Yükleniyor...</Typography>
      ) : featuredProducts.length > 0 ? (
        <Grid container spacing={3}>
          {featuredProducts.map((product) => (
            <Grid item xs={12} sm={6} md={4} key={product.product_id}>
              <ProductCard product={product} onAddToCart={loadFeaturedProducts} />
            </Grid>
          ))}
        </Grid>
      ) : (
        <Card
          sx={{
            p: 5,
            borderRadius: 24,
            bgcolor: 'rgba(93,62,188,0.05)',
            textAlign: 'center'
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
            Henüz aktif sepet bulunamadı
          </Typography>
          <Typography variant="body2" color="text.secondary">
            İlk avantajlı sepeti sen oluşturmak ister misin? Popüler ürünlere göz at.
          </Typography>
        </Card>
      )}

      <Divider sx={{ my: { xs: 6, md: 8 } }} />

      <Grid container spacing={4} alignItems="center" sx={{ mb: 8 }}>
        <Grid item xs={12} md={6}>
          <Stack spacing={2.5}>
            <Chip
              label="Topluluk indirimleri"
              sx={{ alignSelf: 'flex-start', bgcolor: 'primary.main', color: '#fff' }}
            />
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              Binlerce kullanıcıyla aynı sepette buluş
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Favori markalarını toplulukla paylaş, hedef adede birlikte ulaş. Sepet
              tamamlandığında toptan fiyat otomatik olarak aktifleşir ve tüm katılımcılar
              aynı indirimi yakalar.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  %35&apos;e varan
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Toptan fiyat avantajı
                </Typography>
              </Box>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  24 saat
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Ortalama sepet tamamlama süresi
                </Typography>
              </Box>
            </Stack>
          </Stack>
        </Grid>
        <Grid item xs={12} md={6}>
          <Box
            sx={{
              borderRadius: 28,
              p: 4,
              bgcolor: '#fff',
              border: '1px solid rgba(93,62,188,0.08)',
              boxShadow: '0 24px 45px -25px rgba(31,31,61,0.25)',
              display: 'grid',
              gap: 2.5
            }}
          >
            {[
              {
                title: 'Sepet durumunu takip et',
                desc: 'Katılımcı sayısı ve kalan adet canlı güncellenir.'
              },
              {
                title: 'Süreli kampanyalar',
                desc: 'Yalnızca aktif sepetler için ekstra kuponlar kazan.'
              },
              {
                title: 'Güvenli ödeme',
                desc: 'Sepet tamamlanmadan ödeme alınmaz, iptal garantisi var.'
              }
            ].map((item) => (
              <Box key={item.title}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.5 }}>
                  {item.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {item.desc}
                </Typography>
              </Box>
            ))}
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Home;
