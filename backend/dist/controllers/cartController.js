"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CartController = void 0;
const cartService_1 = require("../services/cartService");
class CartController {
    static async addToCart(req, res) {
        try {
            if (!req.user) {
                return res.status(401).json({ success: false, error: 'Unauthorized' });
            }
            const { product_id, quantity } = req.body;
            const userId = req.user.user_id;
            const result = await cartService_1.CartService.addToCart(userId, product_id, quantity);
            const response = {
                success: true,
                data: result,
                message: 'Product added to cart successfully'
            };
            res.status(201).json(response);
        }
        catch (error) {
            const response = {
                success: false,
                error: error instanceof Error ? error.message : 'Failed to add product to cart'
            };
            res.status(400).json(response);
        }
    }
    static async getUserCarts(req, res) {
        try {
            if (!req.user) {
                return res.status(401).json({ success: false, error: 'Unauthorized' });
            }
            const carts = await cartService_1.CartService.getUserCarts(req.user.user_id);
            const response = {
                success: true,
                data: carts
            };
            res.json(response);
        }
        catch (error) {
            const response = {
                success: false,
                error: 'Failed to fetch user carts'
            };
            res.status(500).json(response);
        }
    }
    static async getCartDetails(req, res) {
        try {
            const cartId = parseInt(req.params.cartId);
            const cart = await cartService_1.CartService.getCartDetails(cartId);
            if (!cart) {
                return res.status(404).json({
                    success: false,
                    error: 'Cart not found'
                });
            }
            const response = {
                success: true,
                data: cart
            };
            res.json(response);
        }
        catch (error) {
            const response = {
                success: false,
                error: 'Failed to fetch cart details'
            };
            res.status(500).json(response);
        }
    }
    static async removeFromCart(req, res) {
        try {
            if (!req.user) {
                return res.status(401).json({ success: false, error: 'Unauthorized' });
            }
            const cartId = parseInt(req.params.cartId);
            const userId = req.user.user_id;
            await cartService_1.CartService.removeFromCart(userId, cartId);
            const response = {
                success: true,
                message: 'Removed from cart successfully'
            };
            res.json(response);
        }
        catch (error) {
            const response = {
                success: false,
                error: error instanceof Error ? error.message : 'Failed to remove from cart'
            };
            res.status(400).json(response);
        }
    }
}
exports.CartController = CartController;
//# sourceMappingURL=cartController.js.map