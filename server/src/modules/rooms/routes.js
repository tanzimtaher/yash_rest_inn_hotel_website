import { Router } from 'express';
import { prisma } from '../../config/db.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const rows = await prisma.roomType.findMany({ 
      select: { 
        id: true, 
        name: true, 
        acPrice: true, 
        nonAcPrice: true,
        description: true,
        maxAdults: true,
        maxChildren: true,
        amenities: true
      } 
    });
    
    // Parse amenities JSON strings back to arrays
    const processedRows = rows.map(row => ({
      ...row,
      amenities: row.amenities ? JSON.parse(row.amenities) : []
    }));
    
    res.json(processedRows);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const row = await prisma.roomType.findUnique({ 
      where: { id }, 
      select: { 
        id: true, 
        name: true, 
        acPrice: true, 
        nonAcPrice: true,
        description: true,
        maxAdults: true,
        maxChildren: true,
        amenities: true
      } 
    });
    if (!row) return res.status(404).json({ message: 'Not found' });
    
    // Parse amenities JSON string back to array
    const processedRow = {
      ...row,
      amenities: row.amenities ? JSON.parse(row.amenities) : []
    };
    
    res.json(processedRow);
  } catch (e) { next(e); }
});

// Create new room type
router.post('/', async (req, res, next) => {
  try {
    const { name, acPrice, nonAcPrice, description, maxAdults, maxChildren, amenities } = req.body || {};
    
    if (!name || acPrice === undefined || nonAcPrice === undefined) {
      return res.status(400).json({ message: 'Name, AC price, and Non-AC price are required' });
    }
    
    const roomType = await prisma.roomType.create({
      data: {
        name,
        acPrice: Number(acPrice),
        nonAcPrice: Number(nonAcPrice),
        description: description || null,
        maxAdults: Number(maxAdults) || 2,
        maxChildren: Number(maxChildren) || 0,
        amenities: amenities ? JSON.stringify(amenities) : null
      }
    });
    
    res.status(201).json(roomType);
  } catch (e) { next(e); }
});

// Update room type
router.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { name, acPrice, nonAcPrice, description, maxAdults, maxChildren, amenities } = req.body || {};
    
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (acPrice !== undefined) updateData.acPrice = Number(acPrice);
    if (nonAcPrice !== undefined) updateData.nonAcPrice = Number(nonAcPrice);
    if (description !== undefined) updateData.description = description;
    if (maxAdults !== undefined) updateData.maxAdults = Number(maxAdults);
    if (maxChildren !== undefined) updateData.maxChildren = Number(maxChildren);
    if (amenities !== undefined) updateData.amenities = amenities ? JSON.stringify(amenities) : null;
    
    const updated = await prisma.roomType.update({
      where: { id },
      data: updateData
    });
    
    res.json(updated);
  } catch (e) { next(e); }
});

// Delete room type
router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    
    // Check if room type has rooms
    const roomCount = await prisma.room.count({
      where: { roomTypeId: id }
    });
    
    if (roomCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete room type with existing rooms. Delete rooms first.' 
      });
    }
    
    // Check if room type has bookings
    const bookingCount = await prisma.booking.count({
      where: { roomTypeId: id }
    });
    
    if (bookingCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete room type with existing bookings. Consider archiving instead.' 
      });
    }
    
    await prisma.roomType.delete({ where: { id } });
    res.json({ message: 'Room type deleted successfully' });
  } catch (e) { next(e); }
});

// Room management endpoints
router.get('/:id/rooms', async (req, res, next) => {
  try {
    const roomTypeId = Number(req.params.id);
    const rooms = await prisma.room.findMany({
      where: { roomTypeId },
      include: { roomType: true }
    });
    
    res.json(rooms);
  } catch (e) { next(e); }
});

// Create new room
router.post('/:id/rooms', async (req, res, next) => {
  try {
    const roomTypeId = Number(req.params.id);
    const { roomNumber, isActive = true, isMaint = false } = req.body || {};
    
    if (!roomNumber) {
      return res.status(400).json({ message: 'Room number is required' });
    }
    
    // Check if room number already exists
    const existingRoom = await prisma.room.findFirst({
      where: { roomNumber }
    });
    
    if (existingRoom) {
      return res.status(409).json({ message: 'Room number already exists' });
    }
    
    const room = await prisma.room.create({
      data: {
        roomNumber,
        roomTypeId,
        isActive,
        isMaint
      },
      include: { roomType: true }
    });
    
    res.status(201).json(room);
  } catch (e) { next(e); }
});

// Update room
router.put('/rooms/:roomId', async (req, res, next) => {
  try {
    const roomId = Number(req.params.roomId);
    const { roomNumber, isActive, isMaint } = req.body || {};
    
    const updateData = {};
    if (roomNumber !== undefined) updateData.roomNumber = roomNumber;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (isMaint !== undefined) updateData.isMaint = isMaint;
    
    const updated = await prisma.room.update({
      where: { id: roomId },
      data: updateData,
      include: { roomType: true }
    });
    
    res.json(updated);
  } catch (e) { next(e); }
});

// Delete room
router.delete('/rooms/:roomId', async (req, res, next) => {
  try {
    const roomId = Number(req.params.roomId);
    
    // Check if room has bookings
    const bookingCount = await prisma.booking.count({
      where: { roomId }
    });
    
    if (bookingCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete room with existing bookings. Consider marking as maintenance instead.' 
      });
    }
    
    await prisma.room.delete({ where: { id: roomId } });
    res.json({ message: 'Room deleted successfully' });
  } catch (e) { next(e); }
});

export default router;


