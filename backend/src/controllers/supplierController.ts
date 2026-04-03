import { Request, Response } from 'express';
import prisma from '../config/db';

export const getSuppliers = async (req: Request, res: Response) => {
  try {
    const suppliers = await prisma.supplier.findMany();
    res.json(suppliers);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch suppliers' });
  }
};

export const createSupplier = async (req: Request, res: Response) => {
  try {
    const { name, code, contactPerson, email, phone, leadTimeDays } = req.body;
    const supplier = await prisma.supplier.create({
      data: { name, code, contactPerson, email, phone, leadTimeDays },
    });
    res.status(201).json(supplier);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create supplier' });
  }
};

export const updateSupplier = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { name, code, contactPerson, email, phone, leadTimeDays, status } = req.body;
    
    const supplier = await prisma.supplier.update({
      where: { id },
      data: { name, code, contactPerson, email, phone, leadTimeDays, status },
    });
    res.json(supplier);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update supplier' });
  }
};
