# Restaurant Reservation System - Backend API

RESTful API for managing restaurant table reservations with JWT authentication and role-based access control.

## 🛠️ Technology Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

## 📋 Prerequisites

- Node.js v14 or higher
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## 🚀 Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Create a `.env` file in the root directory:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/restaurant-reservation
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

**Important**: Change the `JWT_SECRET` to a strong, random string in production.

### 3. Database Setup

Seed the database with initial tables:

```bash
npm run seed
```

This will create 10 tables with varying capacities:
- 2 tables for 2 guests
- 3 tables for 4 guests
- 2 tables for 6 guests
- 2 tables for 8 guests
- 1 table for 10 guests

### 4. Start the Server

**Development mode** (with auto-reload):
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

The server will start on `http://localhost:5000`

## 📁 Project Structure

```
backend/
├── config/
│   └── db.js                      # MongoDB connection
├── controllers/
│   ├── authController.js          # Authentication logic
│   ├── reservationController.js   # User reservation operations
│   ├── adminController.js         # Admin operations
│   └── tableController.js         # Table management
├── middleware/
│   ├── auth.js                    # JWT authentication
│   ├── role.js                    # Role-based authorization
│   ├── validate.js                # Input validation
│   └── errorHandler.js            # Global error handling
├── models/
│   ├── User.js                    # User schema with password hashing
│   ├── Table.js                   # Table schema
│   └── Reservation.js             # Reservation schema
├── routes/
│   ├── authRoutes.js              # Authentication endpoints
│   ├── reservationRoutes.js       # Reservation endpoints
│   ├── adminRoutes.js             # Admin endpoints
│   └── tableRoutes.js             # Table endpoints
├── scripts/
│   └── seedTables.js              # Database seeding script
├── .env.example                   # Environment variables template
├── .gitignore
├── app.js                         # Express app configuration
├── server.js                      # Server entry point
├── package.json
└── README.md
```

## 🔐 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "user"  // "user" or "admin"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    }
  }
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Reservation Endpoints (User)

#### Create Reservation
```http
POST /api/reservations
Authorization: Bearer <token>
Content-Type: application/json

{
  "date": "2025-01-20",
  "timeSlot": "18:00",
  "guests": 4
}
```

**Valid Time Slots:**
- 09:00, 10:00, 11:00, 12:00
- 13:00, 14:00, 15:00, 16:00
- 17:00, 18:00, 19:00, 20:00
- 21:00, 22:00

**Response:**
```json
{
  "success": true,
  "message": "Reservation created successfully",
  "data": {
    "_id": "reservation_id",
    "user": {
      "_id": "user_id",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "table": {
      "_id": "table_id",
      "tableNumber": 3,
      "capacity": 4
    },
    "date": "2025-01-20T00:00:00.000Z",
    "timeSlot": "18:00",
    "guests": 4,
    "status": "confirmed"
  }
}
```

#### Get My Reservations
```http
GET /api/reservations
Authorization: Bearer <token>
```

#### Cancel Reservation
```http
DELETE /api/reservations/:id
Authorization: Bearer <token>
```

### Admin Endpoints

#### Get All Reservations
```http
GET /api/admin/reservations
Authorization: Bearer <admin_token>

# Optional query parameters:
# ?date=2025-01-20
# ?status=confirmed
```

#### Get Reservations by Date
```http
GET /api/admin/reservations/date/:date
Authorization: Bearer <admin_token>
```

#### Get Dashboard Statistics
```http
GET /api/admin/stats
Authorization: Bearer <admin_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalReservations": 45,
    "todayReservations": 8,
    "confirmedReservations": 30,
    "totalTables": 10
  }
}
```

#### Cancel Any Reservation (Admin)
```http
DELETE /api/admin/reservations/:id
Authorization: Bearer <admin_token>
```

#### Update Reservation (Admin)
```http
PUT /api/admin/reservations/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "date": "2025-01-21",
  "timeSlot": "19:00",
  "guests": 6,
  "tableId": "table_id"
}
```

### Table Endpoints

#### Get All Tables
```http
GET /api/tables
```

#### Create Table (Admin Only)
```http
POST /api/tables
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "tableNumber": 11,
  "capacity": 4
}
```

#### Update Table (Admin Only)
```http
PUT /api/tables/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "capacity": 6,
  "isAvailable": true
}
```

