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
  FormControlLabel,
  Grid,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Paper,
  Skeleton,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import {
  AddCircleOutline,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Star,
  StarBorder
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import { Address, CartWithProduct, User } from '../types';

type AddressFormState = {
  title: string;
  city: string;
  postal_code: string;
  full_address: string;
  is_default: boolean;
};

const EMPTY_TEXT = '-';

const formatDate = (value?: string | Date) => {
  if (!value) {
    return EMPTY_TEXT;
  }
  try {
    return new Date(value).toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return EMPTY_TEXT;
  }
};

const defaultAddressForm: AddressFormState = {
  title: '',
  city: '',
  postal_code: '',
  full_address: '',
  is_default: false
};

const Profile: React.FC = () => {
  const { user, loading, updateStoredUser } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<User | null>(user);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [carts, setCarts] = useState<CartWithProduct[]>([]);
  const [loadingCarts, setLoadingCarts] = useState(true);

  const [personalForm, setPersonalForm] = useState({
    first_name: user?.first_name ?? '',
    last_name: user?.last_name ?? '',
    phone: user?.phone ?? ''
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [addressMode, setAddressMode] = useState<'idle' | 'create' | 'edit'>('idle');
  const [addressForm, setAddressForm] = useState<AddressFormState>(defaultAddressForm);
  const [editingAddressId, setEditingAddressId] = useState<number | null>(null);
  const [savingAddress, setSavingAddress] = useState(false);
  const [addressActionId, setAddressActionId] = useState<number | null>(null);

  const addresses = profile?.addresses ?? [];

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
        setPersonalForm({
          first_name: latest.first_name,
          last_name: latest.last_name,
          phone: latest.phone ?? ''
        });
      } catch {
        if (!isMounted) return;
        setProfile(user);
        setPersonalForm({
          first_name: user.first_name,
          last_name: user.last_name,
          phone: user.phone ?? ''
        });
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
      } catch {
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

  const handlePersonalFieldChange = (field: keyof typeof personalForm) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setPersonalForm((prev) => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleProfileSubmit = async () => {
    if (!profile) {
      return;
    }

    const payload: { first_name?: string; last_name?: string; phone?: string | null } = {};
    const trimmedFirst = personalForm.first_name.trim();
    const trimmedLast = personalForm.last_name.trim();
    const trimmedPhone = personalForm.phone.trim();

    if (trimmedFirst && trimmedFirst !== profile.first_name) {
      payload.first_name = trimmedFirst;
    }
    if (trimmedLast && trimmedLast !== profile.last_name) {
      payload.last_name = trimmedLast;
    }
    const currentPhone = profile.phone ?? '';
    if (trimmedPhone !== currentPhone) {
      payload.phone = trimmedPhone === '' ? null : trimmedPhone;
    }

    if (Object.keys(payload).length === 0) {
      toast('Guncellenecek bilgi bulunmuyor.');
      return;
    }

    try {
      setSavingProfile(true);
      const updated = await apiService.updateProfile(payload);
      setProfile(updated);
      updateStoredUser(updated);
      setPersonalForm({
        first_name: updated.first_name,
        last_name: updated.last_name,
        phone: updated.phone ?? ''
      });
      toast.success('Profil bilgilerin guncellendi.');
    } catch (error: any) {
      const message = error?.response?.data?.error || 'Profil guncellenemedi.';
      toast.error(message);
    } finally {
      setSavingProfile(false);
    }
  };

  const resetAddressForm = () => {
    setAddressForm({
      ...defaultAddressForm,
      is_default: addresses.length === 0
    });
    setEditingAddressId(null);
    setAddressMode('idle');
    setSavingAddress(false);
  };

  const startCreateAddress = () => {
    setAddressMode('create');
    setEditingAddressId(null);
    setAddressForm({
      ...defaultAddressForm,
      is_default: addresses.length === 0
    });
  };

  const startEditAddress = (address: Address) => {
    setAddressMode('edit');
    setEditingAddressId(address.address_id);
    setAddressForm({
      title: address.title,
      city: address.city,
      postal_code: address.postal_code ?? '',
      full_address: address.full_address,
      is_default: address.is_default
    });
  };

  const handleAddressFieldChange = (field: keyof AddressFormState) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = field === 'is_default' ? (event.target as HTMLInputElement).checked : event.target.value;
    setAddressForm((prev) => ({
      ...prev,
      [field]: value as never
    }));
  };

  const applyAddressesUpdate = (addressesList: Address[]) => {
    if (!profile) {
      return;
    }
    const updatedProfile: User = {
      ...profile,
      addresses: addressesList
    };
    setProfile(updatedProfile);
    updateStoredUser(updatedProfile);
  };

  const handleAddressSubmit = async () => {
    if (!profile) {
      return;
    }

    if (
      !addressForm.title.trim() ||
      !addressForm.city.trim() ||
      !addressForm.full_address.trim()
    ) {
      toast.error('Adres basligi, sehir ve adres alanlari zorunludur.');
      return;
    }

    const payload = {
      title: addressForm.title.trim(),
      city: addressForm.city.trim(),
      full_address: addressForm.full_address.trim(),
      postal_code: addressForm.postal_code.trim() || undefined,
      is_default: addressForm.is_default
    };

    try {
      setSavingAddress(true);
      let updatedAddresses: Address[] = [];

      if (addressMode === 'edit' && editingAddressId) {
        updatedAddresses = await apiService.updateAddress(editingAddressId, payload);
        toast.success('Adres guncellendi.');
      } else {
        updatedAddresses = await apiService.createAddress(payload);
        toast.success('Adres eklendi.');
      }

      applyAddressesUpdate(updatedAddresses);
      resetAddressForm();
    } catch (error: any) {
      const message = error?.response?.data?.error || 'Adres kaydedilemedi.';
      toast.error(message);
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (addressId: number) => {
    if (!profile) {
      return;
    }

    try {
      setAddressActionId(addressId);
      const updatedAddresses = await apiService.deleteAddress(addressId);
      applyAddressesUpdate(updatedAddresses);
      toast.success('Adres silindi.');
      if (editingAddressId === addressId) {
        resetAddressForm();
      }
    } catch (error: any) {
      const message = error?.response?.data?.error || 'Adres silinemedi.';
      toast.error(message);
    } finally {
      setAddressActionId(null);
    }
  };

  const handleSetDefaultAddress = async (addressId: number) => {
    if (!profile) {
      return;
    }

    try {
      setAddressActionId(addressId);
      const updatedAddresses = await apiService.setDefaultAddress(addressId);
      applyAddressesUpdate(updatedAddresses);
      toast.success('Varsayilan adres guncellendi.');
    } catch (error: any) {
      const message = error?.response?.data?.error || 'Varsayilan adres guncellenemedi.';
      toast.error(message);
    } finally {
      setAddressActionId(null);
    }
  };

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
            Toplanal profilini gormek icin giris yapmalisin
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Toplanal hesabina giris yaparak toplu alisveris gecmisini, aktif sepetlerini ve kisisel
            bilgilerini tek yerden yonetebilirsin.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
            <Button variant="contained" color="primary" onClick={() => navigate('/login')}>
              Giris Yap
            </Button>
            <Button variant="outlined" color="primary" onClick={() => navigate('/register')}>
              Toplanal&apos;a Katil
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
            <Skeleton variant="rounded" height={320} />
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
          Hesap bilgilerini yonet, toplu alisverislerine yon ver
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600 }}>
          Toplanal profilinde toplu alisveris gecmisini takip edebilir, aktif sepetlerini
          goruntuleyebilir ve hesabina bagli bilgileri guncelleyebilirsin.
        </Typography>
      </Stack>

      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Card sx={{ borderRadius: 8, border: '1px solid rgba(91,58,230,0.1)' }}>
            <CardContent>
              <Stack spacing={3}>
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
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {profile?.first_name} {profile?.last_name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Toplanal toplu alisveris uyelik bilgileri
                    </Typography>
                  </Box>
                </Stack>

                <Divider />

                <Box component="form" noValidate autoComplete="off">
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Isim"
                        value={personalForm.first_name}
                        onChange={handlePersonalFieldChange('first_name')}
                        disabled={savingProfile}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Soyisim"
                        value={personalForm.last_name}
                        onChange={handlePersonalFieldChange('last_name')}
                        disabled={savingProfile}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="E-posta"
                        value={profile?.email ?? ''}
                        InputProps={{ readOnly: true }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Telefon"
                        type="tel"
                        value={personalForm.phone}
                        onChange={handlePersonalFieldChange('phone')}
                        disabled={savingProfile}
                      />
                    </Grid>
                  </Grid>
                </Box>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleProfileSubmit}
                    disabled={savingProfile}
                  >
                    {savingProfile ? 'Kaydediliyor...' : 'Bilgileri Kaydet'}
                  </Button>
                  <Button variant="outlined" onClick={() => navigate('/my-carts')}>
                    Sepetlerimi goruntule
                  </Button>
                </Stack>

                <Divider />

                <Stack spacing={1.2}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Toplanal topluluguna katilma tarihi
                    </Typography>
                    <Typography variant="body1">{formatDate(profile?.created_at)}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Varsayilan adres sayisi
                    </Typography>
                    <Typography variant="body1">
                      {addresses.filter((address) => address.is_default).length || EMPTY_TEXT}
                    </Typography>
                  </Box>
                </Stack>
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
                    Toplanal toplulugu ile ilerleyen sepetler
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
                    Toptan avantaji ile sonuclanan paylasimlar
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card sx={{ borderRadius: 8, border: '1px solid rgba(91,58,230,0.1)' }}>
                <CardContent>
                  <Typography variant="caption" color="text.secondary">
                    Toplam Katki
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {loadingCarts ? <CircularProgress size={24} /> : stats.totalParticipation}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Toplu siparislerde ekledigin toplam adet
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
                sx={{ mb: 3 }}
              >
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    Adreslerim
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Teslimat adreslerini guncelleyebilir, varsayilan adresini belirleyebilirsin.
                  </Typography>
                </Box>
                {addressMode === 'idle' && (
                  <Button
                    variant="text"
                    startIcon={<AddCircleOutline />}
                    onClick={startCreateAddress}
                  >
                    Yeni adres ekle
                  </Button>
                )}
              </Stack>

              {addressMode !== 'idle' && (
                <Box
                  component="form"
                  onSubmit={(event) => {
                    event.preventDefault();
                    handleAddressSubmit();
                  }}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    border: '1px solid rgba(91,58,230,0.15)',
                    mb: 4
                  }}
                >
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Adres basligi"
                        value={addressForm.title}
                        onChange={handleAddressFieldChange('title')}
                        disabled={savingAddress}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Sehir"
                        value={addressForm.city}
                        onChange={handleAddressFieldChange('city')}
                        disabled={savingAddress}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Posta kodu"
                        value={addressForm.postal_code}
                        onChange={handleAddressFieldChange('postal_code')}
                        disabled={savingAddress}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        multiline
                        minRows={3}
                        label="Adres"
                        value={addressForm.full_address}
                        onChange={handleAddressFieldChange('full_address')}
                        disabled={savingAddress}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={addressForm.is_default}
                            onChange={handleAddressFieldChange('is_default')}
                            disabled={savingAddress}
                          />
                        }
                        label="Varsayilan adres olarak isaretle"
                      />
                    </Grid>
                  </Grid>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 3 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={savingAddress}
                    >
                      {savingAddress ? 'Kaydediliyor...' : 'Adres Kaydet'}
                    </Button>
                    <Button variant="outlined" onClick={resetAddressForm} disabled={savingAddress}>
                      Vazgec
                    </Button>
                  </Stack>
                </Box>
              )}

              <Stack spacing={2}>
                {addresses.length === 0 ? (
                  <Box
                    sx={{
                      p: 4,
                      borderRadius: 8,
                      border: '1px dashed rgba(91,58,230,0.2)',
                      textAlign: 'center'
                    }}
                  >
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      Henuz bir adres eklemedin
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                      Ilk adresini ekleyerek siparislerinin hizla teslim edilmesini saglayabilirsin.
                    </Typography>
                    {addressMode === 'idle' && (
                      <Button
                        sx={{ mt: 3 }}
                        variant="contained"
                        onClick={startCreateAddress}
                      >
                        Ilk adresimi ekle
                      </Button>
                    )}
                  </Box>
                ) : (
                  addresses.map((address) => {
                    const isBusy = addressActionId === address.address_id;
                    return (
                      <Paper
                        key={address.address_id}
                        elevation={0}
                        sx={{
                          p: 3,
                          borderRadius: 3,
                          border: address.is_default
                            ? '1px solid rgba(91,58,230,0.4)'
                            : '1px solid rgba(91,58,230,0.12)',
                          background: address.is_default
                            ? 'rgba(91,58,230,0.05)'
                            : 'transparent'
                        }}
                      >
                        <Stack direction="row" justifyContent="space-between" spacing={2}>
                          <Box>
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                {address.title}
                              </Typography>
                              {address.is_default && (
                                <Chip
                                  size="small"
                                  icon={<Star fontSize="small" />}
                                  label="Varsayilan"
                                  color="primary"
                                  sx={{ color: '#fff' }}
                                />
                              )}
                            </Stack>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                              {address.city}
                              {address.postal_code ? `, ${address.postal_code}` : ''}
                            </Typography>
                            <Typography variant="body2">{address.full_address}</Typography>
                          </Box>

                          <Stack direction="row" spacing={1} alignItems="flex-start">
                            {!address.is_default && (
                              <Tooltip title="Varsayilan yap">
                                <span>
                                  <IconButton
                                    color="primary"
                                    onClick={() => handleSetDefaultAddress(address.address_id)}
                                    disabled={isBusy}
                                  >
                                    <StarBorder />
                                  </IconButton>
                                </span>
                              </Tooltip>
                            )}
                            <Tooltip title="Duzenle">
                              <span>
                                <IconButton
                                  onClick={() => startEditAddress(address)}
                                  disabled={isBusy || savingAddress}
                                >
                                  <EditIcon />
                                </IconButton>
                              </span>
                            </Tooltip>
                            <Tooltip title="Sil">
                              <span>
                                <IconButton
                                  color="error"
                                  onClick={() => handleDeleteAddress(address.address_id)}
                                  disabled={isBusy}
                                >
                                  <DeleteIcon />
                                </IconButton>
                              </span>
                            </Tooltip>
                          </Stack>
                        </Stack>
                      </Paper>
                    );
                  })
                )}
              </Stack>
            </CardContent>
          </Card>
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
                    Aktif sepetlerini buradan yonetebilir veya yeni bir sepet baslatabilirsin.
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
                    Henuz bir Toplanal sepetine katilmadin
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                    Urunleri kesfederek ilk sepetine katilabilir veya dostlarinla yeni bir sepet
                    baslatabilirsin.
                  </Typography>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 3 }} justifyContent="center">
                    <Button variant="contained" onClick={() => navigate('/products')}>
                      Urunleri kesfet
                    </Button>
                    <Button variant="outlined" onClick={() => navigate('/my-carts')}>
                      Sepet olustur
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
                                ? 'Tamamlandi'
                                : 'Sure Doldu'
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
                          secondary={`Kisisel katki: ${cart.user_quantity ?? 0} adet | Hedef: ${cart.target_quantity} | Ilerleme: %${cart.progress_percentage.toFixed(1)}`}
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
