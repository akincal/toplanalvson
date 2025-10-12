"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductService = void 0;
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
const crypto_1 = __importDefault(require("crypto"));
const database_1 = __importDefault(require("../config/database"));
const cloudflareService_1 = require("./cloudflareService");
const resolveUploadsDirectory = () => {
    const customDir = process.env.LOCAL_UPLOADS_DIR;
    if (customDir) {
        return path_1.default.resolve(customDir);
    }
    return path_1.default.resolve(process.cwd(), 'uploads');
};
const uploadsDirectory = resolveUploadsDirectory();
const ensureUploadsDirectoryExists = async () => {
    await fs_1.promises.mkdir(uploadsDirectory, { recursive: true });
};
const fileExtensionFromMime = (mimeType, originalName) => {
    if (originalName) {
        const extFromName = path_1.default.extname(originalName);
        if (extFromName) {
            return extFromName;
        }
    }
    const map = {
        'image/jpeg': '.jpg',
        'image/png': '.png',
        'image/webp': '.webp',
        'image/gif': '.gif',
        'image/svg+xml': '.svg',
        'image/avif': '.avif',
        'image/heic': '.heic'
    };
    return map[mimeType.toLowerCase()] || '';
};
const generateLocalFilename = (mimeType, originalName) => {
    const uniqueId = crypto_1.default.randomBytes(16).toString('hex');
    const extension = fileExtensionFromMime(mimeType, originalName) || '.bin';
    return `${Date.now()}-${uniqueId}${extension}`;
};
const extractLocalFilename = (url) => {
    try {
        const parsed = new URL(url);
        const match = parsed.pathname.match(/^\/uploads\/(.+)$/);
        return match ? match[1] : null;
    }
    catch {
        const trimmed = url.replace(/^\//, '');
        if (trimmed.startsWith('uploads/')) {
            return trimmed.slice('uploads/'.length);
        }
        return null;
    }
};
const deleteLocalImageIfExists = async (url) => {
    if (!url) {
        return;
    }
    const filename = extractLocalFilename(url);
    if (!filename) {
        return;
    }
    const filePath = path_1.default.join(uploadsDirectory, filename);
    try {
        await fs_1.promises.unlink(filePath);
    }
    catch (error) {
        if (error && error.code === 'ENOENT') {
            return;
        }
        console.warn(`Failed to remove old image file ${filePath}:`, error);
    }
};
const normalizeImageUrlForResponse = (url) => {
    if (!url) {
        return undefined;
    }
    try {
        const parsed = new URL(url);
        if (parsed.pathname.startsWith('/uploads/')) {
            return `${parsed.pathname}${parsed.search}${parsed.hash}`;
        }
    }
    catch {
    }
    if (url.startsWith('/uploads/')) {
        return url;
    }
    return url;
};
const baseProductSelection = `
  p.product_id,
  p.name,
  p.description,
  p.category_id,
  p.regular_price,
  p.wholesale_price,
  p.minimum_order_quantity,
  p.stock_quantity,
  p.image_url,
  p.created_at,
  p.updated_at
`;
class ProductService {
    static mapProduct(row) {
        const { image_url, image_base64, image_mime_type, ...rest } = row;
        return {
            ...rest,
            image_url: normalizeImageUrlForResponse(image_url),
            image_base64: image_base64 ?? undefined,
            image_mime_type: image_mime_type ?? undefined
        };
    }
    static async getAllProducts(categoryId, search) {
        const client = await database_1.default.connect();
        try {
            let query = `
        SELECT 
          ${baseProductSelection},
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
            return result.rows.map((row) => this.mapProduct(row));
        }
        finally {
            client.release();
        }
    }
    static async getProductById(productId) {
        const client = await database_1.default.connect();
        try {
            const result = await client.query(`SELECT 
          ${baseProductSelection},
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
            const row = result.rows[0];
            return row ? this.mapProduct(row) : null;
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
    static async createProduct(data) {
        const client = await database_1.default.connect();
        try {
            const result = await client.query(`INSERT INTO products 
          (name, description, category_id, regular_price, wholesale_price, minimum_order_quantity, stock_quantity) 
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING product_id`, [
                data.name,
                data.description ?? null,
                data.category_id,
                data.regular_price,
                data.wholesale_price,
                data.minimum_order_quantity,
                data.stock_quantity
            ]);
            const productId = result.rows[0].product_id;
            const product = await this.getProductById(productId);
            if (!product) {
                throw new Error('Failed to load newly created product');
            }
            return product;
        }
        finally {
            client.release();
        }
    }
    static async updateProduct(productId, data) {
        const client = await database_1.default.connect();
        try {
            const fields = [];
            const values = [];
            let index = 1;
            if (data.name !== undefined) {
                fields.push(`name = $${index++}`);
                values.push(data.name);
            }
            if (data.description !== undefined) {
                fields.push(`description = $${index++}`);
                values.push(data.description ?? null);
            }
            if (data.category_id !== undefined) {
                fields.push(`category_id = $${index++}`);
                values.push(data.category_id);
            }
            if (data.regular_price !== undefined) {
                fields.push(`regular_price = $${index++}`);
                values.push(data.regular_price);
            }
            if (data.wholesale_price !== undefined) {
                fields.push(`wholesale_price = $${index++}`);
                values.push(data.wholesale_price);
            }
            if (data.minimum_order_quantity !== undefined) {
                fields.push(`minimum_order_quantity = $${index++}`);
                values.push(data.minimum_order_quantity);
            }
            if (data.stock_quantity !== undefined) {
                fields.push(`stock_quantity = $${index++}`);
                values.push(data.stock_quantity);
            }
            if (fields.length === 0) {
                return this.getProductById(productId);
            }
            fields.push(`updated_at = CURRENT_TIMESTAMP`);
            const result = await client.query(`UPDATE products SET ${fields.join(', ')} WHERE product_id = $${index} RETURNING product_id`, [...values, productId]);
            const rowCount = result.rowCount ?? 0;
            if (rowCount === 0) {
                return null;
            }
            return this.getProductById(productId);
        }
        finally {
            client.release();
        }
    }
    static async deleteProduct(productId) {
        const client = await database_1.default.connect();
        try {
            const result = await client.query('DELETE FROM products WHERE product_id = $1', [productId]);
            return (result.rowCount ?? 0) > 0;
        }
        finally {
            client.release();
        }
    }
    static async updateProductImage(productId, imageBuffer, mimeType, originalName) {
        const client = await database_1.default.connect();
        try {
            const existingProduct = await this.getProductById(productId);
            let imageUrl;
            let newlyStoredLocalFile = null;
            const storeLocally = async () => {
                await ensureUploadsDirectoryExists();
                const filename = generateLocalFilename(mimeType, originalName);
                const filePath = path_1.default.join(uploadsDirectory, filename);
                await fs_1.promises.writeFile(filePath, imageBuffer);
                newlyStoredLocalFile = filename;
                return `/uploads/${filename}`;
            };
            try {
                if (cloudflareService_1.CloudflareStorage.isConfigured()) {
                    const { url } = await cloudflareService_1.CloudflareStorage.uploadProductImage(productId, imageBuffer, mimeType, originalName);
                    imageUrl = url;
                }
                else {
                    imageUrl = await storeLocally();
                }
            }
            catch (storageError) {
                console.error('Image upload to external storage failed, using local storage instead:', storageError);
                imageUrl = await storeLocally();
            }
            const result = await client.query('UPDATE products SET image_url = $1, updated_at = CURRENT_TIMESTAMP WHERE product_id = $2 RETURNING product_id', [imageUrl, productId]);
            if ((result.rowCount ?? 0) === 0) {
                if (newlyStoredLocalFile) {
                    const localPath = path_1.default.join(uploadsDirectory, newlyStoredLocalFile);
                    await fs_1.promises.unlink(localPath).catch(() => undefined);
                }
                return null;
            }
            await deleteLocalImageIfExists(existingProduct?.image_url);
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
          ${baseProductSelection},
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
            return result.rows.map((row) => this.mapProduct(row));
        }
        finally {
            client.release();
        }
    }
}
exports.ProductService = ProductService;
//# sourceMappingURL=productService.js.map