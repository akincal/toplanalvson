import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { ApiResponse, User, Product, Category, CartWithProduct, RegisterData, ProductWithCart, ProductImageUploadResult, ProductInput, ProductUpdateInput } from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    const fallbackBaseUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin.replace(/\/$/, '')}/api`
        : 'http://localhost:3001/api';
    const configuredBaseUrl = (process.env.REACT_APP_API_URL || '').trim();

    let baseURL = configuredBaseUrl || fallbackBaseUrl;

    if (
      typeof window !== 'undefined' &&
      window.location.protocol === 'https:' &&
      /^http:\/\//i.test(baseURL)
    ) {
      try {
        const parsed = new URL(baseURL);
        parsed.protocol = 'https:';
        baseURL = parsed.toString();
      } catch {
        baseURL = baseURL.replace(/^http:/i, 'https:');
      }
    }

    baseURL = baseURL.replace(/\/$/, '');

    this.api = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  private normalizeProduct = (product: any): Product => ({
    ...product,
    regular_price: product.regular_price !== undefined ? Number(product.regular_price) : product.regular_price,
    wholesale_price: product.wholesale_price !== undefined ? Number(product.wholesale_price) : product.wholesale_price,
    minimum_order_quantity: product.minimum_order_quantity !== undefined ? Number(product.minimum_order_quantity) : product.minimum_order_quantity,
    stock_quantity: product.stock_quantity !== undefined ? Number(product.stock_quantity) : product.stock_quantity,
    current_cart_quantity: product.current_cart_quantity !== undefined ? Number(product.current_cart_quantity) : product.current_cart_quantity,
    progress_percentage: product.progress_percentage !== undefined ? Number(product.progress_percentage) : product.progress_percentage,
  });

  private normalizeProductWithCart = (product: any): ProductWithCart => ({
    ...this.normalizeProduct(product),
    cart_id: product.cart_id !== undefined ? Number(product.cart_id) : product.cart_id,
    current_quantity: product.current_quantity !== undefined ? Number(product.current_quantity) : product.current_quantity,
    target_quantity: product.target_quantity !== undefined ? Number(product.target_quantity) : product.target_quantity,
    progress_percentage: product.progress_percentage !== undefined ? Number(product.progress_percentage) : product.progress_percentage,
  });

  private normalizeCartWithProduct = (cart: any): CartWithProduct => ({
    ...cart,
    regular_price: cart.regular_price !== undefined ? Number(cart.regular_price) : cart.regular_price,
    wholesale_price: cart.wholesale_price !== undefined ? Number(cart.wholesale_price) : cart.wholesale_price,
    current_quantity: cart.current_quantity !== undefined ? Number(cart.current_quantity) : cart.current_quantity,
    target_quantity: cart.target_quantity !== undefined ? Number(cart.target_quantity) : cart.target_quantity,
    progress_percentage: cart.progress_percentage !== undefined ? Number(cart.progress_percentage) : cart.progress_percentage,
    user_quantity: cart.user_quantity !== undefined ? Number(cart.user_quantity) : cart.user_quantity,
    participants: cart.participants?.map((participant: any) => ({
      ...participant,
      quantity: Number(participant.quantity),
    })),
    product: cart.product ? this.normalizeProduct(cart.product) : cart.product,
  });

  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const response: AxiosResponse<ApiResponse<{ user: User; token: string }>> = await this.api.post('/auth/login', {
      email,
      password,
    });
    return response.data.data!;
  }

  async register(userData: RegisterData): Promise<{ user: User; token: string }> {
    const response: AxiosResponse<ApiResponse<{ user: User; token: string }>> = await this.api.post('/auth/register', userData);
    return response.data.data!;
  }

  async getProfile(): Promise<User> {
    const response: AxiosResponse<ApiResponse<User>> = await this.api.get('/auth/profile');
    return response.data.data!;
  }

  async getProducts(categoryId?: number, search?: string): Promise<Product[]> {
    const params = new URLSearchParams();
    if (categoryId) params.append('category_id', categoryId.toString());
    if (search) params.append('search', search);

    const response: AxiosResponse<ApiResponse<Product[]>> = await this.api.get(`/products?${params}`);
    return response.data.data?.map(this.normalizeProduct) ?? [];
  }

  async getProduct(id: number): Promise<Product> {
    const response: AxiosResponse<ApiResponse<Product>> = await this.api.get(`/products/${id}`);
    return this.normalizeProduct(response.data.data);
  }

  async getCategories(): Promise<Category[]> {
    const response: AxiosResponse<ApiResponse<Category[]>> = await this.api.get('/products/categories');
    return response.data.data!;
  }

  async createProduct(payload: ProductInput): Promise<Product> {
    const response: AxiosResponse<ApiResponse<Product>> = await this.api.post('/products', payload);
    return this.normalizeProduct(response.data.data);
  }

  async updateProduct(productId: number, payload: ProductUpdateInput): Promise<Product> {
    const response: AxiosResponse<ApiResponse<Product>> = await this.api.put(`/products/${productId}`, payload);
    return this.normalizeProduct(response.data.data);
  }

  async deleteProduct(productId: number): Promise<void> {
    await this.api.delete(`/products/${productId}`);
  }

  async getProductsWithActiveCarts(): Promise<ProductWithCart[]> {
    const response: AxiosResponse<ApiResponse<ProductWithCart[]>> = await this.api.get('/products/with-active-carts');
    return response.data.data?.map(this.normalizeProductWithCart) ?? [];
  }

  async addToCart(productId: number, quantity: number): Promise<{ cart_id: number; participant_id: number }> {
    const response: AxiosResponse<ApiResponse<{ cart_id: number; participant_id: number }>> = await this.api.post('/cart/add', {
      product_id: productId,
      quantity,
    });
    return response.data.data!;
  }

  async getUserCarts(): Promise<CartWithProduct[]> {
    const response: AxiosResponse<ApiResponse<CartWithProduct[]>> = await this.api.get('/cart/my-carts');
    return response.data.data?.map(this.normalizeCartWithProduct) ?? [];
  }

  async getCartDetails(cartId: number): Promise<CartWithProduct> {
    const response: AxiosResponse<ApiResponse<CartWithProduct>> = await this.api.get(`/cart/${cartId}`);
    return this.normalizeCartWithProduct(response.data.data);
  }

  async removeFromCart(cartId: number): Promise<void> {
    await this.api.delete(`/cart/${cartId}`);
  }

  async uploadProductImage(productId: number, file: File): Promise<ProductImageUploadResult> {
    const formData = new FormData();
    formData.append('image', file);

    const response: AxiosResponse<ApiResponse<ProductImageUploadResult>> = await this.api.post(
      `/products/${productId}/image`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    const payload = response.data.data!;
    if (payload.product) {
      return {
        ...payload,
        product: this.normalizeProduct(payload.product),
      };
    }
    return payload;
  }
}

const apiService = new ApiService();

export default apiService;
