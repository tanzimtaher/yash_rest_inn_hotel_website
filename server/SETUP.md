# Server Setup Instructions

## 1. Create Environment File

Create a `.env` file in the `server/` directory with the following content:

```env
# Database Configuration
DATABASE_URL="mysql://root:password@localhost:3306/yash_rest_inn"

# JWT Secrets
JWT_ACCESS_SECRET="your-access-secret-key-here"
JWT_REFRESH_SECRET="your-refresh-secret-key-here"

# PayHere Configuration
PAYHERE_MERCHANT_ID="1211149"
PAYHERE_MERCHANT_SECRET="sandbox_secret"
PAYHERE_RETURN_URL="http://localhost:8000/booking.html?status=success"
PAYHERE_CANCEL_URL="http://localhost:8000/booking.html?status=cancelled"
PAYHERE_NOTIFY_URL="http://localhost:8080/payments/notify"

# Server Configuration
PORT=8080
NODE_ENV="development"
```

## 2. Install Dependencies

```bash
cd server
npm install
```

## 3. Setup Database

```bash
# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate -- --name init

# Open Prisma Studio to seed data
npm run prisma:studio
```

## 4. Seed Initial Data

In Prisma Studio, create the following data:

### Room Types
- Single Room: AC Price: 4500, Non-AC Price: 4000
- Luxury Double Room: AC Price: 6000, Non-AC Price: 5500  
- Deluxe Triple Room: AC Price: 6500, Non-AC Price: 6000

### Rooms
Create individual rooms for each room type (e.g., Room 101, 102, 103 for Single rooms)

## 5. Start Server

```bash
npm run dev
```

The API will be available at `http://localhost:8080`

## 6. Test Content Management

1. Go to `http://localhost:8000/admin/index.html`
2. Navigate to "Content Management" 
3. Edit homepage content
4. Save changes
5. Visit `http://localhost:8000/index.html` to see changes
