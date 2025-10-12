"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.addressSchema = exports.updateProductSchema = exports.createProductSchema = exports.createOrderSchema = exports.addToCartSchema = exports.loginSchema = exports.registerSchema = exports.validateRequest = void 0;
const joi_1 = __importDefault(require("joi"));
const validateRequest = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body);
        if (error) {
            return res.status(400).json({
                success: false,
                error: error.details[0].message
            });
        }
        next();
    };
};
exports.validateRequest = validateRequest;
exports.registerSchema = joi_1.default.object({
    email: joi_1.default.string().email().required(),
    password: joi_1.default.string().min(6).required(),
    first_name: joi_1.default.string().min(2).max(50).required(),
    last_name: joi_1.default.string().min(2).max(50).required(),
    phone: joi_1.default.string().allow('', null).optional()
});
exports.loginSchema = joi_1.default.object({
    email: joi_1.default.string().email().required(),
    password: joi_1.default.string().required()
});
exports.addToCartSchema = joi_1.default.object({
    product_id: joi_1.default.number().integer().positive().required(),
    quantity: joi_1.default.number().integer().positive().required()
});
exports.createOrderSchema = joi_1.default.object({
    cart_id: joi_1.default.number().integer().positive().required(),
    shipping_address_id: joi_1.default.number().integer().positive().required()
});
exports.createProductSchema = joi_1.default.object({
    name: joi_1.default.string().min(2).max(255).required(),
    description: joi_1.default.string().allow('', null).optional(),
    category_id: joi_1.default.number().integer().positive().required(),
    regular_price: joi_1.default.number().positive().required(),
    wholesale_price: joi_1.default.number().positive().required(),
    minimum_order_quantity: joi_1.default.number().integer().positive().required(),
    stock_quantity: joi_1.default.number().integer().min(0).required()
});
exports.updateProductSchema = joi_1.default.object({
    name: joi_1.default.string().min(2).max(255).optional(),
    description: joi_1.default.string().allow('', null).optional(),
    category_id: joi_1.default.number().integer().positive().optional(),
    regular_price: joi_1.default.number().positive().optional(),
    wholesale_price: joi_1.default.number().positive().optional(),
    minimum_order_quantity: joi_1.default.number().integer().positive().optional(),
    stock_quantity: joi_1.default.number().integer().min(0).optional()
}).min(1);
exports.addressSchema = joi_1.default.object({
    title: joi_1.default.string().min(2).max(50).required(),
    full_address: joi_1.default.string().min(10).required(),
    city: joi_1.default.string().min(2).max(100).required(),
    postal_code: joi_1.default.string().optional(),
    is_default: joi_1.default.boolean().optional()
});
//# sourceMappingURL=validation.js.map