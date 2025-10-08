import { Router } from 'express';

const router = Router();

// Placeholder static list; replace with DB queries
const roomTypes = [
  { id: 1, name: 'Single Room', ac: 4500, nonAc: 4000 },
  { id: 2, name: 'Luxury Double Room', ac: 6000, nonAc: 5500 },
  { id: 3, name: 'Deluxe Triple Room', ac: 6500, nonAc: 6000 }
];

router.get('/', (req, res) => {
  res.json(roomTypes);
});

router.get('/:id', (req, res) => {
  const rt = roomTypes.find(r => r.id === Number(req.params.id));
  if (!rt) return res.status(404).json({ message: 'Not found' });
  res.json(rt);
});

export default router;


