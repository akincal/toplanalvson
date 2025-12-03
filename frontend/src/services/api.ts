import axios, { AxiosInstance, AxiosResponse } from 'axios';
import {
  ApiResponse,
  User,
  Product,
  Category,
  CartWithProduct,
  RegisterData,
  ProductWithCart,
  ProductImageUploadResult,
  ProductInput,
  ProductUpdateInput,
  Address,
  AddressInput,
  AddressUpdateInput
} from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    const fallbackBaseUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin.replace(/\/$/, '')}/api`
        : 'http://localhost:3001/api';

    this.api = axios.create({
      baseURL: (process.env.REACT_APP_API_URL || '').trim() || fallbackBaseUrl,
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

  private normalizeAddress = (address: any): Address => ({
    address_id: Number(address.address_id),
    user_id: address.user_id !== undefined ? Number(address.user_id) : undefined,
    title: address.title,
    full_address: address.full_address,
    city: address.city,
    postal_code: address.postal_code ?? undefined,
    is_default: Boolean(address.is_default),
    created_at:
      typeof address.created_at === 'string'
        ? address.created_at
        : new Date(address.created_at).toISOString(),
  });

  private normalizeUser = (user: any): User => ({
    user_id: Number(user.user_id),
    email: user.email,
    first_name: user.first_name,
    last_name: user.last_name,
    phone: user.phone ?? undefined,
    is_admin: Boolean(user.is_admin),
    created_at:
      typeof user.created_at === 'string'
        ? user.created_at
        : new Date(user.created_at).toISOString(),
    updated_at:
      typeof user.updated_at === 'string'
        ? user.updated_at
        : new Date(user.updated_at).toISOString(),
    addresses: Array.isArray(user.addresses)
      ? user.addresses.map(this.normalizeAddress)
      : [],
  });

  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const response: AxiosResponse<ApiResponse<{ user: User; token: string }>> = await this.api.post('/auth/login', {
      email,
      password,
    });
    const payload = response.data.data!;
    return {
      user: this.normalizeUser(payload.user),
      token: payload.token,
    };
  }

  async register(userData: RegisterData): Promise<{ user: User; token: string }> {
    const response: AxiosResponse<ApiResponse<{ user: User; token: string }>> = await this.api.post('/auth/register', userData);
    const payload = response.data.data!;
    return {
      user: this.normalizeUser(payload.user),
      token: payload.token,
    };
  }

  async getProfile(): Promise<User> {
    const response: AxiosResponse<ApiResponse<User>> = await this.api.get('/auth/profile');
    return this.normalizeUser(response.data.data);
  }

  async updateProfile(payload: { first_name?: string; last_name?: string; phone?: string | null }): Promise<User> {
    const response: AxiosResponse<ApiResponse<User>> = await this.api.put('/auth/profile', payload);
    return this.normalizeUser(response.data.data);
  }

  async getUsers(): Promise<User[]> {
    const response: AxiosResponse<ApiResponse<User[]>> = await this.api.get('/auth/users');
    return response.data.data?.map(this.normalizeUser) ?? [];
  }

  async getAddresses(): Promise<Address[]> {
    const response: AxiosResponse<ApiResponse<{ addresses: Address[] }>> = await this.api.get('/addresses');
    const addresses = response.data.data?.addresses ?? [];
    return addresses.map(this.normalizeAddress);
  }

  async createAddress(payload: AddressInput): Promise<Address[]> {
    const response: AxiosResponse<ApiResponse<{ addresses: Address[] }>> = await this.api.post('/addresses', payload);
    const addresses = response.data.data?.addresses ?? [];
    return addresses.map(this.normalizeAddress);
  }

  async updateAddress(addressId: number, payload: AddressUpdateInput): Promise<Address[]> {
    const response: AxiosResponse<ApiResponse<{ addresses: Address[] }>> = await this.api.put(`/addresses/${addressId}`, payload);
    const addresses = response.data.data?.addresses ?? [];
    return addresses.map(this.normalizeAddress);
  }

  async deleteAddress(addressId: number): Promise<Address[]> {
    const response: AxiosResponse<ApiResponse<{ addresses: Address[] }>> = await this.api.delete(`/addresses/${addressId}`);
    const addresses = response.data.data?.addresses ?? [];
    return addresses.map(this.normalizeAddress);
  }

  async setDefaultAddress(addressId: number): Promise<Address[]> {
    const response: AxiosResponse<ApiResponse<{ addresses: Address[] }>> = await this.api.post(`/addresses/${addressId}/default`, {});
    const addresses = response.data.data?.addresses ?? [];
    return addresses.map(this.normalizeAddress);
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
