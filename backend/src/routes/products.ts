import { Router } from 'express';
import type { RequestHandler } from 'express';
import multer from 'multer';
import { ProductController } from '../controllers/productController';
import { authenticateToken, optionalAuth } from '../middleware/auth';

const MAX_PRODUCT_IMAGE_SIZE = parseInt(
  process.env.MAX_PRODUCT_IMAGE_SIZE || `${5 * 1024 * 1024}`,
  10
);

const productImageUpload = multer({
  storage: multer.memoryStorage(),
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

const handleProductImageUpload: RequestHandler = (req, res, next) => {
  const uploadSingle = productImageUpload.single('image');
  uploadSingle(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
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

const router = Router();

router.get('/', optionalAuth, ProductController.getAllProducts);
router.get('/categories', ProductController.getAllCategories);
router.get('/with-active-carts', ProductController.getProductsWithActiveCarts);
router.get('/:id', optionalAuth, ProductController.getProductById);
router.post('/:id/image', authenticateToken, handleProductImageUpload, ProductController.uploadProductImage);

export default router;
