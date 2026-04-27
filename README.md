# � RTVTBS - Real Time Vehicle Tracking and Seat Booking System

A complete full-stack smart transport booking web application with live vehicle tracking, seat booking, payments, and admin management.

## 📋 Features Overview

### ✅ User Features
- **Smart Search** - Find vehicles by source/destination with filters and sorting
- **Seat Booking** - Visual seat selection with interactive bus layout
- **Live Tracking** - Real-time GPS tracking with Leaflet + OpenStreetMap
- **Payment Integration** - Multiple payment methods (Card, UPI, NetBanking)
- **E-Tickets** - Automatic PDF generation and download
- **Booking Management** - View, track, and cancel bookings
- **Ratings & Reviews** - Rate drivers and vehicles
- **User Dashboard** - Complete booking history and profile

### 🚗 Driver Features
- **Vehicle Registration** - Register vehicles with full details
- **Live Location** - Share real-time GPS every 5 seconds
- **Trip Management** - Manage active trips and bookings
- **Earnings Dashboard** - Track revenue and completed trips
- **Verified Badge** - Get admin verification
- **Driver Dashboard** - Full control center

### 🛡️ Admin Features
- **Driver Verification** - Approve/reject driver applications
- **Vehicle Management** - Verify and manage all vehicles
- **Booking Monitor** - View all bookings in real-time
- **Revenue Analytics** - Track platform earnings
- **Route Management** - Create and manage routes
- **Dashboard Stats** - Complete platform analytics

## 🛠️ Tech Stack

### Frontend
- React.js, Vite, Tailwind CSS
- React Router, Axios
- Socket.io Client
- Leaflet Maps
- jsPDF (tickets)
- React Hot Toast (notifications)
- Lucide Icons

### Backend
- Node.js, Express.js
- MongoDB + Mongoose
- Socket.io
- JWT Authentication
- bcryptjs (password hashing)
- CORS support

## 📁 Project Structure

```
project/
├── client/                      # React Frontend
│   ├── src/
│   │   ├── components/         # Reusable components
│   │   ├── context/            # Auth & Theme context
│   │   ├── pages/              # 11+ page components
│   │   └── utils/              # API & helpers
│   └── package.json
│
├── server/                      # Node.js Backend
│   ├── models/                 # MongoDB schemas
│   ├── routes/                 # API endpoints
│   ├── middleware/             # Auth middleware
│   ├── index.js                # Server entry
│   └── package.json
│
└── package.json               # Root scripts
```

## 🚀 Quick Start

### Prerequisites
- Node.js v14+
- MongoDB (local or Atlas)
- npm/yarn

### Installation

1. **Clone & Setup**
   ```bash
   cd "real time vehicle tracking and seat booking system"
   npm install-all
   ```

2. **Configure Backend** (`server/.env`)
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/rtvtbs
   JWT_SECRET=rtvtbs_super_secret_jwt_key_2024
   CLIENT_URL=http://localhost:5173
   ```

3. **Start Services**
   ```bash
   npm run dev  # Both server + client
   # OR separately:
   npm run server   # Terminal 1
   npm run client   # Terminal 2
   ```

4. **Access**
   - Frontend: http://localhost:5173
   - Backend: http://localhost:5000

## 📡 Core APIs

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/driver-register` - Driver registration
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Vehicles & Search
- `GET /api/vehicles` - All vehicles with filters
- `POST /api/vehicles/search` - Search by route (core feature)
- `GET /api/vehicles/:id` - Vehicle details
- `POST /api/vehicles/driver/register` - Driver registers vehicle

### Bookings
- `POST /api/bookings/create` - Create booking
- `GET /api/bookings/user/me` - User's bookings
- `PUT /api/bookings/cancel/:id` - Cancel booking
- `GET /api/bookings/user/all` - All bookings (admin)

### Live Tracking
- `POST /api/location/update` - Update location (driver)
- `GET /api/location/live/:vehicleId` - Get vehicle location

### Payments
- `POST /api/payments/create` - Process payment
- `GET /api/payments/history` - Payment history

### Ratings
- `POST /api/ratings/create` - Rate vehicle/driver
- `GET /api/ratings/vehicle/:vehicleId` - Vehicle ratings

### Admin
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/drivers` - All drivers
- `PUT /api/admin/drivers/:id/verify` - Verify driver
- `GET /api/admin/vehicles` - All vehicles
- `GET /api/admin/bookings` - All bookings

## 🎨 Pages

1. **Home Page** - Landing page with features
2. **Login/Register** - User authentication
3. **Driver Registration** - Register as driver
4. **Search Page** - Find vehicles (Main feature)
5. **Vehicle Details** - Full vehicle info + booking
6. **Seat Booking** - Select seats visually
7. **Payment** - Process payment
8. **User Dashboard** - My bookings
9. **Driver Dashboard** - My vehicles & trips
10. **Admin Dashboard** - Management panel
11. **Live Tracking** - Track vehicle in real-time
12. **My Bookings** - Booking history

## 🔐 Authentication & Roles

### JWT Token System
- 7-day expiration
- Stored in localStorage
- Sent in Authorization header
- Auto-login on refresh if valid

### Roles
- **user** - Passenger (default)
- **driver** - Vehicle operator (needs admin verification)
- **admin** - Platform administrator

## 📍 Live Tracking Flow

### Driver Updates (every 5 seconds)
```
Driver Location (GPS) 
  → API `/api/location/update`
  → MongoDB LiveLocation
  → Socket.io broadcast
  → Connected users receive update
  → Leaflet map updates marker
