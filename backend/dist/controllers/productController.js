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
    static async createProduct(req, res) {
        try {
            const product = await productService_1.ProductService.createProduct({
                name: req.body.name,
                description: req.body.description,
                category_id: req.body.category_id,
                regular_price: req.body.regular_price,
                wholesale_price: req.body.wholesale_price,
                minimum_order_quantity: req.body.minimum_order_quantity,
                stock_quantity: req.body.stock_quantity
            });
            const response = {
                success: true,
                data: product
            };
            res.status(201).json(response);
        }
        catch (error) {
            console.error('Failed to create product:', error);
            const response = {
                success: false,
                error: 'Failed to create product'
            };
            res.status(500).json(response);
        }
    }
    static async updateProduct(req, res) {
        const productId = parseInt(req.params.id, 10);
        if (Number.isNaN(productId)) {
            const response = {
                success: false,
                error: 'Invalid product id'
            };
            return res.status(400).json(response);
        }
        try {
            const updatedProduct = await productService_1.ProductService.updateProduct(productId, req.body);
            if (!updatedProduct) {
                const response = {
                    success: false,
                    error: 'Product not found'
                };
                return res.status(404).json(response);
            }
            const response = {
                success: true,
                data: updatedProduct
            };
            res.json(response);
        }
        catch (error) {
            console.error('Failed to update product:', error);
            const response = {
                success: false,
                error: 'Failed to update product'
            };
            res.status(500).json(response);
        }
    }
    static async deleteProduct(req, res) {
        const productId = parseInt(req.params.id, 10);
        if (Number.isNaN(productId)) {
            const response = {
                success: false,
                error: 'Invalid product id'
            };
            return res.status(400).json(response);
        }
        try {
            const deleted = await productService_1.ProductService.deleteProduct(productId);
            if (!deleted) {
                const response = {
                    success: false,
                    error: 'Product not found'
                };
                return res.status(404).json(response);
            }
            const response = {
                success: true,
                data: { product_id: productId }
            };
            res.json(response);
        }
        catch (error) {
            console.error('Failed to delete product:', error);
            const message = error && typeof error === 'object' && 'code' in error && error.code === '23503'
                ? 'Product cannot be deleted while it is referenced by other records'
                : 'Failed to delete product';
            const response = {
                success: false,
                error: message
            };
            res.status(500).json(response);
        }
    }
    static async uploadProductImage(req, res) {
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
            const updatedProduct = await productService_1.ProductService.updateProductImage(productId, file.buffer, file.mimetype, file.originalname);
            if (!updatedProduct) {
                const response = {
                    success: false,
                    error: 'Product not found'
                };
                return res.status(404).json(response);
            }
            const response = {
                success: true,
                data: {
                    product: updatedProduct,
                    image_url: updatedProduct.image_url,
                    image_base64: updatedProduct.image_base64,
                    image_mime_type: updatedProduct.image_mime_type
                }
            };
            res.json(response);
        }
        catch (error) {
            console.error('Failed to upload product image:', error);
            const response = {
                success: false,
                error: error instanceof Error ? error.message : 'Failed to upload product image'
            };
            res.status(500).json(response);
        }
    }
}
exports.ProductController = ProductController;
//# sourceMappingURL=productController.js.map