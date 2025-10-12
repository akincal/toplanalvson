import React, { useEffect, useMemo, useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Grid,
  List,
  ListItem,
  ListItemText,
  Skeleton,
  Stack,
  Typography
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import { CartWithProduct, User } from '../types';

const formatDate = (value?: string | Date) => {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return '—';
  }
};

const Profile: React.FC = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<User | null>(user);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [carts, setCarts] = useState<CartWithProduct[]>([]);
  const [loadingCarts, setLoadingCarts] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadProfile = async () => {
      if (!user) {
        setLoadingProfile(false);
        return;
      }
      try {
        const latest = await apiService.getProfile();
        if (!isMounted) return;
        setProfile(latest);
      } catch (error) {
        if (!isMounted) return;
        setProfile(user);
      } finally {
        if (isMounted) {
          setLoadingProfile(false);
        }
      }
    };
    loadProfile();
    return () => {
      isMounted = false;
    };
  }, [user]);

  useEffect(() => {
    let isMounted = true;
    const loadCarts = async () => {
      if (!user) {
        setLoadingCarts(false);
        return;
      }
      try {
        const data = await apiService.getUserCarts();
        if (!isMounted) return;
        setCarts(data);
      } catch (error) {
        if (isMounted) {
          setCarts([]);
        }
      } finally {
        if (isMounted) {
          setLoadingCarts(false);
        }
      }
    };
    loadCarts();
    return () => {
      isMounted = false;
    };
  }, [user]);

  const stats = useMemo(() => {
    if (!carts.length) {
      return {
        activeCount: 0,
        completedCount: 0,
        totalParticipation: 0
      };
    }
    const activeCount = carts.filter((cart) => cart.status === 'active').length;
    const completedCount = carts.filter((cart) => cart.status === 'completed').length;
    const totalParticipation = carts.reduce((sum, cart) => sum + (cart.user_quantity ?? 0), 0);
    return {
      activeCount,
      completedCount,
      totalParticipation
    };
  }, [carts]);

  if (!loading && !user) {
    return (
      <Container maxWidth="md">
        <Card
          sx={{
            p: { xs: 4, md: 6 },
            borderRadius: 8,
            textAlign: 'center',
            border: '1px solid rgba(91,58,230,0.12)',
            background: 'linear-gradient(135deg, rgba(91,58,230,0.1), rgba(255,184,0,0.08))'
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 1.5 }}>
            Toplanal profilini görüntülemek için giriş yapmalısın
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Toplanal hesabınla giriş yaparak toplu alışveriş geçmişini, aktif sepetlerini ve kişisel
            bilgilerini tek yerden yönetebilirsin.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
            <Button variant="contained" color="primary" onClick={() => navigate('/login')}>
              Giriş Yap
            </Button>
            <Button variant="outlined" color="primary" onClick={() => navigate('/register')}>
              Toplanal&apos;a Katıl
            </Button>
          </Stack>
        </Card>
      </Container>
    );
  }

  if (loading || loadingProfile) {
    return (
      <Container maxWidth="lg">
        <Grid container spacing={3}>
          {[...Array(4)].map((_, index) => (
            <Grid item xs={12} md={index === 0 ? 6 : 3} key={index}>
              <Skeleton variant="rounded" height={180} />
            </Grid>
          ))}
          <Grid item xs={12}>
            <Skeleton variant="rounded" height={280} />
          </Grid>
        </Grid>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Stack spacing={3} sx={{ mb: 4 }}>
        <Chip
          label="Toplanal Profilim"
          color="primary"
          sx={{ alignSelf: 'flex-start', color: '#fff', fontWeight: 600 }}
        />
        <Typography variant="h3" sx={{ fontWeight: 700, wordBreak: 'break-word' }}>
          Hesap bilgilerini yönet, toplu alışverişlerine yön ver
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600 }}>
          Toplanal profilinde toplu alışveriş geçmişini takip edebilir, aktif sepetlerini
          görüntüleyebilir ve hesabına bağlı bilgileri güncelleyebilirsin.
        </Typography>
      </Stack>

      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Card sx={{ borderRadius: 8, border: '1px solid rgba(91,58,230,0.1)' }}>
            <CardContent>
              <Stack spacing={2}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar
                    sx={{
                      bgcolor: 'primary.main',
                      color: '#fff',
                      width: 64,
                      height: 64,
                      fontSize: 28,
                      fontWeight: 600
                    }}
                  >
                    {profile?.first_name?.[0]?.toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                      {profile?.first_name} {profile?.last_name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Toplanal toplu alışveriş üyesi
                    </Typography>
                  </Box>
                </Stack>

                <Divider />

                <Stack spacing={1.5}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      E-posta
                    </Typography>
                    <Typography variant="body1">{profile?.email}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Telefon
                    </Typography>
                    <Typography variant="body1">{profile?.phone || '—'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Toplanal topluluğuna katılma tarihi
                    </Typography>
                    <Typography variant="body1">{formatDate(profile?.created_at)}</Typography>
                  </Box>
                </Stack>

                <Button
                  variant="outlined"
                  color="primary"
                  sx={{ alignSelf: 'flex-start' }}
                  onClick={() => navigate('/my-carts')}
                >
                  Sepetlerimi görüntüle
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={7}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={4}>
              <Card sx={{ borderRadius: 8, border: '1px solid rgba(91,58,230,0.1)' }}>
                <CardContent>
                  <Typography variant="caption" color="text.secondary">
                    Aktif Sepetler
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {loadingCarts ? <CircularProgress size={24} /> : stats.activeCount}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Toplanal topluluğuyla ilerleyen sepetler
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card sx={{ borderRadius: 8, border: '1px solid rgba(91,58,230,0.1)' }}>
                <CardContent>
                  <Typography variant="caption" color="text.secondary">
                    Tamamlanan Sepetler
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {loadingCarts ? <CircularProgress size={24} /> : stats.completedCount}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Toptan avantajıyla sonuçlanan paylaşımlar
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card sx={{ borderRadius: 8, border: '1px solid rgba(91,58,230,0.1)' }}>
                <CardContent>
                  <Typography variant="caption" color="text.secondary">
                    Toplam Katkı
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {loadingCarts ? <CircularProgress size={24} /> : stats.totalParticipation}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Toplu siparişlere eklediğin toplam adet
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>

        <Grid item xs={12}>
          <Card sx={{ borderRadius: 8, border: '1px solid rgba(91,58,230,0.1)' }}>
            <CardContent sx={{ p: { xs: 3, md: 4 } }}>
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                justifyContent="space-between"
                spacing={2}
                sx={{ mb: 2 }}
              >
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    Son Toplanal Sepetlerin
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Aktif sepetlerini buradan yönetebilir veya yeni bir sepet başlatabilirsin.
                  </Typography>
                </Box>
                <Button variant="contained" color="primary" onClick={() => navigate('/my-carts')}>
                  Sepetlerime git
                </Button>
              </Stack>

              <Divider sx={{ mb: 2 }} />

              {loadingCarts ? (
                <Stack spacing={2}>
                  <Skeleton variant="rounded" height={72} />
                  <Skeleton variant="rounded" height={72} />
                  <Skeleton variant="rounded" height={72} />
                </Stack>
              ) : carts.length === 0 ? (
                <Box
                  sx={{
                    p: 4,
                    borderRadius: 8,
                    border: '1px dashed rgba(91,58,230,0.2)',
                    textAlign: 'center'
                  }}
                >
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    Henüz bir Toplanal sepetine katılmadın
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                    Ürünleri keşfederek ilk sepetine katılabilir veya dostlarınla yeni bir sepet
                    başlatabilirsin.
                  </Typography>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 3 }} justifyContent="center">
                    <Button variant="contained" onClick={() => navigate('/products')}>
                      Ürünleri keşfet
                    </Button>
                    <Button variant="outlined" onClick={() => navigate('/my-carts')}>
                      Sepet oluştur
                    </Button>
                  </Stack>
                </Box>
              ) : (
                <List disablePadding>
                  {carts.slice(0, 5).map((cart) => (
                    <React.Fragment key={cart.cart_id}>
                      <ListItem
                        sx={{
                          px: 0,
                          alignItems: 'flex-start',
                          py: 2
                        }}
                        secondaryAction={
                          <Chip
                            label={
                              cart.status === 'active'
                                ? 'Aktif'
                                : cart.status === 'completed'
                                ? 'Tamamlandı'
                                : 'Süre Doldu'
                            }
                            color={
                              cart.status === 'active'
                                ? 'primary'
                                : cart.status === 'completed'
                                ? 'success'
                                : 'default'
                            }
                            variant="outlined"
                          />
                        }
                      >
                        <ListItemText
                          primaryTypographyProps={{ variant: 'subtitle1', fontWeight: 600 }}
                          secondaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                          primary={cart.product_name}
                          secondary={`Katkın: ${cart.user_quantity} adet • Hedef: ${cart.target_quantity} • İlerleme: %${cart.progress_percentage.toFixed(
                            1
                          )}`}
                        />
                      </ListItem>
                      <Divider component="li" />
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Profile;
