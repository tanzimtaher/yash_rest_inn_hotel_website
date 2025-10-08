import { Router } from 'express';
import { prisma } from '../../config/db.js';

const router = Router();

// Get all guests
router.get('/', async (req, res, next) => {
  try {
    const { search, page = 1, limit = 50 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    
    const where = search ? {
      OR: [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } }
      ]
    } : {};
    
    const [guests, total] = await Promise.all([
      prisma.guest.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: { bookings: true }
          }
        }
      }),
      prisma.guest.count({ where })
    ]);
    
    res.json({
      guests,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (e) { next(e); }
});

// Get guest by ID
router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const guest = await prisma.guest.findUnique({
      where: { id },
      include: {
        bookings: {
          include: { roomType: true, payment: true },
          orderBy: { createdAt: 'desc' }
        },
        _count: {
          select: { bookings: true }
        }
      }
    });
    
    if (!guest) return res.status(404).json({ message: 'Guest not found' });
    res.json(guest);
  } catch (e) { next(e); }
});

// Create new guest
router.post('/', async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone, address, city, country } = req.body || {};
    
    if (!firstName || !email) {
      return res.status(400).json({ message: 'First name and email are required' });
    }
    
    // Check if guest already exists
    const existingGuest = await prisma.guest.findFirst({
      where: { email }
    });
    
    if (existingGuest) {
      return res.status(409).json({ message: 'Guest with this email already exists' });
    }
    
    const guest = await prisma.guest.create({
      data: {
        firstName,
        lastName: lastName || '',
        email,
        phone: phone || null,
        address: address || null,
        city: city || null,
        country: country || null
      }
    });
    
    res.status(201).json(guest);
  } catch (e) { next(e); }
});

// Update guest
router.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { firstName, lastName, email, phone, address, city, country } = req.body || {};
    
    const updateData = {};
    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (email !== undefined) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;
    if (address !== undefined) updateData.address = address;
    if (city !== undefined) updateData.city = city;
    if (country !== undefined) updateData.country = country;
    
    const updated = await prisma.guest.update({
      where: { id },
      data: updateData
    });
    
    res.json(updated);
  } catch (e) { next(e); }
});

// Delete guest
router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    
    // Check if guest has bookings
    const bookingCount = await prisma.booking.count({
      where: { guestId: id }
    });
    
    if (bookingCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete guest with existing bookings. Consider archiving instead.' 
      });
    }
    
    await prisma.guest.delete({ where: { id } });
    res.json({ message: 'Guest deleted successfully' });
  } catch (e) { next(e); }
});

// Get guest's booking history
router.get('/:id/bookings', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const bookings = await prisma.booking.findMany({
      where: { guestId: id },
      include: { roomType: true, payment: true },
      orderBy: { createdAt: 'desc' }
    });
    
    res.json(bookings);
  } catch (e) { next(e); }
});

export default router;
