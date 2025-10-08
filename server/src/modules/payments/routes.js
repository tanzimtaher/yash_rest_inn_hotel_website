import { Router } from 'express';
import crypto from 'crypto';
import { prisma } from '../../config/db.js';

const router = Router();

// Create PayHere payment payload
router.post('/create', (req, res) => {
  const { bookingId } = req.body || {};
  if (!bookingId) return res.status(400).json({ message: 'bookingId required' });
  // In real flow, fetch booking from DB
  // (avoid trusting client-sent amounts)
  // For simplicity, just return payload fields (notify will validate)

  const merchantId = process.env.PAYHERE_MERCHANT_ID || '1211149';
  const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET || 'sandbox_secret';
  const orderId = booking.bookingReference;
  const amount = Number(booking.totalAmount).toFixed(2);
  const currency = 'LKR';

  // PayHere hash v1 (example; confirm with latest docs)
  const md5 = (s) => crypto.createHash('md5').update(s).digest('hex').toUpperCase();
  const secret = md5(merchantSecret);
  const hash = md5(merchantId + orderId + amount + currency + secret);

  const payload = {
    merchant_id: merchantId,
    return_url: process.env.PAYHERE_RETURN_URL || 'http://localhost:8080/return',
    cancel_url: process.env.PAYHERE_CANCEL_URL || 'http://localhost:8080/cancel',
    notify_url: process.env.PAYHERE_NOTIFY_URL || 'http://localhost:8080/payments/notify',
    order_id: orderId,
    items: 'Hotel Booking',
    amount,
    currency,
    first_name: 'Guest',
    last_name: 'User',
    email: 'guest@example.com',
    phone: '+94 70 000 0000',
    address: 'Address',
    city: 'Negombo',
    country: 'Sri Lanka',
    hash
  };
  res.json(payload);
});

// PayHere server-to-server notification
router.post('/notify', async (req, res) => {
  // Example verification: compute md5(merchant_id + order_id + payhere_amount + payhere_currency + status_code + md5(merchant_secret))
  try {
    const body = req.body || {};
    const merchantId = body.merchant_id;
    const orderId = body.order_id; // bookingReference
    const amount = body.payhere_amount;
    const currency = body.payhere_currency;
    const statusCode = body.status_code; // 2 = success
    const providedMd5 = (body.md5sig || '').toUpperCase();

    const md5 = (s) => crypto.createHash('md5').update(s).digest('hex').toUpperCase();
    const secret = md5(process.env.PAYHERE_MERCHANT_SECRET || 'sandbox_secret');
    const expected = md5(merchantId + orderId + amount + currency + statusCode + secret);

    if (expected !== providedMd5) {
      return res.status(400).send('INVALID_SIGNATURE');
    }

    const booking = await prisma.booking.findFirst({ where: { bookingReference: orderId } });
    if (!booking) return res.status(404).send('BOOKING_NOT_FOUND');

    const status = Number(statusCode) === 2 ? 'completed' : 'failed';
    await prisma.payment.create({ data: { bookingId: booking.id, method: 'payhere', amount: Math.round(Number(amount)), transaction: body.payment_id || null, status } });

    if (status === 'completed') {
      await prisma.booking.update({ where: { id: booking.id }, data: { status: 'confirmed' } });
    }

    res.status(200).send('OK');
  } catch (e) {
    console.error('notify error', e);
    res.status(500).send('ERROR');
  }
});

// Get payment status placeholder
router.get('/:bookingId', async (req, res, next) => {
  try {
    const id = Number(req.params.bookingId);
    const p = await prisma.payment.findFirst({ where: { bookingId: id }, orderBy: { createdAt: 'desc' } });
    res.json({ status: p?.status || 'pending' });
  } catch (e) { next(e); }
});

export default router;


