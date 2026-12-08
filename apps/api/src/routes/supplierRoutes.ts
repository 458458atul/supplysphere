import { Router } from 'express';
import { createSupplier, getSuppliers, getSupplierById, updateSupplier, deleteSupplier } from '../controllers/supplierController';
import { authenticate, authorizeRole } from '../middlewares/authMiddleware';

const router = Router();

// Apply authentication to all routes below
router.use(authenticate);

// Only ADMIN and PROCUREMENT can create, update, delete
router.post('/', authorizeRole(['ADMIN', 'PROCUREMENT']), createSupplier);
router.put('/:id', authorizeRole(['ADMIN', 'PROCUREMENT']), updateSupplier);
router.delete('/:id', authorizeRole(['ADMIN']), deleteSupplier);

// Everyone logged in can view
router.get('/', getSuppliers);
router.get('/:id', getSupplierById);

export default router;