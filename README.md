# Sahulat — All-in-One Verified Service Marketplace (MERN Stack)

**Built for FemHack 2026 — Saylani IT (MWAD Batch 18)**

Sahulat is a production-structured full-stack service marketplace connecting households with verified professionals across Home Cleaning, Plumbing, Electrical, Healthcare, Tutoring, Home Maintenance, Household Services, Appliance Repair, and Pest Control.

---

## Folder Structure

```text
Sahulat/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB & ImageKit SDK initialization
│   │   ├── controllers/     # Auth, Provider, Service, Booking, Wallet, Notification, Admin
│   │   ├── middleware/      # JWT protect, RBAC authorize, Multer file validator, Error handler
│   │   ├── models/          # Mongoose schemas (User, ProviderProfile, Service, Booking, Wallet, Transaction, Notification, Review, Category, Counter)
│   │   ├── routes/          # Express REST API routers
│   │   ├── seed/            # Demo database seeder script
│   │   ├── services/        # ImageKit uploader, atomic tracking ID generator, notification dispatcher
│   │   ├── app.js           # Express application setup
│   │   └── server.js        # Express server and Vercel function entry point
│   ├── tests/               # Node native API smoke tests
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios client with JWT interceptor
│   │   ├── components/      # Navbar, DashboardLayout, ProtectedRoute, StatusBadge
│   │   ├── context/         # AuthContext, PollingContext, ToastContext
│   │   ├── pages/           # Public, Customer, Provider, and Admin dashboards
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── architecture-diagram/
│   └── architecture.md      # Mermaid system & booking state machine diagrams
├── postman-collection/
│   └── Sahulat-API.postman_collection.json
└── README.md
```

---

## Setup & Installation Instructions

### 1. Prerequisites
- **Node.js** v18+ installed
- **MongoDB Atlas** cluster URI (or local MongoDB URI)
- **ImageKit.io** free account (Public Key, Private Key, URL Endpoint)

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Open `backend/.env` and fill in your credentials:
```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_super_secret_jwt_key
ADMIN_INVITE_CODE=FEMHACK2026-ADMIN
IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_id
FRONTEND_URL=http://localhost:5173
```

Seed the database with demo users, verified providers, services, and bookings:
```bash
npm run seed
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
Open a second terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open **http://localhost:5173** in your browser.

### Vercel Deployment
Deploy `backend` and `frontend` as separate Vercel projects, setting each project’s root directory
to its respective folder. Configure `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL`, and the required
ImageKit variables in the backend project. Set `NODE_ENV=production` there. In the frontend
project, set `VITE_API_URL` to the deployed backend URL ending in `/api`. The frontend rewrite
supports React Router deep links.

---

## Demo Credentials (After Running `npm run seed`)
All demo accounts use password: **`Password123!`**

| Role | Email | Notes |
| :--- | :--- | :--- |
| **Admin** | `admin@sahulat.pk` | Full platform analytics, document verification, CSV export |
| **Customer** | `customer@sahulat.pk` | Starts with PKR 15,000 wallet balance & active booking `SH-2026-0001` |
| **Provider (Verified)** | `provider@sahulat.pk` | Verified specialist with active services & incoming bookings |
| **Provider (Verified)** | `cleaning@sahulat.pk` | Verified home cleaning provider |
| **Provider (Verified)** | `household@sahulat.pk` | Verified household services provider |
| **Provider (Verified)** | `appliances@sahulat.pk` | Verified appliance repair provider |
| **Provider (Verified)** | `pestcontrol@sahulat.pk` | Verified pest control provider |
| **Provider (Pending)** | `bilal.pending@sahulat.pk` | Pending admin document approval |
| **Admin Invite Code** | `FEMHACK2026-ADMIN` | Required if registering a new Admin account |

The seeded marketplace includes five bookable service listings in each of the nine service categories.

---

## Key Security & Architectural Highlights
1. **ImageKit-Only Media Pipeline:** Multer validates MIME types (`JPEG`, `PNG`, `WEBP`, `PDF`) and 5MB size limit in memory before streaming to ImageKit. Private keys remain strictly on the backend.
2. **Backend-Enforced Booking Lifecycle:** Transitions (`Requested → Accepted → On the way → In Progress → Completed`) are validated server-side with immutable `statusHistory` audit logs and atomic tracking numbers (`SH-2026-0001`).
3. **Idempotent Wallet Payments:** Every top-up and booking payment requires a unique `idempotencyKey`, uses server-stored prices (never trusting frontend amounts), and performs atomic MongoDB balance checks (`balance: { $gte: chargeAmount }`) to prevent overdrafts or double charges.
4. **Serverless-Friendly Updates:** JWT-protected APIs serve persistent notifications; customer, provider, and admin dashboards refresh their data every five seconds without persistent connections.