```

### User View
- Subscribe to vehicle tracking room
- Receive real-time coordinates
- Auto-pan map to vehicle
- Show ETA countdown
- Receive driver info

## 💳 Booking & Payment Flow

1. **Search** - Enter source/destination
2. **Results** - See matching vehicles with tags (Cheapest/Fastest/Rated)
3. **Details** - View full vehicle info
4. **Select Seats** - Choose seats from visual layout
5. **Summary** - Review booking
6. **Payment** - Pay via Card/UPI/NetBanking
7. **Confirmation** - Get booking ID
8. **E-Ticket** - Download PDF ticket
9. **Track** - Live track vehicle
10. **Rate** - Rate after completion

## 📊 Database Models

### User
- Authentication fields (email, password hash)
- Profile (name, phone, avatar)
- Driver fields (license, aadhaar, verification status)
- Ratings (average + total count)

### Vehicle
- Basic info (name, number, type)
- Driver reference + verification
- Route info (source, destination, ETA)
- Seat management (total, available)
- Pricing and amenities
- Documents (RC, Insurance, Pollution cert)
- Ratings and images

### Booking
- References to user, vehicle, route
- Seat numbers selected
- Amount and status
- Refund management
- Journey date/time

### Payment
- Reference to booking
- Amount and method
- Payment status (pending/success/failed)
- Transaction reference

### LiveLocation
- Vehicle reference
- Latitude, longitude, speed, heading
- Timestamp for recency

### Rating
- Booking reference
- User + Vehicle + Driver references
- Rating (1-5) and comment
- Auto-updates vehicle & driver ratings

## 🎯 Key Workflow

### User Booking Flow
```
Search Route 
  → Get Vehicles List
  → Sort/Filter Results
  → View Vehicle Details
  → Select Seats
  → Review Summary
  → Make Payment
  → Get Booking Confirmation
  → Download E-Ticket
  → Track Live
  → Rate After Trip
```

### Driver Workflow
```
Register Driver Account
  → Await Admin Verification
  → Get Verified Badge
  → Register Vehicle
  → Set Route & Fare
  → Go Live (start location sharing)
  → View Bookings
  → Track Earnings
```

### Admin Workflow
```
View Dashboard Stats
  → Monitor Drivers (pending verification)
  → Approve/Reject Drivers
  → Monitor Vehicles
  → View All Bookings
  → Track Platform Revenue
  → Manage Routes
```

## 🔒 Security

- Passwords hashed with bcryptjs (10 rounds)
- JWT token based auth
- Role-based access control
- Protected API routes
- CORS configured
- Input validation
- XSS protection (React)

## 🎨 UI/UX Highlights

- **Dark Mode** - Full dark theme support
- **Responsive** - Mobile-first design
- **Modern** - Card-based layout
- **Interactive** - Smooth animations
- **Accessible** - Proper contrast & sizes
- **Real-time** - Live updates via Socket.io

## 📱 Responsive Design

- **Mobile** (< 640px) - Single column, touch-friendly
- **Tablet** (640-1024px) - Two columns
- **Desktop** (> 1024px) - Three+ columns, full features

## 🧪 Testing

### Create Test Data
```javascript
// Admin user for testing
{
  email: 'admin@rtvtbs.com',
  password: 'admin@123',
  role: 'admin'
}

// Test driver
{
  email: 'driver@test.com',
  password: 'driver@123',
  role: 'driver'
}

// Test user
{
  email: 'user@test.com',
  password: 'user@123',
  role: 'user'
}
```

### Test Routes
- Agra → Delhi
- Mumbai → Pune
- Bangalore → Hyderabad

## 📈 Performance

- Vite for fast development
- Code splitting with React
- Socket.io reduces polling
- Indexed MongoDB queries
- Image optimization
- Lazy component loading

## 🚀 Deployment

### Frontend (Vercel)
```bash
cd client
npm run build
# Deploy dist/
```

### Backend (Heroku/Railway)
```bash
cd server
git push heroku main
```

### Env Variables (Production)
- `MONGO_URI` - Production MongoDB
- `JWT_SECRET` - Secure random string
- `NODE_ENV=production`
- `CLIENT_URL` - Production frontend URL

## 📞 Troubleshooting

| Issue | Solution |
|-------|----------|
| MongoDB connection fails | Check MONGO_URI, ensure mongod running |
| CORS errors | Verify CLIENT_URL in env matches frontend |
| Payment fails | Check booking ID exists in DB |
| Location not updating | Ensure driver has permission for geolocation |
| Dark mode not working | Clear localStorage, refresh page |

## 📝 API Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "statusCode": 400
}
```

