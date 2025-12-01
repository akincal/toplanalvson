import React, { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import { Add, Delete, Edit, Image as ImageIcon, Refresh } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import { Category, Product, ProductInput, User } from '../types';
import Select, { SelectChangeEvent } from '@mui/material/Select';

type ProductFormState = {
  name: string;
  description: string;
  category_id: string;
  regular_price: string;
  wholesale_price: string;
  minimum_order_quantity: string;
  stock_quantity: string;
};

const emptyFormState: ProductFormState = {
  name: '',
  description: '',
  category_id: '',
  regular_price: '',
  wholesale_price: '',
  minimum_order_quantity: '',
  stock_quantity: ''
};

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(value);
};

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [formState, setFormState] = useState<ProductFormState>(emptyFormState);
  const [formImage, setFormImage] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [editFormState, setEditFormState] = useState<ProductFormState>(emptyFormState);
  const [editImage, setEditImage] = useState<File | null>(null);
  const [editSubmitting, setEditSubmitting] = useState(false);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!user || !user.is_admin) {
      toast.error('Bu sayfaya erişmek için yönetici olmalısınız.');
      navigate('/', { replace: true });
      return;
    }

    const loadInitialData = async () => {
      try {
        setLoadingProducts(true);
        setLoadingUsers(true);
        const [productList, categoryList, userList] = await Promise.all([
          apiService.getProducts(),
          apiService.getCategories(),
          apiService.getUsers()
        ]);
        setProducts(productList);
        setCategories(categoryList);
        setUsers(userList);
      } catch (error) {
        console.error('Failed to load admin data:', error);
        toast.error('Veriler yüklenirken bir hata oluştu.');
      } finally {
        setLoadingProducts(false);
        setLoadingUsers(false);
      }
    };

    loadInitialData();
  }, [authLoading, user, navigate]);

  const categoryOptions = useMemo(() => categories.map((category) => ({
    value: String(category.category_id),
    label: category.name
  })), [categories]);

  const handleFormChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSelectChange = (event: SelectChangeEvent<string>) => {
    const name = event.target.name as keyof ProductFormState;
    setFormState((prev) => ({ ...prev, [name]: event.target.value }));
  };

  const validateFormState = (state: ProductFormState) => {
    if (!state.name.trim()) {
      toast.error('Ürün adı zorunludur.');
      return false;
    }
    if (!state.category_id) {
      toast.error('Bir kategori seçmelisiniz.');
      return false;
    }
    if (!state.regular_price || Number.isNaN(parseFloat(state.regular_price))) {
      toast.error('Geçerli bir normal fiyat girin.');
      return false;
    }
    if (!state.wholesale_price || Number.isNaN(parseFloat(state.wholesale_price))) {
      toast.error('Geçerli bir toptan fiyat girin.');
      return false;
    }
    if (!state.minimum_order_quantity || Number.isNaN(parseInt(state.minimum_order_quantity, 10))) {
      toast.error('Geçerli bir minimum sipariş adedi girin.');
      return false;
    }
    if (!state.stock_quantity || Number.isNaN(parseInt(state.stock_quantity, 10))) {
      toast.error('Geçerli bir stok adedi girin.');
      return false;
    }
    return true;
  };

  const toProductInput = (state: ProductFormState): ProductInput => ({
    name: state.name.trim(),
    description: state.description.trim() ? state.description.trim() : undefined,
    category_id: Number(state.category_id),
    regular_price: parseFloat(state.regular_price),
    wholesale_price: parseFloat(state.wholesale_price),
    minimum_order_quantity: parseInt(state.minimum_order_quantity, 10),
    stock_quantity: parseInt(state.stock_quantity, 10)
  });

  const handleCreateProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateFormState(formState)) {
      return;
    }

    setSubmitting(true);
    try {
      const payload = toProductInput(formState);
      const newProduct = await apiService.createProduct(payload);

      let updatedProduct = newProduct;

      if (formImage) {
        const uploadResult = await apiService.uploadProductImage(newProduct.product_id, formImage);
        updatedProduct = uploadResult.product;
      }

      setProducts((prev) => [updatedProduct, ...prev]);
      setFormState(emptyFormState);
      setFormImage(null);
      toast.success('Ürün başarıyla eklendi.');
    } catch (error) {
      console.error('Create product failed:', error);
      toast.error('Ürün eklenirken bir hata oluştu.');
    } finally {
      setSubmitting(false);
    }
  };

  const openEditDialog = (product: Product) => {
    setEditProduct(product);
    setEditFormState({
      name: product.name,
      description: product.description || '',
      category_id: String(product.category_id),
      regular_price: String(product.regular_price),
      wholesale_price: String(product.wholesale_price),
      minimum_order_quantity: String(product.minimum_order_quantity),
      stock_quantity: String(product.stock_quantity)
    });
    setEditImage(null);
  };

  const handleEditFormChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setEditFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSelectChange = (event: SelectChangeEvent<string>) => {
    const name = event.target.name as keyof ProductFormState;
    setEditFormState((prev) => ({ ...prev, [name]: event.target.value }));
  };

  const handleUpdateProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editProduct) {
      return;
    }
    if (!validateFormState(editFormState)) {
      return;
    }

    setEditSubmitting(true);
    try {
      const payload = toProductInput(editFormState);
      const updated = await apiService.updateProduct(editProduct.product_id, payload);

      let finalProduct = updated;
      if (editImage) {
        const uploadResult = await apiService.uploadProductImage(updated.product_id, editImage);
        finalProduct = uploadResult.product;
      }

      setProducts((prev) =>
        prev.map((item) => (item.product_id === finalProduct.product_id ? finalProduct : item))
      );
      toast.success('Ürün güncellendi.');
      setEditProduct(null);
      setEditImage(null);
    } catch (error) {
      console.error('Update product failed:', error);
      toast.error('Ürün güncellenirken bir hata oluştu.');
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDeleteProduct = async (productId: number) => {
    if (!window.confirm('Bu ürünü silmek istediğinize emin misiniz?')) {
      return;
    }
    try {
      await apiService.deleteProduct(productId);
      setProducts((prev) => prev.filter((product) => product.product_id !== productId));
      toast.success('Ürün silindi.');
    } catch (error: any) {
      console.error('Delete product failed:', error);
      const backendMessage = error?.response?.data?.error;
      toast.error(backendMessage || 'Ürün silinemedi.');
    }
  };

  const handleInlineImageUpload = async (
    productId: number,
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    try {
      const result = await apiService.uploadProductImage(productId, file);
      const updatedProduct = result.product;
      setProducts((prev) =>
        prev.map((product) => (product.product_id === productId ? updatedProduct : product))
      );
      toast.success('Ürün görseli güncellendi.');
    } catch (error) {
      console.error('Inline image update failed:', error);
      toast.error('Görsel yüklenirken hata oluştu.');
    }
  };

  const refreshUsers = async () => {
    try {
      setLoadingUsers(true);
      const refreshedUsers = await apiService.getUsers();
      setUsers(refreshedUsers);
      toast.success('Kullanıcı listesi yenilendi.');
    } catch (error) {
      console.error('Refresh users failed:', error);
      toast.error('Kullanıcılar yenilenirken hata oluştu.');
    } finally {
      setLoadingUsers(false);
    }
  };

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString('tr-TR', { year: 'numeric', month: 'short', day: 'numeric' });

  if (authLoading || !user) {
    return (
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Stack alignItems="center" spacing={2}>
          <CircularProgress />
          <Typography>Yönetici bilgisi yükleniyor...</Typography>
        </Stack>
      </Container>
    );
  }

  if (!user.is_admin) {
    return null;
  }

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Yönetici Paneli
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Ürünleri yönetin, stokları güncelleyin ve görselleri yükleyin.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={async () => {
            try {
              setLoadingProducts(true);
              const refreshedProducts = await apiService.getProducts();
              setProducts(refreshedProducts);
              toast.success('Ürün listesi yenilendi.');
            } catch (error) {
              console.error('Refresh products failed:', error);
              toast.error('Ürünler yenilenirken hata oluştu.');
            } finally {
              setLoadingProducts(false);
            }
          }}
        >
          Yenile
        </Button>
      </Stack>

      <Grid container spacing={4}>
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              borderRadius: 4,
              boxShadow: '0 20px 45px -30px rgba(31, 31, 61, 0.4)'
            }}
          >
            <CardHeader
              avatar={<Add color="primary" />}
              title="Yeni Ürün Ekle"
              subheader="Temel bilgileri doldurun ve isteğe bağlı olarak görsel yükleyin."
            />
            <CardContent>
              <Box component="form" onSubmit={handleCreateProduct} noValidate>
                <Stack spacing={2}>
                  <TextField
                    label="Ürün Adı"
                    name="name"
                    value={formState.name}
                    onChange={handleFormChange}
                    required
                    fullWidth
                  />
                  <TextField
                    label="Açıklama"
                    name="description"
                    value={formState.description}
                    onChange={handleFormChange}
                    multiline
                    minRows={3}
                    fullWidth
                  />
                  <FormControl fullWidth required>
                    <InputLabel id="create-category-label">Kategori</InputLabel>
                    <Select
                      labelId="create-category-label"
                      label="Kategori"
                      name="category_id"
                      value={formState.category_id}
                      onChange={handleFormSelectChange}
                    >
                      {categoryOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                      label="Normal Fiyat"
                      name="regular_price"
                      value={formState.regular_price}
                      onChange={handleFormChange}
                      required
                      fullWidth
                      type="number"
                      inputProps={{ min: 0, step: '0.01' }}
                    />
                    <TextField
                      label="Toptan Fiyat"
                      name="wholesale_price"
                      value={formState.wholesale_price}
                      onChange={handleFormChange}
                      required
                      fullWidth
                      type="number"
                      inputProps={{ min: 0, step: '0.01' }}
                    />
                  </Stack>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                      label="Minimum Sipariş"
                      name="minimum_order_quantity"
                      value={formState.minimum_order_quantity}
                      onChange={handleFormChange}
                      required
                      fullWidth
                      type="number"
                      inputProps={{ min: 1 }}
                    />
                    <TextField
                      label="Stok"
                      name="stock_quantity"
                      value={formState.stock_quantity}
                      onChange={handleFormChange}
                      required
                      fullWidth
                      type="number"
                      inputProps={{ min: 0 }}
                    />
                  </Stack>
                  <Button variant="outlined" component="label" startIcon={<ImageIcon />}>
                    Görsel Seç
                    <input
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={(event) => {
                        const file = event.target.files?.[0] || null;
                        setFormImage(file);
                      }}
                    />
                  </Button>
                  {formImage && (
                    <Typography variant="body2" color="text.secondary">
                      Seçilen dosya: {formImage.name}
                    </Typography>
                  )}
                  <Button type="submit" variant="contained" disabled={submitting}>
                    {submitting ? 'Kaydediliyor...' : 'Ürünü Ekle'}
                  </Button>
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card
            sx={{
              borderRadius: 4,
              boxShadow: '0 20px 45px -30px rgba(31, 31, 61, 0.4)',
              overflow: 'hidden'
            }}
          >
            <CardHeader title="Mevcut Ürünler" subheader="Ürünleri güncelleyin veya silin." />
            {loadingProducts && (
              <Box sx={{ py: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CircularProgress size={32} />
              </Box>
            )}
            {!loadingProducts && (
              <>
                <Divider />
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Görsel</TableCell>
                      <TableCell>Ürün</TableCell>
                      <TableCell>Fiyatlar</TableCell>
                      <TableCell>Stok</TableCell>
                      <TableCell align="right">İşlemler</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {products.map((product) => (
                      <TableRow key={product.product_id} hover>
                        <TableCell>
                          <Avatar
                            variant="rounded"
                            src={
                              product.image_url
                                ? product.image_url
                                : product.image_base64
                                  ? `data:${product.image_mime_type || 'image/jpeg'};base64,${product.image_base64}`
                                  : undefined
                            }
                            sx={{ width: 64, height: 64, borderRadius: 2 }}
                          >
                            {product.name.charAt(0)}
                          </Avatar>
                        </TableCell>
                        <TableCell>
                          <Stack spacing={0.5}>
                            <Typography sx={{ fontWeight: 600 }}>{product.name}</Typography>
                            <Typography variant="body2" color="text.secondary">
                              {product.category_name || 'Kategori yok'}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Stack spacing={0.5}>
                            <Typography variant="body2">
                              Normal: {formatCurrency(product.regular_price)}
                            </Typography>
                            <Typography variant="body2" color="primary">
                              Toptan: {formatCurrency(product.wholesale_price)}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Stack spacing={0.5}>
                            <Typography variant="body2">
                              Stok: {product.stock_quantity.toLocaleString('tr-TR')}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Minimum: {product.minimum_order_quantity.toLocaleString('tr-TR')}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={1} justifyContent="flex-end">
                            <Button
                              size="small"
                              variant="outlined"
                              component="label"
                              startIcon={<ImageIcon />}
                            >
                              Görsel
                              <input
                                type="file"
                                hidden
                                accept="image/*"
                                onChange={(event) => handleInlineImageUpload(product.product_id, event)}
                              />
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<Edit />}
                              onClick={() => openEditDialog(product)}
                            >
                              Düzenle
                            </Button>
                            <Button
                              size="small"
                              color="error"
                              variant="outlined"
                              startIcon={<Delete />}
                              onClick={() => handleDeleteProduct(product.product_id)}
                            >
                              Sil
                            </Button>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                    {products.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5}>
                          <Box sx={{ py: 4, textAlign: 'center' }}>
                            <Typography color="text.secondary">
                              Henüz ürün bulunmuyor. Soldan yeni ürün ekleyebilirsiniz.
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </>
            )}
          </Card>
        </Grid>
      </Grid>

      <Box sx={{ mt: 4 }}>
        <Card
          sx={{
            borderRadius: 4,
            boxShadow: '0 20px 45px -30px rgba(31, 31, 61, 0.4)',
            overflow: 'hidden'
          }}
        >
          <CardHeader
            title="Kullanıcılar"
            subheader="Sistemdeki kullanıcıları görüntüleyin."
            action={
              <Button
                variant="outlined"
                startIcon={<Refresh />}
                onClick={refreshUsers}
                disabled={loadingUsers}
              >
                Yenile
              </Button>
            }
          />

          {loadingUsers && (
            <Box sx={{ py: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CircularProgress size={32} />
            </Box>
          )}

          {!loadingUsers && (
            <>
              <Divider />
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Ad Soyad</TableCell>
                    <TableCell>E-posta</TableCell>
                    <TableCell>Telefon</TableCell>
                    <TableCell>Rol</TableCell>
                    <TableCell>Kayıt</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((item) => (
                    <TableRow key={item.user_id} hover>
                      <TableCell>
                        <Stack spacing={0.5}>
                          <Typography sx={{ fontWeight: 600 }}>
                            {item.first_name} {item.last_name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {item.addresses?.length ? `${item.addresses.length} adres` : 'Adres yok'}
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>{item.email}</TableCell>
                      <TableCell>{item.phone || '-'}</TableCell>
                      <TableCell>
                        <Chip
                          label={item.is_admin ? 'Admin' : 'Kullanıcı'}
                          color={item.is_admin ? 'success' : 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{formatDate(item.created_at)}</Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                  {users.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5}>
                        <Box sx={{ py: 4, textAlign: 'center' }}>
                          <Typography color="text.secondary">Henüz kullanıcı bulunmuyor.</Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </>
          )}
        </Card>
      </Box>

      <Dialog
        open={Boolean(editProduct)}
        onClose={() => {
          if (!editSubmitting) {
            setEditProduct(null);
            setEditImage(null);
          }
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Ürünü Düzenle</DialogTitle>
        <Box component="form" onSubmit={handleUpdateProduct} noValidate>
          <DialogContent dividers>
            <Stack spacing={2}>
              <TextField
                label="Ürün Adı"
                name="name"
                value={editFormState.name}
                onChange={handleEditFormChange}
                required
                fullWidth
              />
              <TextField
                label="Açıklama"
                name="description"
                value={editFormState.description}
                onChange={handleEditFormChange}
                multiline
                minRows={3}
                fullWidth
              />
              <FormControl fullWidth required>
                <InputLabel id="edit-category-label">Kategori</InputLabel>
                <Select
                  labelId="edit-category-label"
                  label="Kategori"
                  name="category_id"
                  value={editFormState.category_id}
                  onChange={handleEditSelectChange}
                >
                  {categoryOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="Normal Fiyat"
                  name="regular_price"
                  value={editFormState.regular_price}
                  onChange={handleEditFormChange}
                  required
                  fullWidth
                  type="number"
                  inputProps={{ min: 0, step: '0.01' }}
                />
                <TextField
                  label="Toptan Fiyat"
                  name="wholesale_price"
                  value={editFormState.wholesale_price}
                  onChange={handleEditFormChange}
                  required
                  fullWidth
                  type="number"
                  inputProps={{ min: 0, step: '0.01' }}
                />
              </Stack>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="Minimum Sipariş"
                  name="minimum_order_quantity"
                  value={editFormState.minimum_order_quantity}
                  onChange={handleEditFormChange}
                  required
                  fullWidth
                  type="number"
                  inputProps={{ min: 1 }}
                />
                <TextField
                  label="Stok"
                  name="stock_quantity"
                  value={editFormState.stock_quantity}
                  onChange={handleEditFormChange}
                  required
                  fullWidth
                  type="number"
                  inputProps={{ min: 0 }}
                />
              </Stack>
              <Button variant="outlined" component="label" startIcon={<ImageIcon />}>
                Yeni Görsel Seç
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(event) => {
                    const file = event.target.files?.[0] || null;
                    setEditImage(file);
                  }}
                />
              </Button>
              {editImage && (
                <Typography variant="body2" color="text.secondary">
                  Seçilen dosya: {editImage.name}
                </Typography>
              )}
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button
              onClick={() => {
                if (!editSubmitting) {
                  setEditProduct(null);
                  setEditImage(null);
                }
              }}
              disabled={editSubmitting}
            >
              İptal
            </Button>
            <Button type="submit" variant="contained" disabled={editSubmitting}>
              {editSubmitting ? 'Kaydediliyor...' : 'Güncelle'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Container>
  );
};

export default AdminDashboard;
