import { Request, Response } from 'express';
import prisma from '../config/db';
import { POStatus } from '../generated/client';

export const getPurchaseOrders = async (req: Request, res: Response) => {
  try {
    const pos = await prisma.purchaseOrder.findMany({
      include: {
        supplier: true,
        warehouse: true,
        createdByUser: { select: { firstName: true, lastName: true } },
      },
    });
    res.json(pos);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch POs' });
  }
};

export const getPurchaseOrderById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const po = await prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        supplier: true,
        warehouse: true,
        items: { include: { product: true } },
        createdByUser: { select: { firstName: true, lastName: true } },
      },
    });
    if (!po) return res.status(404).json({ error: 'Not found' });
    res.json(po);
  } catch (error) {
    res.status(500).json({ error: 'Failed' });
  }
};

export const createPurchaseOrder = async (req: Request, res: Response) => {
  try {
    const { supplierId, warehouseId, expectedDeliveryDate, items } = req.body;
    const createdByUserId = (req as any).user.userId;

    let subtotal = 0;
    const poItems = items.map((i: any) => {
      const lineTotal = i.quantity * i.unitPrice;
      subtotal += lineTotal;
      return {
        productId: i.productId,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        lineTotal,
      };
    });

    const tax = subtotal * 0.1; // 10% tax for example
    const total = subtotal + tax;
    
    // Generate simple PO number
    const poCount = await prisma.purchaseOrder.count() + 1;
    const poNumber = `PO-${new Date().getFullYear()}-${String(poCount).padStart(3, '0')}`;

    const po = await prisma.purchaseOrder.create({
      data: {
        poNumber,
        supplierId,
        createdByUserId,
        warehouseId,
        subtotal,
        tax,
        total,
        expectedDeliveryDate: new Date(expectedDeliveryDate),
        items: {
          create: poItems,
        },
      },
      include: { items: true },
    });

    res.status(201).json(po);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create PO' });
  }
};

export const updatePoStatus = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { status } = req.body;
    
    const validStatuses = Object.values(POStatus);
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const po = await prisma.purchaseOrder.update({
      where: { id },
      data: { status },
    });
    
    res.json(po);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update PO' });
  }
};
