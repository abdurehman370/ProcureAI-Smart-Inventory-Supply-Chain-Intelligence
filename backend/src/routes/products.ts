import { Router } from 'express';
import { getProducts, getProductById, createProduct, getCategories } from '../controllers/productController';
import { authenticateToken, requireRole } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticateToken); // Protect all product routes

router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/:id', getProductById);
router.post('/', requireRole(['ADMIN', 'INVENTORY_MANAGER']), createProduct);

export default router;
