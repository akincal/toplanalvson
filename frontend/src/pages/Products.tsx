import React, { useEffect, useState, useCallback } from 'react';
import {
  Container,
  Typography,
  Grid,
  TextField,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Paper,
  Stack,
  Chip,
  Divider,
} from '@mui/material';
import { Product, Category } from '../types';
import apiService from '../services/api';
import ProductCard from '../components/ProductCard';

const Products: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | ''>('');

  const loadCategories = useCallback(async () => {
    try {
      const categoriesData = await apiService.getCategories();
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  }, []);

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      const productsData = await apiService.getProducts(
        selectedCategory || undefined,
        search || undefined
      );
      setProducts(productsData);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, search]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      loadProducts();
    }, 400);

    return () => clearTimeout(delayedSearch);
  }, [loadProducts]);

  return (
    <Container maxWidth="lg">
      <Box
        sx={{
          mb: { xs: 5, md: 7 },
          background:
            'linear-gradient(135deg, rgba(91,58,230,0.18) 0%, rgba(255,184,0,0.12) 100%)',
          borderRadius: 14,
          px: { xs: 3, md: 5 },
          py: { xs: 4, md: 6 },
          border: '1px solid rgba(91,58,230,0.1)',
          boxShadow: '0 20px 40px -25px rgba(63,39,181,0.28)'
        }}
      >
        <Stack spacing={1.5} sx={{ mb: 4 }}>
          <Chip
            label="Toplanal vitrinindeki ürünler"
            color="primary"
            sx={{
              alignSelf: 'flex-start',
              color: '#fff',
              lineHeight: 1.3,
              whiteSpace: 'normal',
              px: 2.5,
              py: 0.75,
              maxWidth: { xs: '100%', sm: 320 }
            }}
          />
          <Typography
            variant="h3"
            sx={{
              fontWeight: 700,
              wordBreak: 'break-word',
              hyphens: 'auto',
              fontSize: { xs: '2.1rem', md: '2.75rem' }
            }}
          >
            Ürünleri keşfet, avantajlı sepete katıl
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ maxWidth: 540, lineHeight: 1.6 }}
          >
            Kategorilere göre filtrele, aradığın ürünü saniyeler içinde bul ve toplulukla aynı sepete
            ekleyerek toptan fiyatların keyfini paylaş.
          </Typography>
        </Stack>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 4 },
            borderRadius: 10,
            border: '1px solid rgba(91,58,230,0.12)',
            backdropFilter: 'blur(8px)',
            backgroundColor: 'rgba(255,255,255,0.92)'
          }}
        >
          <Grid container spacing={3}>
            <Grid item xs={12} md={5}>
              <TextField
                fullWidth
                label="Ürün ara..."
                variant="outlined"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{ sx: { borderRadius: 8 } }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Kategori</InputLabel>
                <Select
                  value={selectedCategory}
                  label="Kategori"
                  onChange={(e) => setSelectedCategory(e.target.value as number | '')}
                  sx={{ borderRadius: 8 }}
                >
                  <MenuItem value="">Tüm Kategoriler</MenuItem>
                  {categories.map((category) => (
                    <MenuItem key={category.category_id} value={category.category_id}>
                      {category.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <Stack
                direction={{ xs: 'row', md: 'column' }}
                spacing={2}
                sx={{ height: '100%', justifyContent: 'center', flexWrap: 'wrap', rowGap: 1.5 }}
              >
                <Chip
                  label={`${products.length} sonuç`}
                  sx={{
                    bgcolor: 'secondary.main',
                    color: 'primary.dark',
                    fontWeight: 600,
                    borderRadius: 999,
                    px: 2,
                    py: 0.75,
                    whiteSpace: 'normal'
                  }}
                />
              </Stack>
            </Grid>
          </Grid>
        </Paper>
      </Box>

      <Stack
        direction="row"
        alignItems="center"
        spacing={2}
        sx={{ mb: 3, flexWrap: 'wrap', rowGap: 1.5 }}
      >
        <Typography
          variant="h5"
          sx={{ fontWeight: 700, wordBreak: 'break-word', hyphens: 'auto' }}
        >
          Sonuçlar
        </Typography>
        <Divider flexItem />
      </Stack>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
          <CircularProgress />
        </Box>
      ) : products.length > 0 ? (
        <Grid container spacing={3}>
          {products.map((product) => (
            <Grid item xs={12} sm={6} md={4} key={product.product_id}>
              <ProductCard product={product} onAddToCart={loadProducts} />
            </Grid>
          ))}
        </Grid>
      ) : (
        <Paper
          sx={{
            mt: 5,
            p: 5,
            textAlign: 'center',
            borderRadius: 12,
            border: '1px dashed rgba(93,62,188,0.2)',
            backgroundColor: 'rgba(93,62,188,0.04)'
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
            Ürün bulunamadı
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Farklı bir arama deneyebilirsin veya tüm kategorilere göz atabilirsin.
          </Typography>
        </Paper>
      )}
    </Container>
  );
};

export default Products;
