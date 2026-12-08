import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';

const poLineSchema = z.object({
  itemId: z.string().uuid(),
  quantity: z.number().positive(),
  unitId: z.string().uuid(),
  unitPrice: z.number().positive(),
});

const createPOSchema = z.object({
  supplierId: z.string().uuid(),
  plantId: z.string().uuid(),
  expectedDate: z.string().optional(),
  lines: z.array(poLineSchema).min(1),
});

export const createPO = async (req: any, res: Response) => {
  try {
    const data = createPOSchema.parse(req.body);
    const userId = req.user.userId;

    // Calculate total amount
    const totalAmount = data.lines.reduce((sum, line) => sum + (line.quantity * line.unitPrice), 0);

    // Generate PO Number (e.g., PO-20261208-1234)
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomStr = Math.floor(1000 + Math.random() * 9000);
    const poNumber = `PO-${dateStr}-${randomStr}`;

    const po = await prisma.purchaseOrder.create({
      data: {
        poNumber,
        supplierId: data.supplierId,
        plantId: data.plantId,
        expectedDate: data.expectedDate ? new Date(data.expectedDate) : null,
        totalAmount,
        createdById: userId,
        status: 'DRAFT',
        lines: {
          create: data.lines.map(line => ({
            itemId: line.itemId,
            quantity: line.quantity,
            unitId: line.unitId,
            unitPrice: line.unitPrice,
          }))
        }
      },
      include: {
        lines: true,
        supplier: true,
      }
    });

    res.status(201).json({ message: 'Purchase Order created', po });
  } catch (error: any) {
    console.error("PO Creation Error:", error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
};

export const getPOs = async (req: Request, res: Response) => {
  try {
    const pos = await prisma.purchaseOrder.findMany({
      include: {
        supplier: true,
        lines: { include: { item: true, unit: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json(pos);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const receiveGoods = async (req: any, res: Response) => {
  try {
    const poId = req.params.id;
    const userId = req.user.userId;
    
    // In a real app, we would pass specific received quantities per line.
    // For now, we'll just mark the PO as RECEIVED and create a basic Goods Receipt.
    const po = await prisma.purchaseOrder.findUnique({
      where: { id: poId },
      include: { lines: true }
    });

    if (!po) return res.status(404).json({ error: 'PO not found' });
    if (po.status === 'RECEIVED') return res.status(400).json({ error: 'PO already received' });

    // Update PO status
    await prisma.purchaseOrder.update({
      where: { id: poId },
      data: { status: 'RECEIVED' }
    });

    // Create Goods Receipt
    const grnNumber = `GRN-${Date.now()}`;
    const grn = await prisma.goodsReceipt.create({
      data: {
        grnNumber,
        purchaseOrderId: poId,
        warehouseId: '550e8400-e29b-41d4-a716-446655440002', // Using the hardcoded warehouse
        receivedById: userId,
        status: 'COMPLETED',
        lines: {
          create: po.lines.map(line => ({
            purchaseOrderLineId: line.id,
            itemId: line.itemId,
            quantity: line.quantity,
            unitId: line.unitId,
          }))
        }
      }
    });

    res.status(200).json({ message: 'Goods received successfully', grn });
  } catch (error: any) {
    console.error("Receive Goods Error:", error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
};