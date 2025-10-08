import { Router } from 'express';
import crypto from 'crypto';

const router = Router();

// Demo booking store (match bookings module in-memory)
const bookingStore = new Map();

// Helper the bookings module can call to sync (for demo only)
export function syncBooking(booking) { bookingStore.set(String(booking.id), booking); }

// Create PayHere payment payload
router.post('/create', (req, res) => {
  const { bookingId } = req.body || {};
  if (!bookingId) return res.status(400).json({ message: 'bookingId required' });
  const booking = bookingStore.get(String(bookingId));
  if (!booking) return res.status(404).json({ message: 'Booking not found' });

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
    first_name: booking.guest?.firstName || 'Guest',
    last_name: booking.guest?.lastName || 'User',
    email: booking.guest?.email,
    phone: booking.guest?.phone,
    address: 'Address',
    city: 'Negombo',
    country: 'Sri Lanka',
    hash
  };
  res.json(payload);
});

// PayHere server-to-server notification
router.post('/notify', (req, res) => {
  // Validate signature/hash here based on PayHere docs.
  // Update booking/payment status accordingly.
  res.status(200).send('OK');
});

// Get payment status placeholder
router.get('/:bookingId', (req, res) => {
  const booking = bookingStore.get(String(req.params.bookingId));
  if (!booking) return res.status(404).json({ message: 'Not found' });
  res.json({ status: booking.status || 'pending' });
});

export default router;


