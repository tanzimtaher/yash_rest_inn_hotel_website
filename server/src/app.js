import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import authRouter from './modules/auth/routes.js';
import roomsRouter from './modules/rooms/routes.js';
import availabilityRouter from './modules/availability/routes.js';
import bookingsRouter from './modules/bookings/routes.js';
import paymentsRouter from './modules/payments/routes.js';
import guestsRouter from './modules/guests/routes.js';
import contentRouter from './modules/content/routes.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: '*', methods: ['GET','POST','PUT','PATCH','DELETE'] }));
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => res.json({ ok: true, ts: Date.now() }));

app.use('/auth', authRouter);
app.use('/rooms', roomsRouter);
app.use('/availability', availabilityRouter);
app.use('/bookings', bookingsRouter);
app.use('/payments', paymentsRouter);
app.use('/guests', guestsRouter);
app.use('/content', contentRouter);

// Centralized error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[ERROR]', err);
  const status = err.status || 500;
  res.status(status).json({ code: status, message: err.message || 'Internal Server Error' });
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});


