import { Router } from 'express';
import { createPO, getPOs, receiveGoods } from '../controllers/poController';
import { authenticate, authorizeRole } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticate);

// Only ADMIN and PROCUREMENT can create POs
router.post('/', authorizeRole(['ADMIN', 'PROCUREMENT']), createPO);

// Only WAREHOUSE and ADMIN can receive goods
router.post('/:id/receive', authorizeRole(['ADMIN', 'WAREHOUSE']), receiveGoods);

// Everyone logged in can view POs
router.get('/', getPOs);

export default router;