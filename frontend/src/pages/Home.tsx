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
  Paper
} from '@mui/material';
import {
  GroupsRounded,
  TrendingDownRounded,
  LocalShippingRounded,
  ShoppingBagRounded,
  QueryStatsRounded,
  VerifiedRounded
} from '@mui/icons-material';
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
          borderRadius: 14,
          px: { xs: 4, md: 6 },
          py: { xs: 7, md: 9 },
          mb: { xs: 6, md: 8 },
          background:
            'linear-gradient(115deg, rgba(91,58,230,0.92) 0%, rgba(63,36,180,0.95) 60%, rgba(87,66,225,0.85) 100%)',
          color: '#fff',
          overflow: 'hidden',
          minHeight: { xs: 'auto', md: 430 }
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(650px at -10% 10%, rgba(255,184,0,0.25), transparent 65%), radial-gradient(600px at 110% 20%, rgba(116,92,255,0.35), transparent 60%)',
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
                label="Toplu alışverişe yeni bir bakış"
                sx={{
                  alignSelf: 'flex-start',
                  bgcolor: 'rgba(255,255,255,0.14)',
                  color: '#fff',
                  fontWeight: 600,
                  letterSpacing: 0.4,
                  px: 2.5,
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
                Toplanal ile <br /> toplu alışverişe güç kat!
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  maxWidth: { xs: '100%', md: 520 },
                  color: 'rgba(255,255,255,0.8)',
                  lineHeight: 1.6
                }}
              >
                Toplanal, toplulukları ortak siparişlerde buluşturan yeni nesil toplu alışveriş
                platformudur. Favori ürünlerini ekibinle paylaş, hedef adede ulaş ve toptan
                avantajları birlikte açığa çıkar.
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
                  borderColor: 'rgba(255,255,255,0.45)',
                  color: '#fff',
                  px: 4,
                  py: 1.5,
                  '&:hover': { borderColor: '#fff', backgroundColor: 'rgba(255,255,255,0.1)' }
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
            <Grid container spacing={2}>
              {[
                {
                  title: 'Topluluk gücü',
                  desc: 'Benzer ihtiyacı olan alıcıları aynı sepette buluşturup fiyatları aşağı çekiyoruz.',
                  icon: <GroupsRounded fontSize="medium" />
                },
                {
                  title: 'Şeffaf süreç',
                  desc: 'Hedef adet, kalan süre ve ilerleme yüzdeleri her kullanıcı tarafından takip edilebilir.',
                  icon: <QueryStatsRounded fontSize="medium" />
                },
                {
                  title: 'Avantajlı lojistik',
                  desc: 'Sepet tamamlandığında tüm toplu siparişler tek sevkiyatla dağıtılır.',
                  icon: <LocalShippingRounded fontSize="medium" />
                }
              ].map((feature) => (
                <Grid item xs={12} key={feature.title}>
                  <Paper
                    elevation={0}
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 2,
                      bgcolor: 'rgba(255,255,255,0.08)',
                      borderRadius: 10,
                      px: 2.5,
                      py: 2,
                      color: '#fff',
                      backdropFilter: 'blur(14px)'
                    }}
                  >
                    <Avatar
                      sx={{
                        bgcolor: 'rgba(255,255,255,0.16)',
                        color: '#fff',
                        width: 44,
                        height: 44
                      }}
                    >
                      {feature.icon}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {feature.title}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.75)' }}>
                        {feature.desc}
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Grid>
      </Box>

      <Grid container spacing={3} sx={{ mb: { xs: 6, md: 8 } }}>
        {[
          {
            step: '01',
            title: 'Ürünü belirle',
            desc: 'Toplanal kataloğundan ürünü seç, hedef adedi oluştur ve topluluğunla paylaş.',
            icon: <ShoppingBagRounded />
          },
          {
            step: '02',
            title: 'Sepeti yayına al',
            desc: 'Arkadaşlarını, ekibini veya Toplanal topluluğunu aynı sepete davet et.',
            icon: <GroupsRounded />
          },
          {
            step: '03',
            title: 'Avantajı paylaş',
            desc: 'Hedefe ulaşıldığında toptan fiyat açılır ve herkes siparişini aynı indirimle tamamlar.',
            icon: <TrendingDownRounded />
          }
        ].map((item) => (
          <Grid item xs={12} md={4} key={item.step}>
            <Card
              sx={{
                height: '100%',
                backgroundColor: '#fff',
                border: '1px solid rgba(91,58,230,0.08)'
              }}
            >
              <CardContent sx={{ p: 3.5, display: 'grid', gap: 2 }}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar
                    sx={{
                      bgcolor: 'primary.main',
                      color: '#fff',
                      width: 46,
                      height: 46
                    }}
                  >
                    {item.icon}
                  </Avatar>
                  <Chip label={item.step} color="primary" sx={{ bgcolor: 'primary.light', color: '#fff' }} />
                </Stack>
                <Typography
                  variant="h5"
                  sx={{ fontWeight: 700, wordBreak: 'break-word', hyphens: 'auto' }}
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
            Topluluğun desteklediği son sepetlerde kaçırılmayacak fırsatlar seni bekliyor.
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
            borderRadius: 12,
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
              Toplanal topluluğu, aynı ürüne ihtiyaç duyanları aynı masada buluşturur. Hedef sayıya
              birlikte ulaştığınızda fiyat otomatik olarak toptan seviyeye iner ve herkes bu avantajdan
              eşit yararlanır.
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
          <Paper
            elevation={0}
            sx={{
              borderRadius: 10,
              p: 4,
              border: '1px solid rgba(91,58,230,0.08)',
              boxShadow: '0 18px 36px -28px rgba(50, 38, 110, 0.32)',
              display: 'grid',
              gap: 2.5
            }}
          >
            {[
              {
                title: 'Canlı sepet durumu',
                desc: 'Katılımcı sayısı, kalan adet ve kapanış tarihi tek ekranda gerçek zamanlı görüntülenir.',
                icon: <QueryStatsRounded color="primary" />
              },
              {
                title: 'Kampanyalı dönemler',
                desc: 'Toplanal takvimindeki özel dönemlerde ekstra indirimli toplu alım fırsatlarını yakalayın.',
                icon: <VerifiedRounded color="primary" />
              },
              {
                title: 'Güvenli tahsilat',
                desc: 'Hedefe ulaşmadan ödeme talep edilmez; iptal durumlarında topluluk üyeleri koruma altındadır.',
                icon: <LocalShippingRounded color="primary" />
              }
            ].map((item) => (
              <Stack direction="row" spacing={2} key={item.title} alignItems="flex-start">
                <Avatar
                  sx={{
                    bgcolor: 'rgba(91,58,230,0.08)',
                    color: 'primary.main',
                    width: 46,
                    height: 46
                  }}
                >
                  {item.icon}
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.5 }}>
                    {item.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {item.desc}
                  </Typography>
                </Box>
              </Stack>
            ))}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Home;
