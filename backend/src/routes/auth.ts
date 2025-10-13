import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { validateRequest, registerSchema, loginSchema, updateProfileSchema } from '../middleware/validation';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/register', validateRequest(registerSchema), AuthController.register);
router.post('/login', validateRequest(loginSchema), AuthController.login);
router.get('/profile', authenticateToken, AuthController.getProfile);
router.put('/profile', authenticateToken, validateRequest(updateProfileSchema), AuthController.updateProfile);

export default router;
