import { Request, Response } from 'express';
import type { Express } from 'express';
import { ProductService } from '../services/productService';
import { ApiResponse } from '../types';
import { CloudflareStorage } from '../services/cloudflareService';

export class ProductController {
  static async getAllProducts(req: Request, res: Response) {
    try {
      const categoryId = req.query.category_id ? parseInt(req.query.category_id as string) : undefined;
      const search = req.query.search as string;

      const products = await ProductService.getAllProducts(categoryId, search);

      const response: ApiResponse = {
        success: true,
        data: products
      };

      res.json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        error: 'Failed to fetch products'
      };
      res.status(500).json(response);
    }
  }

  static async getProductById(req: Request, res: Response) {
    try {
      const productId = parseInt(req.params.id);
      const product = await ProductService.getProductById(productId);

      if (!product) {
        return res.status(404).json({
          success: false,
          error: 'Product not found'
        });
      }

      const response: ApiResponse = {
        success: true,
        data: product
      };

      res.json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        error: 'Failed to fetch product'
      };
      res.status(500).json(response);
    }
  }

  static async getAllCategories(req: Request, res: Response) {
    try {
      const categories = await ProductService.getAllCategories();

      const response: ApiResponse = {
        success: true,
        data: categories
      };

      res.json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        error: 'Failed to fetch categories'
      };
      res.status(500).json(response);
    }
  }

  static async getProductsWithActiveCarts(req: Request, res: Response) {
    try {
      const products = await ProductService.getProductsWithActiveCarts();

      const response: ApiResponse = {
        success: true,
        data: products
      };

      res.json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        error: 'Failed to fetch products with active carts'
      };
      res.status(500).json(response);
    }
  }

  static async uploadProductImage(req: Request, res: Response) {
    if (!CloudflareStorage.isConfigured()) {
      const response: ApiResponse = {
        success: false,
        error: 'Image storage is not configured'
      };
      return res.status(503).json(response);
    }

    const productId = parseInt(req.params.id, 10);
    if (Number.isNaN(productId)) {
      const response: ApiResponse = {
        success: false,
        error: 'Invalid product id'
      };
      return res.status(400).json(response);
    }

    const file = (req as Request & { file?: Express.Multer.File }).file;

    if (!file) {
      const response: ApiResponse = {
        success: false,
        error: 'No image file provided'
      };
      return res.status(400).json(response);
    }

    try {
      const product = await ProductService.getProductById(productId);

      if (!product) {
        const response: ApiResponse = {
          success: false,
          error: 'Product not found'
        };
        return res.status(404).json(response);
      }

      const previousObjectKey = CloudflareStorage.deriveObjectKeyFromUrl(product.image_url);
      const { objectKey, url } = await CloudflareStorage.uploadProductImage(
        productId,
        file.buffer,
        file.mimetype,
        file.originalname
      );

      const updatedProduct = await ProductService.updateProductImage(productId, url);

      if (!updatedProduct) {
        await CloudflareStorage.deleteObject(objectKey).catch((deleteError) => {
          console.error('Failed to roll back uploaded image:', deleteError);
        });

        const response: ApiResponse = {
          success: false,
          error: 'Failed to update product image'
        };
        return res.status(500).json(response);
      }

      if (previousObjectKey && previousObjectKey !== objectKey) {
        CloudflareStorage.deleteObject(previousObjectKey).catch((deleteError) => {
          console.error('Failed to remove previous product image:', deleteError);
        });
      }

      const response: ApiResponse = {
        success: true,
        data: {
          image_url: url,
          object_key: objectKey,
          product: updatedProduct
        }
      };

      res.json(response);
    } catch (error) {
      console.error('Failed to upload product image:', error);

      const response: ApiResponse = {
        success: false,
        error: 'Failed to upload product image'
      };
      res.status(500).json(response);
    }
  }
}
