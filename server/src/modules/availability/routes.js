import { Router } from 'express';

const router = Router();

// Simple stub that always returns availability true; replace with DB overlap checks
router.get('/', (req, res) => {
  const { roomTypeId, checkIn, checkOut } = req.query;
  if (!roomTypeId || !checkIn || !checkOut) return res.status(400).json({ message: 'roomTypeId, checkIn, checkOut required' });
  res.json({ available: true, availableRooms: 3 });
});

export default router;


