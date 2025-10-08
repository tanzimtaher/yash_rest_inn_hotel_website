# Yash Rest Inn API (Node.js)

## Quick start
1. Create a `.env` file (see keys in the product brief appendix).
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
