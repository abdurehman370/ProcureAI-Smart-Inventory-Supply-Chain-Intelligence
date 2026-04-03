import { Router } from 'express';
import { getInventoryLevels, adjustStock } from '../controllers/inventoryController';
import { authenticateToken, requireRole } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticateToken); 

router.get('/', getInventoryLevels);
router.post('/adjust', requireRole(['ADMIN', 'INVENTORY_MANAGER']), adjustStock);

export default router;
