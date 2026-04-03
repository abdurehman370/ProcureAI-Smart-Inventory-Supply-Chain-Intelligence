import { Router } from 'express';
import { getSuppliers, createSupplier, updateSupplier } from '../controllers/supplierController';
import { authenticateToken, requireRole } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticateToken); 

router.get('/', getSuppliers);
router.post('/', requireRole(['ADMIN', 'PROCUREMENT_OFFICER']), createSupplier);
router.patch('/:id', requireRole(['ADMIN', 'PROCUREMENT_OFFICER']), updateSupplier);

export default router;
