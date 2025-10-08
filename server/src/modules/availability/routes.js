import { Router } from 'express';
import { prisma } from '../../config/db.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { roomTypeId, checkIn, checkOut } = req.query;
    if (!roomTypeId || !checkIn || !checkOut) return res.status(400).json({ message: 'roomTypeId, checkIn, checkOut required' });
    const start = new Date(checkIn); const end = new Date(checkOut);
    if (!(start < end)) return res.status(400).json({ message: 'Invalid date range' });

    const totalRooms = await prisma.room.count({ where: { roomTypeId: Number(roomTypeId), isActive: true, isMaint: false } });
    if (totalRooms === 0) return res.json({ available: false, availableRooms: 0 });

    const overlapping = await prisma.booking.count({
      where: {
        roomTypeId: Number(roomTypeId),
        status: { in: ['confirmed', 'checked_in'] },
        OR: [
          { AND: [{ checkIn: { lte: start } }, { checkOut: { gt: start } }] },
          { AND: [{ checkIn: { lt: end } }, { checkOut: { gte: end } }] },
          { AND: [{ checkIn: { gte: start } }, { checkOut: { lte: end } }] }
        ]
      }
    });
    const availableRooms = Math.max(0, totalRooms - overlapping);
    res.json({ available: availableRooms > 0, availableRooms });
  } catch (e) { next(e); }
});

export default router;


