# EcoNest – Eco-Friendly eCommerce Application

A full-featured eCommerce platform with **cart management**, **address management**, **pincode-based serviceability checks**, and **role-based access control**. Built with **React**, **Node.js/Express**, and **MongoDB**.

---

## 📖 Table of Contents

- [Features](#-features)
- [Folder Structure](#-folder-structure)
- [Quick Start Guide (CLI)](#-quick-start-guide-cli-commands)
- [Setup Checklist](#-setup-checklist)
- [Daily Development Workflow](#-daily-development-workflow)
- [Detailed Setup Instructions](#-detailed-setup-instructions)
  - [Prerequisites](#prerequisites)
  - [Installation Steps](#installation-steps)
  - [Troubleshooting](#troubleshooting)
- [Testing the Application](#-testing-the-application)
- [CLI Command Reference](#-cli-command-reference)
- [Development Scripts](#-development-scripts-packagejson)
- [API Endpoints](#-api-endpoints)
- [Tech Stack](#-tech-stack)
- [Project Structure Details](#-project-structure-details)
- [Key Features Explained](#-key-features-explained)
- [Deployment](#-deployment-recommendations)

---

## ✨ Features

### Customer Features
- 🛒 **Shopping Cart** – Add to cart with quantity controls, real-time price updates
- 📍 **Pincode Serviceability** – Two-phase delivery check (static + radius-based warehouse distance)
- 📮 **Address Management** – Add/edit/delete multiple shipping addresses, set default address
- 🔍 **Product Search** – Real-time search with debouncing
- 🔐 **Authentication** – Secure JWT-based login/register

### Admin Features
- 📦 **Product Management** – Full CRUD with image upload
- 🗺️ **Pincode Management** – Manage serviceable pincodes and warehouses
- 📊 **Dashboard** – Product listing with edit/delete actions

---

## 📁 Folder Structure

```
EcoNestProject/
├── backend/
│   ├── config/
│   │   └── db.js                # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # Login / Register / Me
│   │   └── productController.js # CRUD for products
│   ├── middleware/
│   │   ├── auth.js              # JWT verify + admin gate
│   │   └── upload.js            # Multer image upload
│   ├── models/
│   │   ├── User.js              # User schema (admin/customer)
│   │   └── Product.js           # Product schema
│   ├── routes/
│   │   ├── authRoutes.js        # /api/auth/*
│   │   └── productRoutes.js     # /api/products/*
│   ├── seed/
│   │   └── seed.js              # Sample data seeder
│   ├── uploads/                 # Uploaded product images
│   ├── .env                     # Environment variables
│   ├── package.json
│   └── server.js                # Express entry point
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AdminRoute.jsx   # Admin role guard
│   │   │   ├── Navbar.jsx       # Responsive nav bar
│   │   │   ├── PrivateRoute.jsx # Auth guard
│   │   │   └── ProductCard.jsx  # Product display card
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Global auth state
│   │   ├── pages/
│   │   │   ├── AddProduct.jsx   # Admin: add product form
│   │   │   ├── AdminDashboard.jsx # Admin: product table
│   │   │   ├── EditProduct.jsx  # Admin: edit product form
│   │   │   ├── HomePage.jsx     # Customer: product grid + search
│   │   │   ├── LoginPage.jsx    # Login form
│   │   │   └── RegisterPage.jsx # Register form
│   │   ├── services/
│   │   │   └── api.js           # Axios HTTP client
│   │   ├── App.jsx              # Root component + routes
│   │   ├── index.css            # Tailwind + global styles
│   │   └── main.jsx             # React entry point
│   ├── .env
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
│
└── README.md
```

---

## 🚀 Quick Start Guide (CLI Commands)

### For Windows (PowerShell)

```powershell
# 1. Install prerequisites (if not already installed)
winget install Git.Git
winget install OpenJS.NodeJS.LTS
winget install MongoDB.Server --accept-package-agreements --accept-source-agreements

# 2. Start MongoDB service
net start MongoDB

# 3. Clone the repository
git clone <repository-url>
cd EcoNestProject

# 4. Install backend dependencies
cd backend
npm install

# 5. Install frontend dependencies
cd ..\frontend
npm install

# 6. Seed the database (from backend folder)
cd ..\backend
npm run seed

# 7. Start backend server (Terminal 1)
node server.js
# Expected: "🚀 Server running on http://localhost:5000"

# 8. Start frontend dev server (Terminal 2 - open new terminal)
cd ..\frontend
npx vite --port 3000
# Expected: "➜ Local: http://localhost:3000/"
```

### For Mac/Linux (Bash/Zsh)

```bash
# 1. Install prerequisites (if not already installed)
brew install git
brew install node
brew tap mongodb/brew
brew install mongodb-community

# 2. Start MongoDB service
brew services start mongodb-community

# 3. Clone the repository
git clone <repository-url>
cd EcoNestProject

# 4. Install backend dependencies
cd backend
npm install

# 5. Install frontend dependencies
cd ../frontend
npm install

# 6. Seed the database (from backend folder)
cd ../backend
npm run seed

# 7. Start backend server (Terminal 1)
node server.js
# Expected: "🚀 Server running on http://localhost:5000"

# 8. Start frontend dev server (Terminal 2 - open new terminal)
cd ../frontend
npx vite --port 3000
# Expected: "➜ Local: http://localhost:3000/"
```

**Next:** Open your browser and navigate to `http://localhost:3000`

**Test Login:**
- Customer: `jane@econest.com` / `customer123`
- Admin: `admin@econest.com` / `admin123`

---

## ✅ Setup Checklist

Use this checklist to ensure you've completed all setup steps:

- [ ] **Prerequisites Installed**
  - [ ] Node.js (v18+) and npm installed
  - [ ] MongoDB installed and running
  - [ ] Git installed

- [ ] **Project Setup**
  - [ ] Repository cloned
  - [ ] Backend dependencies installed (`npm install` in backend/)
  - [ ] Frontend dependencies installed (`npm install` in frontend/)

- [ ] **Database**
  - [ ] MongoDB service is running
  - [ ] Database seeded with sample data (`npm run seed`)

- [ ] **Servers Running**
  - [ ] Backend server running on http://localhost:5000
  - [ ] Frontend dev server running on http://localhost:3000

- [ ] **Verification**
  - [ ] Can access application at http://localhost:3000
  - [ ] Can login as customer (jane@econest.com / customer123)
  - [ ] Can login as admin (admin@econest.com / admin123)

---

## 🔄 Daily Development Workflow

**First Time Setup** (do once):
1. Install prerequisites (Node.js, MongoDB, Git)
2. Clone repository
3. Install dependencies (backend + frontend)
4. Seed database

**Daily Development** (each time you work):

**Windows:**
```powershell
# Terminal 1 - Start MongoDB (if not auto-started)
net start MongoDB

# Terminal 2 - Start Backend
cd backend
node server.js

# Terminal 3 - Start Frontend
cd frontend
npx vite --port 3000
```

**Mac:**
```bash
# MongoDB usually auto-starts with brew services
# If not: brew services start mongodb-community

# Terminal 1 - Start Backend
cd backend
node server.js

# Terminal 2 - Start Frontend
cd frontend
npx vite --port 3000
```

**When you're done:**
- Press `Ctrl+C` in each terminal to stop servers
- MongoDB can stay running in the background

---

## 📋 Detailed Setup Instructions

Follow these steps to run the project on your local machine (Windows or Mac).

### Prerequisites

Before starting, ensure you have the following installed:

#### 1. **Node.js & npm**

**Windows:**
- Download and install from [nodejs.org](https://nodejs.org/) (LTS version recommended)
- Verify installation:
  ```powershell
  node --version
  npm --version
  ```

**Mac:**
- Install using Homebrew:
  ```bash
  brew install node
  ```
- Or download from [nodejs.org](https://nodejs.org/)
- Verify installation:
  ```bash
  node --version
  npm --version
  ```

#### 2. **MongoDB**

**Windows:**
- Install using winget (Windows Package Manager):
  ```powershell
  winget install MongoDB.Server --accept-package-agreements --accept-source-agreements
  ```
- Or download from [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
- Start MongoDB service:
  ```powershell
  net start MongoDB
  ```
- Verify:
  ```powershell
  mongosh
  ```

**Mac:**
- Install using Homebrew:
  ```bash
  brew tap mongodb/brew
  brew install mongodb-community
  ```
- Start MongoDB:
  ```bash
  brew services start mongodb-community
  ```
- Verify:
  ```bash
  mongosh
  ```

> **Note:** MongoDB should be running on `mongodb://127.0.0.1:27017` (default)

#### 3. **Git**

**Windows:**
```powershell
winget install Git.Git
```

**Mac:**
```bash
brew install git
```

---

### Installation Steps

#### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd EcoNestProject
```

#### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

This installs:
- Express, Mongoose, JWT, bcryptjs, Multer, express-validator, cors, dotenv

#### Step 3: Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

This installs:
- React, React Router, Axios, Tailwind CSS, react-hot-toast, react-icons, Vite

#### Step 4: Configure Environment Variables

The backend `.env` file is pre-configured for local development:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/econest
JWT_SECRET=econest_super_secret_key_2026
JWT_EXPIRES_IN=7d
```

> ⚠️ **Production:** Change `JWT_SECRET` to a strong random string before deploying!

#### Step 5: Seed the Database

Run the seed script to populate sample data:

**Windows:**
```powershell
cd backend
npm run seed
```

**Mac:**
```bash
cd backend
npm run seed
```

**This creates:**
- ✅ 3 users (1 admin + 2 customers)
- ✅ 6 sample products with placeholder images
- ✅ 10 serviceable pincodes (Pune area)
- ✅ 1 warehouse (EcoNest Main Warehouse, Pune)

**Test Credentials:**

| Role     | Email               | Password     |
| -------- | ------------------- | ------------ |
| Admin    | admin@econest.com   | admin123     |
| Customer | jane@econest.com    | customer123  |
| Customer | john@econest.com    | customer123  |

#### Step 6: Run the Application

Open **two terminal windows/tabs**:

**Terminal 1 – Backend Server:**

*Windows:*
```powershell
cd backend
node server.js
```

*Mac:*
```bash
cd backend
node server.js
```

Expected output:
```
🚀  Server running on http://localhost:5000
✅  MongoDB connected
```

**Terminal 2 – Frontend Dev Server:**

*Windows:*
```powershell
cd frontend
npx vite --port 3000
```

*Mac:*
```bash
cd frontend
npx vite --port 3000
```

Expected output:
```
VITE v5.4.21  ready in XXX ms
➜  Local:   http://localhost:3000/
```

#### Step 7: Access the Application

🌐 Open your browser and go to: **http://localhost:3000**

---

### Troubleshooting

#### MongoDB Connection Error

**Windows:**
- Ensure MongoDB service is running:
  ```powershell
  net start MongoDB
  ```
- Check if MongoDB is listening on port 27017:
  ```powershell
  Get-NetTCPConnection -LocalPort 27017
  ```

**Mac:**
- Ensure MongoDB is running:
  ```bash
  brew services list
  ```
- Restart if needed:
  ```bash
  brew services restart mongodb-community
  ```

#### Port Already in Use

**Windows:**
- Kill process on port 5000 or 3000:
  ```powershell
  Get-Process -Name node | Stop-Process -Force
  ```

**Mac:**
- Kill process:
  ```bash
  lsof -ti:5000 | xargs kill -9
  lsof -ti:3000 | xargs kill -9
  ```

#### Module Not Found Errors

- Reinstall dependencies:
  ```bash
  cd backend
  rm -rf node_modules package-lock.json
  npm install
  
  cd ../frontend
  rm -rf node_modules package-lock.json
  npm install
  ```

---

## 🧪 Testing the Application

### 1. **Login as Customer**
- Email: `jane@econest.com`
- Password: `customer123`

### 2. **Browse Products**
- Search for products (e.g., "Bamboo")
- View product cards with images

### 3. **Add to Cart**
- Adjust quantity and click "Add to Cart"
- View cart badge in navbar

### 4. **Checkout Flow**
- Go to Cart page
- Enter pincode (e.g., `412201`, `411001`) to check delivery
- Click "Proceed to Checkout"
- Add a new address or select existing one
- Click "Deliver to this address"

### 5. **Admin Dashboard**
- Logout and login as: `admin@econest.com` / `admin123`
- Add/Edit/Delete products
- Manage serviceable pincodes and warehouses

---

## 🔧 CLI Command Reference

### Starting the Application

**Backend Server:**
```bash
# Windows (from project root)
cd backend
node server.js

# Mac/Linux (from project root)
cd backend
node server.js
```

**Frontend Dev Server:**
```bash
# Windows (from project root)
cd frontend
npx vite --port 3000

# Mac/Linux (from project root)
cd frontend
npx vite --port 3000
```

### Database Operations

**Seed Database:**
```bash
# Windows
cd backend
npm run seed

# Mac/Linux
cd backend
npm run seed
```

**Connect to MongoDB Shell:**
```bash
# Windows & Mac
mongosh
use econest
db.users.find()        # View all users
db.products.find()     # View all products
db.carts.find()        # View all carts
db.addresses.find()    # View all addresses
```

### Building for Production

**Frontend Build:**
```bash
# Windows
cd frontend
npm run build

# Mac/Linux
cd frontend
npm run build
```

The build output will be in `frontend/dist/`

### Stopping Servers

**Windows (PowerShell):**
```powershell
# Stop all Node.js processes
Get-Process -Name node | Stop-Process -Force

# Stop specific port (e.g., 5000)
Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force }
```

**Mac/Linux:**
```bash
# Stop all Node.js processes
killall node

# Stop specific port (e.g., 5000)
lsof -ti:5000 | xargs kill -9

# Stop specific port (e.g., 3000)
lsof -ti:3000 | xargs kill -9
```

### Managing MongoDB Service

**Windows:**
```powershell
# Start MongoDB
net start MongoDB

# Stop MongoDB
net stop MongoDB

# Check status
Get-Service MongoDB
```

**Mac:**
```bash
# Start MongoDB
brew services start mongodb-community

# Stop MongoDB
brew services stop mongodb-community

# Restart MongoDB
brew services restart mongodb-community

# Check status
brew services list | grep mongodb
```

### Reinstalling Dependencies

**If you encounter module errors:**

```bash
# Backend (from project root)
cd backend
rm -rf node_modules package-lock.json
npm install

# Frontend (from project root)
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**Windows (PowerShell) version:**
```powershell
# Backend
cd backend
Remove-Item -Recurse -Force node_modules, package-lock.json -ErrorAction SilentlyContinue
npm install

# Frontend
cd ..\frontend
Remove-Item -Recurse -Force node_modules, package-lock.json -ErrorAction SilentlyContinue
npm install
```

### Checking Installation

**Verify all prerequisites:**

```bash
# Check Node.js
node --version
# Expected: v18.x.x or higher

# Check npm
npm --version
# Expected: 9.x.x or higher

# Check MongoDB
mongosh --version
# Expected: MongoDB shell version

# Check Git
git --version
# Expected: git version 2.x.x
```

### Useful Development Commands

**View backend logs in real-time:**
```bash
cd backend
node server.js | tee server.log
```

**Clear MongoDB database (fresh start):**
```bash
mongosh
use econest
db.dropDatabase()
exit
# Then run: npm run seed
```

**Check if ports are in use:**
```bash
# Windows
netstat -ano | findstr :5000
netstat -ano | findstr :3000

# Mac/Linux
lsof -i :5000
lsof -i :3000
```

---

## 🔧 Development Scripts (package.json)

### Available npm Scripts

**Backend** (`backend/package.json`):
```bash
npm run seed        # Populate database with sample data
# No dev script - use: node server.js
```

**Frontend** (`frontend/package.json`):
```bash
npm run dev         # Start Vite dev server (alternative to npx vite)
npm run build       # Build for production
npm run preview     # Preview production build locally
```

**Recommended workflow:**
```bash
# Terminal 1 - Backend
cd backend
node server.js

# Terminal 2 - Frontend  
cd frontend
npx vite --port 3000
# or
npm run dev
```

---

## 📡 API Endpoints

### Auth (`/api/auth`)

| Method | Endpoint      | Access  | Description               |
| ------ | ------------- | ------- | ------------------------- |
| POST   | `/register`   | Public  | Register a new user       |
| POST   | `/login`      | Public  | Login & receive JWT       |
| GET    | `/me`         | Private | Get current user profile  |

### Products (`/api/products`)

| Method | Endpoint     | Access      | Description                        |
| ------ | ------------ | ----------- | ---------------------------------- |
| GET    | `/`          | Private     | List all products (?search=term)   |
| GET    | `/:id`       | Private     | Get single product                 |
| POST   | `/`          | Admin only  | Create product (multipart/form)    |
| PUT    | `/:id`       | Admin only  | Update product (multipart/form)    |
| DELETE | `/:id`       | Admin only  | Delete product                     |

### Cart (`/api/cart`)

| Method | Endpoint        | Access         | Description                    |
| ------ | --------------- | -------------- | ------------------------------ |
| POST   | `/add`          | Customer only  | Add item to cart               |
| GET    | `/`             | Customer only  | Get user's cart                |
| PUT    | `/update/:id`   | Customer only  | Update item quantity           |
| DELETE | `/remove/:id`   | Customer only  | Remove item from cart          |
| DELETE | `/clear`        | Customer only  | Clear entire cart              |

### Serviceability (`/api/serviceability`)

| Method | Endpoint            | Access         | Description                        |
| ------ | ------------------- | -------------- | ---------------------------------- |
| POST   | `/check`            | Customer only  | Check pincode delivery availability|
| GET    | `/list`             | Admin only     | List all serviceable pincodes      |
| POST   | `/add`              | Admin only     | Add new serviceable pincode        |
| PUT    | `/update/:id`       | Admin only     | Update pincode details             |
| DELETE | `/delete/:id`       | Admin only     | Delete serviceable pincode         |
| GET    | `/warehouses`       | Admin only     | List all warehouses                |
| POST   | `/warehouses`       | Admin only     | Add new warehouse                  |
| PUT    | `/warehouses/:id`   | Admin only     | Update warehouse                   |
| DELETE | `/warehouses/:id`   | Admin only     | Delete warehouse                   |

### Address (`/api/address`)

| Method | Endpoint          | Access         | Description                    |
| ------ | ----------------- | -------------- | ------------------------------ |
| POST   | `/add`            | Customer only  | Add new address                |
| GET    | `/`               | Customer only  | Get all user addresses         |
| GET    | `/:id`            | Customer only  | Get single address             |
| PUT    | `/update/:id`     | Customer only  | Update address                 |
| DELETE | `/delete/:id`     | Customer only  | Delete address                 |
| PUT    | `/set-default/:id`| Customer only  | Set address as default         |

---

---

## 🔐 Authentication & Authorization

- **JWT-based Authentication** – Secure token-based login system
- Token stored in `localStorage` after login
- Every API request includes `Authorization: Bearer <token>` header
- Backend middleware:
  - `protect` – Verifies JWT token and attaches user to request
  - `adminOnly` – Restricts routes to admin users
  - `customerOnly` – Restricts routes to customer users
- Frontend route guards:
  - `PrivateRoute` – Requires any authenticated user
  - `AdminRoute` – Requires admin role
  - `CustomerRoute` – Requires customer role

---

## 🛠 Tech Stack

| Layer          | Technology                                    |
| -------------- | --------------------------------------------- |
| **Frontend**   | React 18, React Router v6, Vite              |
| **Styling**    | Tailwind CSS, react-icons                    |
| **State**      | Context API (Auth, Cart)                     |
| **HTTP**       | Axios with interceptors                       |
| **Backend**    | Node.js, Express                              |
| **Database**   | MongoDB, Mongoose ODM                         |
| **Auth**       | JWT (jsonwebtoken), bcryptjs                  |
| **Upload**     | Multer (image file handling)                  |
| **Validation** | express-validator, custom middleware          |
| **Utilities**  | Haversine formula (distance calculation)      |
| **Notifications** | react-hot-toast                            |

---

## 📂 Project Structure Details

```
backend/
├── config/
│   └── db.js                    # MongoDB connection setup
├── controllers/
│   ├── authController.js        # Login, Register, GetMe
│   ├── productController.js     # Product CRUD
│   ├── cartController.js        # Cart management
│   ├── serviceabilityController.js  # Pincode & warehouse checks
│   └── addressController.js     # Address CRUD
├── middleware/
│   ├── auth.js                  # JWT verification & role checks
│   ├── upload.js                # Multer image upload config
│   └── addressValidation.js    # Address field validation
├── models/
│   ├── User.js                  # User schema (admin/customer)
│   ├── Product.js               # Product schema
│   ├── Cart.js                  # Shopping cart schema
│   ├── ServiceablePincode.js   # Serviceable pincodes
│   ├── Warehouse.js             # Warehouse locations
│   └── Address.js               # User shipping addresses
├── routes/
│   ├── authRoutes.js           # /api/auth/*
│   ├── productRoutes.js        # /api/products/*
│   ├── cartRoutes.js           # /api/cart/*
│   ├── serviceabilityRoutes.js # /api/serviceability/*
│   └── addressRoutes.js        # /api/address/*
├── seed/
│   └── seed.js                 # Database seed script
├── uploads/                    # Product images
├── utils/
│   └── distance.js             # Haversine & geocoding utilities
└── server.js                   # Express entry point

frontend/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx           # Responsive navigation
│   │   ├── ProductCard.jsx      # Product tile with Add to Cart
│   │   ├── PrivateRoute.jsx     # Auth guard
│   │   ├── AdminRoute.jsx       # Admin role guard
│   │   └── CustomerRoute.jsx    # Customer role guard
│   ├── context/
│   │   ├── AuthContext.jsx      # Global auth state
│   │   └── CartContext.jsx      # Global cart state
│   ├── pages/
│   │   ├── LoginPage.jsx        # Login form
│   │   ├── RegisterPage.jsx     # Registration form
│   │   ├── HomePage.jsx         # Product grid + search
│   │   ├── CartPage.jsx         # Shopping cart + pincode check
│   │   ├── CheckoutAddress.jsx  # Address selection/management
│   │   ├── AdminDashboard.jsx   # Product management table
│   │   ├── AddProduct.jsx       # Add product form
│   │   ├── EditProduct.jsx      # Edit product form
│   │   └── ManagePincodes.jsx   # Pincode & warehouse management
│   ├── services/
│   │   └── api.js               # Centralized Axios API client
│   ├── App.jsx                  # Root component + routing
│   ├── main.jsx                 # React entry point
│   └── index.css                # Tailwind + global styles
└── vite.config.js              # Vite proxy config
```

---

## 🌟 Key Features Explained

### 1. **Smart Cart System**
- Persistent cart stored in MongoDB per user
- Real-time price updates (warns if price changed since adding)
- Stock availability validation
- Quantity controls with stock limits

### 2. **Two-Phase Pincode Serviceability**
- **Phase 1**: Static pincode lookup from `ServiceablePincode` collection
- **Phase 2**: Radius-based warehouse distance calculation using Haversine formula
- Automatic delivery time estimation based on distance
- COD availability flag
- Admin can manage serviceable pincodes and warehouse locations

### 3. **Address Management**
- Multiple addresses per user
- Default address auto-selection
- Address types: Home, Work, Other
- Full CRUD with ownership validation
- Auto-reassign default when deleted
- Integration with checkout flow

### 4. **Role-Based Access Control**
- **Admin**: Product CRUD, pincode/warehouse management, dashboard access
- **Customer**: Product browsing, cart, checkout, address management
- Middleware enforcement on both backend and frontend

---

## 📝 Sample Serviceable Pincodes (Seeded)

| Pincode | City            | State        | Delivery Days | COD Available |
| ------- | --------------- | ------------ | ------------- | ------------- |
| 412201  | Pune            | Maharashtra  | 1             | Yes           |
| 411001  | Pune            | Maharashtra  | 1             | Yes           |
| 411014  | Pune            | Maharashtra  | 1             | Yes           |
| 411028  | Pune            | Maharashtra  | 2             | Yes           |
| 411057  | Pune            | Maharashtra  | 2             | Yes           |
| 412307  | Pune Rural      | Maharashtra  | 2             | No            |
| 413102  | Solapur         | Maharashtra  | 3             | Yes           |
| 410401  | Pune            | Maharashtra  | 2             | Yes           |
| 413801  | Pandharpur      | Maharashtra  | 3             | No            |
| 415001  | Satara          | Maharashtra  | 3             | Yes           |

**Warehouse:** EcoNest Main Warehouse (412201, Pune) - 80km service radius

---

## 🚢 Deployment Recommendations  

### Backend
- Use environment variables for all secrets
- Change `JWT_SECRET` to a strong random string
- Set `NODE_ENV=production`
- Enable CORS only for your frontend domain
- Use MongoDB Atlas for cloud database
- Deploy to: Heroku, Railway, Render, or AWS EC2

### Frontend
- Run `npm run build` to create production bundle
- Deploy static files to: Vercel, Netlify, or AWS S3 + CloudFront
- Update `VITE_API_URL` environment variable to point to backend

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👨‍💻 Support

For issues or questions:
- Open an issue on GitHub
- Check existing documentation
- Review API endpoint examples

---

**Built with ❤️ for sustainable eCommerce**
