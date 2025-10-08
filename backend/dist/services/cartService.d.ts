import { CartWithProduct } from '../types';
export declare class CartService {
    static addToCart(userId: number, productId: number, quantity: number): Promise<{
        cart_id: number;
        participant_id: number;
    }>;
    static getUserCarts(userId: number): Promise<CartWithProduct[]>;
    static getCartDetails(cartId: number): Promise<CartWithProduct | null>;
    static removeFromCart(userId: number, cartId: number): Promise<boolean>;
}
//# sourceMappingURL=cartService.d.ts.map