import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';

const supplierSchema = z.object({
  code: z.string().min(2),
  name: z.string().min(2),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export const createSupplier = async (req: Request, res: Response) => {
  try {
    const data = supplierSchema.parse(req.body);
    
    const existing = await prisma.supplier.findUnique({ where: { code: data.code } });
    if (existing) {
      return res.status(400).json({ error: 'Supplier with this code already exists' });
    }

    // Added 'as any' to fix TypeScript type mismatch
    const supplier = await prisma.supplier.create({ data: data as any });
    res.status(201).json({ message: 'Supplier created', supplier });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.issues });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getSuppliers = async (req: Request, res: Response) => {
  try {
    const suppliers = await prisma.supplier.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json(suppliers);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getSupplierById = async (req: Request, res: Response) => {
  try {
    const supplier = await prisma.supplier.findUnique({
      where: { id: req.params.id as string }
    });
    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' });
    }
    res.status(200).json(supplier);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateSupplier = async (req: Request, res: Response) => {
  try {
    const data = supplierSchema.partial().parse(req.body);
    const supplier = await prisma.supplier.update({
      where: { id: req.params.id as string },
      data: data as any
    });
    res.status(200).json({ message: 'Supplier updated', supplier });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.issues });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteSupplier = async (req: Request, res: Response) => {
  try {
    await prisma.supplier.delete({ where: { id: req.params.id as string } });
    res.status(200).json({ message: 'Supplier deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};