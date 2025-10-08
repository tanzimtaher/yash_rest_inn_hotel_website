# Yash Rest Inn API (Node.js)

## Quick start
1. Create a `.env` file (see keys in the product brief appendix). Example:
```
DATABASE_URL=mysql://USER:PASS@HOST:3306/yash_rest_inn
JWT_ACCESS_SECRET=change_me
JWT_REFRESH_SECRET=change_me
PAYHERE_MERCHANT_ID=xxxxxx
PAYHERE_MERCHANT_SECRET=xxxxxxxx
PAYHERE_RETURN_URL=http://localhost:8080/payment/return
PAYHERE_CANCEL_URL=http://localhost:8080/payment/cancel
PAYHERE_NOTIFY_URL=http://localhost:8080/payments/notify
```
2. Install deps:
```
cd server
npm install
```
3. Run dev:
```
npm run dev
```
API at `http://localhost:8080`.

### Prisma & DB
```
npm run prisma:generate
# For dev migrations after editing schema.prisma
npm run prisma:migrate -- --name init
```

## Endpoints (MVP)
- GET /health
- POST /auth/login, POST /auth/refresh
- GET /rooms, GET /rooms/:id
- GET /availability?roomTypeId&checkIn&checkOut
- POST /bookings, GET /bookings/:id
- POST /payments/create, POST /payments/notify, GET /payments/:bookingId

## Notes
- Routes use in-memory data; swap to MySQL via Prisma/Knex and your schema.
- PayHere hash is server-generated in /payments/create; verify latest docs.
- Add validation, role guards, and production security per the appendix.
