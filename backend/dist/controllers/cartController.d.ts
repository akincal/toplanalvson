import { Request, Response } from 'express';
export declare class CartController {
    static addToCart(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static getUserCarts(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static getCartDetails(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    static removeFromCart(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
}
//# sourceMappingURL=cartController.d.ts.map