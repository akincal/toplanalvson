"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductService = void 0;
const database_1 = __importDefault(require("../config/database"));
class ProductService {
    static async getAllProducts(categoryId, search) {
        const client = await database_1.default.connect();
        try {
            let query = `
        SELECT 
          p.*, 
          c.name as category_name,
          COALESCE(active_cart.total_quantity, 0) as current_cart_quantity,
          CASE 
            WHEN p.minimum_order_quantity > 0 THEN LEAST(
              ROUND(
                (COALESCE(active_cart.total_quantity, 0)::decimal / p.minimum_order_quantity::decimal) * 100,
                2
              ),
              100
            )
            ELSE 0
          END as progress_percentage
        FROM products p 
        JOIN categories c ON p.category_id = c.category_id 
        LEFT JOIN (
          SELECT 
            product_id, 
            SUM(current_quantity) as total_quantity
          FROM shared_carts
          WHERE status IN ('active', 'completed')
          GROUP BY product_id
        ) active_cart ON active_cart.product_id = p.product_id
        WHERE 1=1
      `;
            const params = [];
            let paramIndex = 1;
            if (categoryId) {
                query += ` AND p.category_id = $${paramIndex}`;
                params.push(categoryId);
                paramIndex++;
            }
            if (search) {
                query += ` AND (p.name ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex})`;
                params.push(`%${search}%`);
                paramIndex++;
            }
            query += ' ORDER BY p.created_at DESC';
            const result = await client.query(query, params);
            return result.rows;
        }
        finally {
            client.release();
        }
    }
    static async getProductById(productId) {
        const client = await database_1.default.connect();
        try {
            const result = await client.query(`SELECT 
          p.*, 
          c.name as category_name,
          COALESCE(active_cart.total_quantity, 0) as current_cart_quantity,
          CASE 
            WHEN p.minimum_order_quantity > 0 THEN LEAST(
              ROUND(
                (COALESCE(active_cart.total_quantity, 0)::decimal / p.minimum_order_quantity::decimal) * 100,
                2
              ),
              100
            )
            ELSE 0
          END as progress_percentage
         FROM products p 
         JOIN categories c ON p.category_id = c.category_id 
         LEFT JOIN (
           SELECT 
             product_id, 
             SUM(current_quantity) as total_quantity
           FROM shared_carts
           WHERE status IN ('active', 'completed')
           GROUP BY product_id
         ) active_cart ON active_cart.product_id = p.product_id
         WHERE p.product_id = $1`, [productId]);
            return result.rows[0] || null;
        }
        finally {
            client.release();
        }
    }
    static async getAllCategories() {
        const client = await database_1.default.connect();
        try {
            const result = await client.query('SELECT * FROM categories ORDER BY name');
            return result.rows;
        }
        finally {
            client.release();
        }
    }
    static async updateProductImage(productId, imageUrl) {
        const client = await database_1.default.connect();
        try {
            const result = await client.query('UPDATE products SET image_url = $1, updated_at = CURRENT_TIMESTAMP WHERE product_id = $2 RETURNING product_id', [imageUrl, productId]);
            if (result.rowCount === 0) {
                return null;
            }
            return this.getProductById(productId);
        }
        finally {
            client.release();
        }
    }
    static async getProductsWithActiveCarts() {
        const client = await database_1.default.connect();
        try {
            const result = await client.query(`
        SELECT 
          p.*,
          sc.cart_id,
          sc.current_quantity,
          sc.target_quantity,
          sc.status as cart_status,
          sc.expires_at,
          (ROUND((sc.current_quantity::decimal / sc.target_quantity::decimal) * 100, 2))::float as progress_percentage
        FROM products p
        JOIN shared_carts sc ON p.product_id = sc.product_id
        WHERE sc.status = 'active'
        ORDER BY sc.created_at DESC
      `);
            return result.rows;
        }
        finally {
            client.release();
        }
    }
}
exports.ProductService = ProductService;
//# sourceMappingURL=productService.js.map