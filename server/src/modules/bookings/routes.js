import { Router } from 'express';

const router = Router();

// In-memory demo
let seq = 1;
const bookings = [];

function calcTotal({ roomTypeId, ratePlan, nights, adults, children }) {
  const prices = {
    1: { ac: 4500, 'non-ac': 4000 },
    2: { ac: 6000, 'non-ac': 5500 },
    3: { ac: 6500, 'non-ac': 6000 }
  };
  const base = (prices[roomTypeId]?.[ratePlan]) || 0;
  const baseTotal = base * nights;
  const extraAdults = Math.max(0, (adults ?? 2) - 2) * 1000 * nights;
  const childrenFee = (children ?? 0) * 500 * nights;
  return baseTotal + extraAdults + childrenFee;
}

router.post('/', (req, res) => {
  const { roomTypeId, ratePlan, checkIn, checkOut, adults = 2, children = 0, guest, specialRequests } = req.body || {};
  if (!roomTypeId || !ratePlan || !checkIn || !checkOut || !guest?.firstName || !guest?.email) {
    return res.status(400).json({ message: 'Missing required fields' });
  }
  const nights = Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 3600 * 24));
  if (nights <= 0) return res.status(400).json({ message: 'Invalid date range' });
  const totalAmount = calcTotal({ roomTypeId, ratePlan, nights, adults, children });
  const id = seq++;
  const bookingReference = `BK-${Date.now().toString().slice(-6)}-${id}`;
  const booking = { id, bookingReference, roomTypeId, ratePlan, checkIn, checkOut, nights, adults, children, guest, specialRequests, status: 'pending', totalAmount };
  bookings.push(booking);
  res.status(201).json(booking);
});

router.get('/:id', (req, res) => {
  const b = bookings.find(x => x.id === Number(req.params.id));
  if (!b) return res.status(404).json({ message: 'Not found' });
  res.json(b);
});

export default router;


