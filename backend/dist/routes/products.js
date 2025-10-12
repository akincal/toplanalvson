"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const productController_1 = require("../controllers/productController");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const MAX_PRODUCT_IMAGE_SIZE = parseInt(process.env.MAX_PRODUCT_IMAGE_SIZE || `${5 * 1024 * 1024}`, 10);
const productImageUpload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: MAX_PRODUCT_IMAGE_SIZE
    },
    fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
            return cb(new Error('Only image uploads are allowed.'));
        }
        cb(null, true);
    }
});
const handleProductImageUpload = (req, res, next) => {
    const uploadSingle = productImageUpload.single('image');
    uploadSingle(req, res, (err) => {
        if (err) {
            if (err instanceof multer_1.default.MulterError) {
                let message = err.message;
                if (err.code === 'LIMIT_FILE_SIZE') {
                    const limitMb = Math.round((MAX_PRODUCT_IMAGE_SIZE / (1024 * 1024)) * 10) / 10;
                    message = `Image exceeds the maximum allowed size of ${limitMb}MB`;
                }
                return res.status(400).json({
                    success: false,
                    error: message
                });
            }
            return res.status(415).json({
                success: false,
                error: err.message || 'Image upload failed'
            });
        }
        next();
    });
};
const router = (0, express_1.Router)();
router.get('/', auth_1.optionalAuth, productController_1.ProductController.getAllProducts);
router.get('/categories', productController_1.ProductController.getAllCategories);
router.get('/with-active-carts', productController_1.ProductController.getProductsWithActiveCarts);
router.get('/:id', auth_1.optionalAuth, productController_1.ProductController.getProductById);
router.post('/', auth_1.authenticateToken, auth_1.requireAdmin, (0, validation_1.validateRequest)(validation_1.createProductSchema), productController_1.ProductController.createProduct);
router.put('/:id', auth_1.authenticateToken, auth_1.requireAdmin, (0, validation_1.validateRequest)(validation_1.updateProductSchema), productController_1.ProductController.updateProduct);
router.delete('/:id', auth_1.authenticateToken, auth_1.requireAdmin, productController_1.ProductController.deleteProduct);
router.post('/:id/image', auth_1.authenticateToken, auth_1.requireAdmin, handleProductImageUpload, productController_1.ProductController.uploadProductImage);
exports.default = router;
//# sourceMappingURL=products.js.map