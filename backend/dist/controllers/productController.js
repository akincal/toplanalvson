"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductController = void 0;
const productService_1 = require("../services/productService");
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
}
exports.ProductController = ProductController;
//# sourceMappingURL=productController.js.map