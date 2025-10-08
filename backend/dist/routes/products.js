"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const productController_1 = require("../controllers/productController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.optionalAuth, productController_1.ProductController.getAllProducts);
router.get('/categories', productController_1.ProductController.getAllCategories);
router.get('/with-active-carts', productController_1.ProductController.getProductsWithActiveCarts);
router.get('/:id', auth_1.optionalAuth, productController_1.ProductController.getProductById);
exports.default = router;
//# sourceMappingURL=products.js.map