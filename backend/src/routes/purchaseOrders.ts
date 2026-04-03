import { Router } from 'express';
import { getPurchaseOrders, getPurchaseOrderById, createPurchaseOrder, updatePoStatus } from '../controllers/poController';
import { authenticateToken, requireRole } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticateToken);

router.get('/', getPurchaseOrders);
router.get('/:id', getPurchaseOrderById);
router.post('/', requireRole(['ADMIN', 'PROCUREMENT_OFFICER']), createPurchaseOrder);
router.patch('/:id/status', requireRole(['ADMIN', 'PROCUREMENT_OFFICER']), updatePoStatus);

export default router;
