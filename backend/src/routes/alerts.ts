import { Router, Request, Response } from 'express';
import prisma from '../config/db';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticateToken);

router.get('/', async (req: Request, res: Response) => {
  try {
    const alerts = await prisma.alert.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: 'Failed' });
  }
});

router.patch('/:id/read', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    await prisma.alert.update({
      where: { id },
      data: { isRead: true },
    });
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: 'Failed' });
  }
});

export default router;
