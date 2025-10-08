import { Router } from 'express';
import { prisma } from '../../config/db.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const rows = await prisma.roomType.findMany({ select: { id: true, name: true, acPrice: true, nonAcPrice: true } });
    res.json(rows);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const row = await prisma.roomType.findUnique({ where: { id }, select: { id: true, name: true, acPrice: true, nonAcPrice: true } });
    if (!row) return res.status(404).json({ message: 'Not found' });
    res.json(row);
  } catch (e) { next(e); }
});

export default router;


