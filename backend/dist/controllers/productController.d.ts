import { Request, Response } from 'express';
export declare class ProductController {
    static getAllProducts(req: Request, res: Response): Promise<void>;
    static getProductById(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static getAllCategories(req: Request, res: Response): Promise<void>;
    static getProductsWithActiveCarts(req: Request, res: Response): Promise<void>;
    static uploadProductImage(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
}
//# sourceMappingURL=productController.d.ts.map