"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const cartController_1 = require("../controllers/cartController");
const validation_1 = require("../middleware/validation");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.post('/add', auth_1.authenticateToken, (0, validation_1.validateRequest)(validation_1.addToCartSchema), cartController_1.CartController.addToCart);
router.get('/my-carts', auth_1.authenticateToken, cartController_1.CartController.getUserCarts);
router.get('/:cartId', cartController_1.CartController.getCartDetails);
router.delete('/:cartId', auth_1.authenticateToken, cartController_1.CartController.removeFromCart);
exports.default = router;
//# sourceMappingURL=cart.js.map