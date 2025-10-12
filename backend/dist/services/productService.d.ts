import { Product, Category } from '../types';
export declare class ProductService {
    private static mapProduct;
    static getAllProducts(categoryId?: number, search?: string): Promise<Product[]>;
    static getProductById(productId: number): Promise<Product | null>;
    static getAllCategories(): Promise<Category[]>;
    static createProduct(data: {
        name: string;
        description?: string;
        category_id: number;
        regular_price: number;
        wholesale_price: number;
        minimum_order_quantity: number;
        stock_quantity: number;
    }): Promise<Product>;
    static updateProduct(productId: number, data: Partial<{
        name: string;
        description?: string;
        category_id: number;
        regular_price: number;
        wholesale_price: number;
        minimum_order_quantity: number;
        stock_quantity: number;
    }>): Promise<Product | null>;
    static deleteProduct(productId: number): Promise<boolean>;
    static updateProductImage(productId: number, imageBuffer: Buffer, mimeType: string, originalName?: string): Promise<Product | null>;
    static getProductsWithActiveCarts(): Promise<any[]>;
}
//# sourceMappingURL=productService.d.ts.map