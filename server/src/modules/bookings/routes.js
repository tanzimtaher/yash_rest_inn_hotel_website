import { Router } from 'express';
import { prisma } from '../../config/db.js';

const router = Router();

function calcTotal(prices, ratePlan, nights, adults, children) {
  const base = (prices?.[ratePlan]) || 0;
  const baseTotal = base * nights;
  const extraAdults = Math.max(0, (adults ?? 2) - 2) * 1000 * nights;
  const childrenFee = (children ?? 0) * 500 * nights;
  return baseTotal + extraAdults + childrenFee;
}

router.post('/', async (req, res, next) => {
  try {
    const { roomTypeId, ratePlan, checkIn, checkOut, adults = 2, children = 0, guest, specialRequests } = req.body || {};
    if (!roomTypeId || !ratePlan || !checkIn || !checkOut || !guest?.firstName || !guest?.email) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    const start = new Date(checkIn); const end = new Date(checkOut);
    const nights = Math.ceil((end - start) / (1000 * 3600 * 24));
    if (nights <= 0) return res.status(400).json({ message: 'Invalid date range' });

    const rt = await prisma.roomType.findUnique({ where: { id: Number(roomTypeId) }, select: { acPrice: true, nonAcPrice: true } });
    if (!rt) return res.status(404).json({ message: 'Room type not found' });
    const prices = { ac: rt.acPrice, 'non-ac': rt.nonAcPrice };
    const totalAmount = calcTotal(prices, ratePlan, nights, adults, children);

    // Find any available room of this type (simple approach)
    const rooms = await prisma.room.findMany({ where: { roomTypeId: Number(roomTypeId), isActive: true, isMaint: false } });
    let assignedRoomId = null;
    for (const r of rooms) {
      const overlaps = await prisma.booking.count({
        where: {
          roomId: r.id,
          status: { in: ['confirmed', 'checked_in'] },
          OR: [
            { AND: [{ checkIn: { lte: start } }, { checkOut: { gt: start } }] },
            { AND: [{ checkIn: { lt: end } }, { checkOut: { gte: end } }] },
            { AND: [{ checkIn: { gte: start } }, { checkOut: { lte: end } }] }
          ]
        }
      });
      if (overlaps === 0) { assignedRoomId = r.id; break; }
    }

    const bookingReference = `BK-${Date.now().toString().slice(-6)}-${Math.floor(Math.random()*900+100)}`;
    const created = await prisma.booking.create({
      data: {
        bookingReference,
        guest: { create: { firstName: guest.firstName, lastName: guest.lastName ?? '', email: guest.email ?? null, phone: guest.phone ?? null } },
        roomId: assignedRoomId,
        roomTypeId: Number(roomTypeId),
        ratePlan,
        checkIn: start,
        checkOut: end,
        nights,
        adults,
        children,
        totalAmount,
        status: 'pending'
      },
      include: { guest: true }
    });

    res.status(201).json(created);
  } catch (e) { next(e); }
});

// List bookings for admin (simple, unfiltered)
router.get('/', async (req, res, next) => {
  try {
    const rows = await prisma.booking.findMany({
      orderBy: { createdAt: 'desc' },
      include: { guest: true, roomType: true }
    });
    res.json(rows);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const b = await prisma.booking.findUnique({ where: { id }, include: { guest: true, room: true, roomType: true } });
    if (!b) return res.status(404).json({ message: 'Not found' });
    res.json(b);
  } catch (e) { next(e); }
});

// Update booking
router.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { checkIn, checkOut, adults, children, specialRequests, status } = req.body || {};
    
    const updateData = {};
    if (checkIn) updateData.checkIn = new Date(checkIn);
    if (checkOut) updateData.checkOut = new Date(checkOut);
    if (adults !== undefined) updateData.adults = Number(adults);
    if (children !== undefined) updateData.children = Number(children);
    if (specialRequests !== undefined) updateData.specialRequests = specialRequests;
    if (status) updateData.status = status;
    
    const updated = await prisma.booking.update({
      where: { id },
      data: updateData,
      include: { guest: true, room: true, roomType: true }
    });
    
    res.json(updated);
  } catch (e) { next(e); }
});

// Delete booking
router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.booking.delete({ where: { id } });
    res.json({ message: 'Booking deleted successfully' });
  } catch (e) { next(e); }
});

// Update booking status
router.patch('/:id/status', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body || {};
    if (!status) return res.status(400).json({ message: 'Status is required' });
    
    const validStatuses = ['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const updated = await prisma.booking.update({
      where: { id },
      data: { status },
      include: { guest: true, room: true, roomType: true }
    });
    
    res.json(updated);
  } catch (e) { next(e); }
});

export default router;


