import { Router } from 'express';
import { createItem, getItems, updateStock } from '../controllers/itemController';
import { authenticate, authorizeRole } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticate);

// Only ADMIN and WAREHOUSE can create items
router.post('/', authorizeRole(['ADMIN', 'WAREHOUSE']), createItem);

// Only ADMIN, WAREHOUSE can update stock
router.post('/stock', authorizeRole(['ADMIN', 'WAREHOUSE']), updateStock);

// Everyone logged in can view items
router.get('/', getItems);

export default router;