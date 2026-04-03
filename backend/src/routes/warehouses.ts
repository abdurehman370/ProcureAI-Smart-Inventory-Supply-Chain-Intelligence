import { Router } from 'express';
import { getWarehouses } from '../controllers/warehouseController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticateToken); 

router.get('/', getWarehouses);

export default router;
