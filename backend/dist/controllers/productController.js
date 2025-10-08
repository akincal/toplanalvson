"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductController = void 0;
const productService_1 = require("../services/productService");
const cloudflareService_1 = require("../services/cloudflareService");
class ProductController {
    static async getAllProducts(req, res) {
        try {
            const categoryId = req.query.category_id ? parseInt(req.query.category_id) : undefined;
            const search = req.query.search;
            const products = await productService_1.ProductService.getAllProducts(categoryId, search);
            const response = {
                success: true,
                data: products
            };
            res.json(response);
        }
        catch (error) {
            const response = {
                success: false,
                error: 'Failed to fetch products'
            };
            res.status(500).json(response);
        }
    }
    static async getProductById(req, res) {
        try {
            const productId = parseInt(req.params.id);
            const product = await productService_1.ProductService.getProductById(productId);
            if (!product) {
                return res.status(404).json({
                    success: false,
                    error: 'Product not found'
                });
            }
            const response = {
                success: true,
                data: product
            };
            res.json(response);
        }
        catch (error) {
            const response = {
                success: false,
                error: 'Failed to fetch product'
            };
            res.status(500).json(response);
        }
    }
    static async getAllCategories(req, res) {
        try {
            const categories = await productService_1.ProductService.getAllCategories();
            const response = {
                success: true,
                data: categories
            };
            res.json(response);
        }
        catch (error) {
            const response = {
                success: false,
                error: 'Failed to fetch categories'
            };
            res.status(500).json(response);
        }
    }
    static async getProductsWithActiveCarts(req, res) {
        try {
            const products = await productService_1.ProductService.getProductsWithActiveCarts();
            const response = {
                success: true,
                data: products
            };
            res.json(response);
        }
        catch (error) {
            const response = {
                success: false,
                error: 'Failed to fetch products with active carts'
            };
            res.status(500).json(response);
        }
    }
    static async uploadProductImage(req, res) {
        if (!cloudflareService_1.CloudflareStorage.isConfigured()) {
            const response = {
                success: false,
                error: 'Image storage is not configured'
            };
            return res.status(503).json(response);
        }
        const productId = parseInt(req.params.id, 10);
        if (Number.isNaN(productId)) {
            const response = {
                success: false,
                error: 'Invalid product id'
            };
            return res.status(400).json(response);
        }
        const file = req.file;
        if (!file) {
            const response = {
                success: false,
                error: 'No image file provided'
            };
            return res.status(400).json(response);
        }
        try {
            const product = await productService_1.ProductService.getProductById(productId);
            if (!product) {
                const response = {
                    success: false,
                    error: 'Product not found'
                };
                return res.status(404).json(response);
            }
            const previousObjectKey = cloudflareService_1.CloudflareStorage.deriveObjectKeyFromUrl(product.image_url);
            const { objectKey, url } = await cloudflareService_1.CloudflareStorage.uploadProductImage(productId, file.buffer, file.mimetype, file.originalname);
            const updatedProduct = await productService_1.ProductService.updateProductImage(productId, url);
            if (!updatedProduct) {
                await cloudflareService_1.CloudflareStorage.deleteObject(objectKey).catch((deleteError) => {
                    console.error('Failed to roll back uploaded image:', deleteError);
                });
                const response = {
                    success: false,
                    error: 'Failed to update product image'
                };
                return res.status(500).json(response);
            }
            if (previousObjectKey && previousObjectKey !== objectKey) {
                cloudflareService_1.CloudflareStorage.deleteObject(previousObjectKey).catch((deleteError) => {
                    console.error('Failed to remove previous product image:', deleteError);
                });
            }
            const response = {
                success: true,
                data: {
                    image_url: url,
                    object_key: objectKey,
                    product: updatedProduct
                }
            };
            res.json(response);
        }
        catch (error) {
            console.error('Failed to upload product image:', error);
            const response = {
                success: false,
                error: 'Failed to upload product image'
            };
            res.status(500).json(response);
        }
    }
}
exports.ProductController = ProductController;
//# sourceMappingURL=productController.js.map