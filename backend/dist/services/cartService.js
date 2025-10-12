"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CartService = void 0;
const database_1 = __importDefault(require("../config/database"));
class CartService {
    static async addToCart(userId, productId, quantity) {
        const client = await database_1.default.connect();
        try {
            await client.query('BEGIN');
            const product = await client.query('SELECT * FROM products WHERE product_id = $1', [productId]);
            if (product.rows.length === 0) {
                throw new Error('Product not found');
            }
            let activeCart = await client.query('SELECT * FROM shared_carts WHERE product_id = $1 AND status = $2', [productId, 'active']);
            let cartId;
            if (activeCart.rows.length === 0) {
                const newCart = await client.query(`INSERT INTO shared_carts (product_id, target_quantity, expires_at) 
           VALUES ($1, $2, $3) 
           RETURNING cart_id`, [productId, product.rows[0].minimum_order_quantity, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)]);
                cartId = newCart.rows[0].cart_id;
            }
            else {
                cartId = activeCart.rows[0].cart_id;
            }
            const existingParticipant = await client.query('SELECT * FROM cart_participants WHERE cart_id = $1 AND user_id = $2', [cartId, userId]);
            let participantId;
            if (existingParticipant.rows.length > 0) {
                const updatedParticipant = await client.query('UPDATE cart_participants SET quantity = quantity + $1 WHERE cart_id = $2 AND user_id = $3 RETURNING participant_id', [quantity, cartId, userId]);
                participantId = updatedParticipant.rows[0].participant_id;
            }
            else {
                const newParticipant = await client.query('INSERT INTO cart_participants (cart_id, user_id, quantity) VALUES ($1, $2, $3) RETURNING participant_id', [cartId, userId, quantity]);
                participantId = newParticipant.rows[0].participant_id;
            }
            const updatedCart = await client.query('SELECT * FROM shared_carts WHERE cart_id = $1', [cartId]);
            if (updatedCart.rows[0].current_quantity >= updatedCart.rows[0].target_quantity) {
                await client.query('UPDATE shared_carts SET status = $1 WHERE cart_id = $2', ['completed', cartId]);
            }
            await client.query('COMMIT');
            return { cart_id: cartId, participant_id: participantId };
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    static async getUserCarts(userId) {
        const client = await database_1.default.connect();
        try {
            const result = await client.query(`
        SELECT 
          sc.*,
          p.name as product_name,
          p.description as product_description,
          p.regular_price,
          p.wholesale_price,
          p.image_url,
          cp.quantity as user_quantity,
          cp.added_at as user_added_at,
          (ROUND((sc.current_quantity::decimal / sc.target_quantity::decimal) * 100, 2))::float as progress_percentage
        FROM shared_carts sc
        JOIN products p ON sc.product_id = p.product_id
        JOIN cart_participants cp ON sc.cart_id = cp.cart_id
        WHERE cp.user_id = $1
        ORDER BY cp.added_at DESC
      `, [userId]);
            return result.rows;
        }
        finally {
            client.release();
        }
    }
    static async getCartDetails(cartId) {
        const client = await database_1.default.connect();
        try {
            const cartResult = await client.query(`
        SELECT 
          sc.*,
          p.name as product_name,
          p.description as product_description,
          p.category_id,
          p.minimum_order_quantity,
          p.stock_quantity,
          p.regular_price,
          p.wholesale_price,
          p.image_url,
          p.created_at as product_created_at,
          p.updated_at as product_updated_at,
          (ROUND((sc.current_quantity::decimal / sc.target_quantity::decimal) * 100, 2))::float as progress_percentage
        FROM shared_carts sc
        JOIN products p ON sc.product_id = p.product_id
        WHERE sc.cart_id = $1
      `, [cartId]);
            if (cartResult.rows.length === 0) {
                return null;
            }
            const participantsResult = await client.query(`
        SELECT 
          cp.user_id,
          cp.quantity,
          cp.added_at,
          u.first_name,
          u.last_name
        FROM cart_participants cp
        JOIN users u ON cp.user_id = u.user_id
        WHERE cp.cart_id = $1
        ORDER BY cp.added_at
      `, [cartId]);
            const cart = cartResult.rows[0];
            return {
                ...cart,
                image_url: cart.image_url ?? undefined,
                image_base64: undefined,
                image_mime_type: undefined,
                product: {
                    product_id: cart.product_id,
                    name: cart.product_name,
                    description: cart.product_description,
                    category_id: cart.category_id,
                    regular_price: cart.regular_price,
                    wholesale_price: cart.wholesale_price,
                    minimum_order_quantity: cart.minimum_order_quantity,
                    stock_quantity: cart.stock_quantity,
                    image_url: cart.image_url ?? undefined,
                    image_base64: undefined,
                    image_mime_type: undefined,
                    created_at: cart.product_created_at,
                    updated_at: cart.product_updated_at
                },
                participant_count: participantsResult.rows.length,
                participants: participantsResult.rows
            };
        }
        finally {
            client.release();
        }
    }
    static async removeFromCart(userId, cartId) {
        const client = await database_1.default.connect();
        try {
            await client.query('BEGIN');
            const participant = await client.query('SELECT * FROM cart_participants WHERE cart_id = $1 AND user_id = $2', [cartId, userId]);
            if (participant.rows.length === 0) {
                throw new Error('Participant not found in cart');
            }
            await client.query('DELETE FROM cart_participants WHERE cart_id = $1 AND user_id = $2', [cartId, userId]);
            const remainingParticipants = await client.query('SELECT COUNT(*) as count FROM cart_participants WHERE cart_id = $1', [cartId]);
            if (parseInt(remainingParticipants.rows[0].count) === 0) {
                await client.query('DELETE FROM shared_carts WHERE cart_id = $1', [cartId]);
            }
            else {
                const cart = await client.query('SELECT * FROM shared_carts WHERE cart_id = $1', [cartId]);
                if (cart.rows[0].current_quantity < cart.rows[0].target_quantity) {
                    await client.query('UPDATE shared_carts SET status = $1 WHERE cart_id = $2', ['active', cartId]);
                }
            }
            await client.query('COMMIT');
            return true;
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
}
exports.CartService = CartService;
//# sourceMappingURL=cartService.js.map