## 🔄 Real-time Features

- Live vehicle tracking
- Location updates every 5 seconds
- Instant booking confirmations
- Real-time chat potential
- Live notification system
- Socket.io for all real-time

## 💡 Future Enhancements

- [ ] Chat/customer support
- [ ] Multi-language support
- [ ] Advanced analytics
- [ ] Mobile app (React Native)
- [ ] ML-based recommendations
- [ ] Dynamic pricing
- [ ] Insurance options
- [ ] Ride sharing

## 📄 License

MIT License - Open source

## 🙏 Acknowledgments

- OpenStreetMap for maps
- MongoDB for database
- Socket.io for real-time
- React community

---

**Made with ❤️ using MERN Stack**

**Questions? Open an issue on GitHub** 🚀
│   ├── public/
│   └── package.json
│
├── server/                  # Node.js Backend
│   ├── models/              # User, Vehicle, Booking, Payment, LiveLocation, Route
│   ├── routes/              # auth, vehicles, bookings, payments, location, admin
│   ├── middleware/          # auth.js (JWT protect)
│   ├── index.js             # Entry point + Socket.io
│   └── package.json
│
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- npm

---

### 1. Clone / Navigate to project

```bash
cd "real time vehicle tracking and seat booking system"
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create `.env` file in `server/`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/rtvtbs
JWT_SECRET=your_super_secret_jwt_key_here
CLIENT_URL=http://localhost:5173
```

Start the server:

```bash
npm run dev
```

Server runs on: `http://localhost:5000`

---

### 3. Setup Frontend

```bash
cd client
npm install
npm run dev
```

Frontend runs on: `http://localhost:5173`

---

## 📌 Environment Variables

### Server (`server/.env`)

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/rtvtbs
JWT_SECRET=mysecretkey123
CLIENT_URL=http://localhost:5173
```

---

## 🔑 Default Roles

Register with any email and choose role:

| Role | Access |
|------|--------|
| `user` | Dashboard, Search, Book, Track, My Bookings |
| `driver` | Driver Panel, Start/End Trip, Broadcast Location |
| `admin` | Admin Panel, Manage Vehicles, View All Bookings, Stats |

> **Note:** To create an admin account, register normally, then update `role` to `admin` in MongoDB directly.

---

## 🌐 API Endpoints

### Auth
```
POST   /api/auth/register        Register new user
POST   /api/auth/login           Login user
```

### Vehicles
```
GET    /api/vehicles             Get all vehicles
GET    /api/vehicles/:id         Get vehicle by ID
POST   /api/vehicles             Add vehicle (Admin)
PUT    /api/vehicles/:id         Update vehicle (Admin)
DELETE /api/vehicles/:id         Delete vehicle (Admin)
```

### Bookings
```
POST   /api/bookings/create      Create booking
GET    /api/bookings/user/me     Get my bookings
GET    /api/bookings/user/:id    Get user bookings by ID
GET    /api/bookings/user/all    Get all bookings (Admin)
PUT    /api/bookings/cancel/:id  Cancel booking
```

### Payments
```
POST   /api/payments/create      Process payment
GET    /api/payments/history     Payment history
```

### Location
```
POST   /api/location/update      Update vehicle GPS
GET    /api/location/live        Get all live locations
```

### Admin
```
GET    /api/admin/stats          Dashboard statistics
GET    /api/admin/users          All users
GET    /api/admin/drivers        All drivers
```

---

## 📱 Pages

| # | Page | Route |
|---|------|-------|
| 1 | Home Page | `/` |
| 2 | Login | `/login` |
| 3 | Register | `/register` |
| 4 | User Dashboard | `/dashboard` |
| 5 | Live Tracking | `/tracking/:vehicleId` |
| 6 | Vehicle Details | `/vehicle/:vehicleId` |
| 7 | Seat Booking | `/booking/:vehicleId` |
| 8 | Payment | `/payment/:bookingId` |
| 9 | My Bookings | `/my-bookings` |
| 10 | Driver Dashboard | `/driver` |
| 11 | Admin Panel | `/admin` |

---

## 🎯 Key Features

- ✅ Real-time vehicle tracking with Socket.io + Leaflet/OpenStreetMap
- ✅ Interactive seat selection (bus layout with color coding)
- ✅ Dummy payment gateway (UPI / Card / Net Banking / Wallet)
- ✅ PDF ticket & receipt download
- ✅ Booking cancellation + refund tracking
- ✅ Dark mode with localStorage persistence
- ✅ JWT-based authentication (User / Driver / Admin)
- ✅ Admin panel with stats, CRUD for vehicles, all bookings
- ✅ Driver panel with GPS broadcasting (real & simulated)
- ✅ Fully responsive design

---

## 👨‍💻 Project Info

- **Type:** Final Year Mini Project
- **Domain:** Transport & Logistics
- **Stack:** MERN + Socket.io
- **Theme:** Blue & White, Dark Mode

---

*Built with ❤️ using React, Node.js, MongoDB, Socket.io, Leaflet*