#### Delete Table (Admin Only)
```http
DELETE /api/tables/:id
Authorization: Bearer <admin_token>
```

## 🔒 Authentication & Authorization

### Authentication Flow

1. User registers or logs in
2. Server returns JWT token
3. Client includes token in `Authorization` header for protected routes
4. Server validates token and extracts user information

### Token Format
```
Authorization: Bearer <jwt_token>
```

### Token Expiration
- Tokens expire after 7 days
- User must login again after expiration

### Role-Based Access

**User Role:**
- Can create, view, and cancel own reservations
- Cannot access admin endpoints

**Admin Role:**
- All user permissions
- Can view all reservations
- Can cancel/update any reservation
- Can manage tables
- Access to dashboard statistics

## 🎯 Business Logic

### Reservation Availability Algorithm

1. **Input Validation:**
   - Date must be today or future
   - Time slot must be valid (09:00-22:00)
   - Guests must be between 1-20

2. **Table Selection:**
   - Find all tables with capacity >= requested guests
   - Sort by capacity (ascending) to use smallest suitable table

3. **Conflict Detection:**
   - Check if table is already booked for same date + time slot
   - Only check reservations with status "confirmed"

4. **Assignment:**
   - Assign first available table that meets criteria
   - If no table available, return error

5. **Confirmation:**
   - Create reservation with status "confirmed"
   - Return reservation details with assigned table

### Data Models

#### User Model
```javascript
{
  name: String (required, 2-50 chars),
  email: String (required, unique, valid email),
  password: String (required, min 6 chars, hashed),
  role: String (enum: ["user", "admin"], default: "user"),
  timestamps: true
}
```

#### Table Model
```javascript
{
  tableNumber: Number (required, unique, positive),
  capacity: Number (required, 1-20),
  isAvailable: Boolean (default: true),
  timestamps: true
}
```

#### Reservation Model
```javascript
{
  user: ObjectId (ref: "User", required),
  table: ObjectId (ref: "Table", required),
  date: Date (required),
  timeSlot: String (required, enum: time slots),
  guests: Number (required, 1-20),
  status: String (enum: ["confirmed", "cancelled", "completed"], default: "confirmed"),
  timestamps: true
}
```

## 🛡️ Security Features

1. **Password Security:**
   - Passwords hashed using bcrypt with salt rounds
   - Never stored or returned in plain text

2. **JWT Security:**
   - Tokens signed with secret key
   - Includes user ID and role
   - Expires after 7 days

3. **Input Validation:**
   - All inputs validated before processing
   - Mongoose schema validation
   - Custom validation middleware

4. **Authorization:**
   - Middleware checks user roles
   - Users can only access their own data
   - Admins have elevated privileges

5. **Error Handling:**
   - Comprehensive error messages
   - No sensitive data exposed
   - Proper HTTP status codes

## 🚨 Error Handling

### Error Response Format
```json
{
  "success": false,
  "message": "Error description here"
}
```

### Common Error Codes

- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (resource doesn't exist)
- `500` - Internal Server Error

### Example Errors

**Validation Error:**
```json
{
  "success": false,
  "message": "Email is required, Password must be at least 6 characters"
}
```

**Authentication Error:**
```json
{
  "success": false,
  "message": "Invalid token. Please login again."
}
```

**Authorization Error:**
```json
{
  "success": false,
  "message": "Access denied. Insufficient permissions."
}
```

**Business Logic Error:**
```json
{
  "success": false,
  "message": "No tables available for 18:00 on 2025-01-20"
}
```

## 📊 Database Indexes

For optimal performance, the following indexes are created:

**Reservation Collection:**
- `{ date: 1, timeSlot: 1, table: 1 }` - For conflict detection
- `{ user: 1, status: 1 }` - For user's reservations


## 📦 Dependencies

```json
{
  "bcryptjs": "^2.4.3",      // Password hashing
  "cors": "^2.8.5",          // CORS middleware
  "dotenv": "^16.0.3",       // Environment variables
  "express": "^4.18.2",      // Web framework
  "jsonwebtoken": "^9.0.0",  // JWT authentication
  "mongoose": "^7.0.3"       // MongoDB ODM
}
```


## 📝 Notes

- All dates are stored as Date objects in UTC
- Time slots are stored as strings (HH:MM format)
- Passwords are automatically hashed before saving
- Deleted reservations are marked as "cancelled", not removed from database

