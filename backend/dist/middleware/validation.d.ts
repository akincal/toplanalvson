import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
export declare const validateRequest: (schema: Joi.ObjectSchema) => (req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
export declare const registerSchema: Joi.ObjectSchema<any>;
export declare const loginSchema: Joi.ObjectSchema<any>;
export declare const addToCartSchema: Joi.ObjectSchema<any>;
export declare const createOrderSchema: Joi.ObjectSchema<any>;
export declare const createProductSchema: Joi.ObjectSchema<any>;
export declare const updateProductSchema: Joi.ObjectSchema<any>;
export declare const addressSchema: Joi.ObjectSchema<any>;
//# sourceMappingURL=validation.d.ts.map