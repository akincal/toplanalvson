import { Product, Category } from '../types';
export declare class ProductService {
    static getAllProducts(categoryId?: number, search?: string): Promise<Product[]>;
    static getProductById(productId: number): Promise<Product | null>;
    static getAllCategories(): Promise<Category[]>;
    static updateProductImage(productId: number, imageUrl: string): Promise<Product | null>;
    static getProductsWithActiveCarts(): Promise<any[]>;
}
//# sourceMappingURL=productService.d.ts.map