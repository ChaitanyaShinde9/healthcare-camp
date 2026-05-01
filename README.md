# 🏥 MediCamp — Healthcare Camp Management System

> A free, open-source web application for NGOs to manage free medical camps efficiently.
> Built for rural healthcare workers who need a simple, offline-ready tool.

---

## ✨ Features

| Module | Features |
|---|---|
| **Patient Registration** | Auto-ID, vitals capture, chief complaint, village/address |
| **Doctor Assignment** | Assign doctors to patients, track availability, toggle busy/available |
| **Medicine Inventory** | Add/restock medicines, low-stock alerts, auto-deduct on prescription |
| **Prescription Flow** | Full workflow: Register → Assign → Diagnose → Prescribe → Discharge |
| **Dashboard** | Live stats: queue depth, today's patients, doctor availability, stock alerts |
| **Authentication** | JWT-based login, roles: Admin / Volunteer / Doctor |

---

## 🛠 Tech Stack

- **Frontend**: React.js (Create React App) + React Router v6
- **Backend**: Node.js + Express.js
- **Database**: MongoDB + Mongoose
- **Auth**: JWT (jsonwebtoken) + bcryptjs
- **API Testing**: Postman (collection included)
- **HTTP Client**: Axios

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone & Setup Backend

```bash
cd backend
cp .env.example .env
# Edit .env: set MONGODB_URI and JWT_SECRET
npm install
npm run dev
```

Backend runs on **http://localhost:5000**

### 2. Setup Frontend

```bash
cd frontend
npm install
npm start
```

Frontend runs on **http://localhost:3000**

### 3. Create First Admin Account

Open the app → click "Register" tab → set role to "Admin" → create your account.

---

## 📁 Project Structure

```
healthcare-camp/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── middleware/
│   │   └── auth.js                # JWT protect + adminOnly
│   ├── models/
│   │   ├── Patient.js             # Patient schema
│   │   ├── Doctor.js              # Doctor schema
│   │   ├── Medicine.js            # Medicine inventory schema
│   │   └── User.js                # Auth user schema
│   ├── routes/
│   │   ├── auth.js                # /api/auth/*
│   │   ├── patients.js            # /api/patients/*
│   │   ├── doctors.js             # /api/doctors/*
│   │   └── medicines.js           # /api/medicines/*
│   ├── server.js                  # Entry point + /api/dashboard
│   ├── .env.example               # Environment template
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── context/
│       │   └── AuthContext.js     # Auth state (login/logout)
│       ├── utils/
│       │   └── api.js             # Axios instance with interceptors
│       ├── components/
│       │   └── Layout.js          # Sidebar navigation layout
│       ├── pages/
│       │   ├── Login.js           # Login / Register page
│       │   ├── Dashboard.js       # Camp overview & quick actions
│       │   ├── Patients.js        # Patient list + registration modal
│       │   ├── PatientDetail.js   # Patient detail + assign + prescribe
│       │   ├── Doctors.js         # Doctor management
│       │   └── Medicines.js       # Inventory management
│       ├── App.js                 # Routes
│       ├── index.js
│       └── index.css              # Design system
│
└── MediCamp-API.postman_collection.json
```

---

## 🔁 Patient Flow

```
Registration → [Waiting Queue]
      ↓
Doctor Assigned → [In Consultation]
      ↓
Prescription Added → [Prescribed] (medicines auto-deducted from stock)
      ↓
Discharged → [Discharged]
```

---

## 🌐 API Reference

### Base URL
`http://localhost:5000/api`

All routes except `/auth/login` and `/auth/register` require:
```
Authorization: Bearer <token>
```

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Create account |
| POST | `/auth/login` | Login → returns JWT |
| GET | `/auth/me` | Current user |

### Patients
| Method | Endpoint | Description |
|---|---|---|
| GET | `/patients` | List (filter: status, search, date) |
| POST | `/patients` | Register new patient |
| GET | `/patients/:id` | Get patient details |
| PUT | `/patients/:id` | Update patient |
| PUT | `/patients/:id/assign-doctor` | Assign doctor |
| PUT | `/patients/:id/prescribe` | Add prescription + deduct stock |
| PUT | `/patients/:id/discharge` | Mark discharged |
| GET | `/patients/stats/summary` | Today's stats |

### Doctors
| Method | Endpoint | Description |
|---|---|---|
| GET | `/doctors` | List doctors |
| POST | `/doctors` | Add doctor |
| PUT | `/doctors/:id` | Update doctor |
| PUT | `/doctors/:id/toggle-availability` | Toggle busy/available |
| DELETE | `/doctors/:id` | Remove doctor |

### Medicines
| Method | Endpoint | Description |
|---|---|---|
| GET | `/medicines` | List (filter: category, lowStock, search) |
| POST | `/medicines` | Add medicine |
| PUT | `/medicines/:id` | Update details |
| PUT | `/medicines/:id/restock` | Add stock quantity |
| DELETE | `/medicines/:id` | Deactivate |
| GET | `/medicines/stats/inventory` | Inventory summary |

### Dashboard
| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard` | All summary stats |

---

## 🧪 Postman Testing

1. Import `MediCamp-API.postman_collection.json` into Postman
2. Collection uses variables: `baseUrl`, `token`, `patientId`, `doctorId`, `medicineId`
3. Run **Register User** or **Login** first — token is auto-saved
4. All subsequent requests use the saved token automatically

### Suggested Test Order
1. Register/Login → get token
2. Add Doctor
3. Add Medicine(s)
4. Register Patient
5. Assign Doctor to Patient
6. Add Prescription (medicines auto-deducted)
7. Discharge Patient

---

## 🌍 Deployment

### Backend (Railway / Render / EC2)
```bash
# Set these env vars in your hosting platform:
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/medicamp
JWT_SECRET=your-strong-random-secret
NODE_ENV=production
FRONTEND_URL=https://your-frontend-url.com
```

### Frontend (Vercel / Netlify)
```bash
# Set env var:
REACT_APP_API_URL=https://your-backend-url.com/api
npm run build
```

### MongoDB Atlas (Free Tier)
- Create cluster at mongodb.com/atlas
- Create database user
- Whitelist your server IP
- Use the connection string as `MONGODB_URI`

---

## 📱 For Small Scale Camps (Offline Use)

Run both backend and frontend on a **single laptop** connected to a **mobile hotspot**. All volunteers connect to the same WiFi — the system works as a local LAN app. No internet required once running.

Recommended hardware:
- 1x Laptop (server)
- Any smartphone/tablet (for volunteers to register patients)
- All devices on same WiFi network

---

## 🤝 Contributing

Built for NGOs. Free to use, modify, and distribute.
PRs welcome for: Hindi/regional language support, offline PWA mode, report export (PDF), QR patient cards.

---

## 📄 License

MIT — Free for all NGOs and humanitarian use.
