"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.addressSchema = exports.createOrderSchema = exports.addToCartSchema = exports.loginSchema = exports.registerSchema = exports.validateRequest = void 0;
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
exports.addressSchema = joi_1.default.object({
    title: joi_1.default.string().min(2).max(50).required(),
    full_address: joi_1.default.string().min(10).required(),
    city: joi_1.default.string().min(2).max(100).required(),
    postal_code: joi_1.default.string().optional(),
    is_default: joi_1.default.boolean().optional()
});
//# sourceMappingURL=validation.js.map