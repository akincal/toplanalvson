import { Router } from 'express';
import { AddressController } from '../controllers/addressController';
import { authenticateToken } from '../middleware/auth';
import { validateRequest, addressSchema, updateAddressSchema } from '../middleware/validation';

const router = Router();

router.get('/', authenticateToken, AddressController.list);
router.post('/', authenticateToken, validateRequest(addressSchema), AddressController.create);
router.put('/:id', authenticateToken, validateRequest(updateAddressSchema), AddressController.update);
router.delete('/:id', authenticateToken, AddressController.remove);
router.post('/:id/default', authenticateToken, AddressController.setDefault);

export default router;
