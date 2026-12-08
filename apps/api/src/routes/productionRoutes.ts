import { Router } from 'express';
import { createWorkOrder, getWorkOrders } from '../controllers/productionController';
import { authenticate, authorizeRole } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticate);

// Only ADMIN and PRODUCTION can create Work Orders
router.post('/', authorizeRole(['ADMIN', 'PRODUCTION']), createWorkOrder);

// Everyone can view
router.get('/', getWorkOrders);

export default router;