# StockFlow — Inventory Management System

![StockFlow Banner](https://img.shields.io/badge/StockFlow-Inventory%20Management-2563EB?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0yMSAxNlY4YTItMiAwIDAgMC0xLTEuNzNsLTctNGEyIDIgMCAwIDAtMiAwbC03IDRBMiAyIDAgMCAwIDMgOHY4YTIgMiAwIDAgMCAxIDEuNzNsNyA0YTIgMiAwIDAgMCAyIDBsNy00QTIgMiAwIDAgMCAyMSAxNnoiLz48L3N2Zz4=)

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=nodedotjs)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=flat-square&logo=mongodb)](https://www.mongodb.com)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite)](https://vitejs.dev)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

A full-stack inventory management system built with the **MERN stack**. StockFlow enables businesses to manage products, track stock movements, process goods received notes (GRN), and issue stock — all from a clean, responsive interface.

> **Live Demo:** *(coming soon)*  
> **API Docs (Swagger):** `http://localhost:5000/api-docs` *(run locally)*

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Screenshots](#screenshots)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [Contributing](#contributing)

---

## Features

### Core Modules
| Module | Description |
|---|---|
| **Authentication** | JWT-based register/login/logout with secure token management |
| **Units** | Create and manage measurement units (kg, litres, pieces, etc.) |
| **Categories** | Organise products into custom categories with activate/deactivate |
| **Products** | Full product lifecycle — create, edit, toggle status, image upload |
| **Inventory Transactions** | Automatic transaction logging for every stock movement |
| **GRN (Goods Received Notes)** | Draft → Confirm workflow for incoming stock |
| **Stock Issues** | Draft → Confirm workflow for outgoing stock |
| **Dashboard** | Live stats — total products, categories, units, and low-stock alerts |

### Key Highlights
- **Draft/Confirm Workflow** — All stock movements follow a review-before-commit pattern, preventing accidental inventory corruption
- **Low Stock Alerts** — Set minimum stock thresholds per product; dashboard highlights items below threshold
- **Product Image Upload** — Attach images to products, stored and served from the Express backend
- **Export Functionality** — Export product lists to **PDF, CSV, and Excel**; export confirmed GRNs and Stock Issues to **PDF**
- **Category Filtering** — Filter the product list by category in real time
- **Fully Responsive** — Works on desktop and mobile with a collapsible sidebar
- **Swagger API Docs** — Full interactive API documentation at `/api-docs`
- **Per-user Data Isolation** — Every user's products, units, categories, GRNs and stock issues are completely isolated

---

## Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 19 + TypeScript | UI framework |
| Vite 8 | Build tool and dev server |
| Tailwind CSS 3 | Utility-first styling |
| React Router v7 | Client-side routing |
| Axios | HTTP client with request/response interceptors |
| React Hook Form + Zod | Form handling and validation |
| jsPDF + jspdf-autotable | PDF export |
| SheetJS (xlsx) | Excel export |
| Lucide React | Icon library |
| React Hot Toast | Notifications |

### Backend
| Technology | Purpose |
|---|---|
| Node.js + Express | REST API server |
| MongoDB + Mongoose | Database and ODM |
| JSON Web Tokens (JWT) | Stateless authentication |
| bcryptjs | Password hashing |
| Multer | File/image upload handling |
| Swagger UI + swagger-jsdoc | Interactive API documentation |

---

## System Architecture

```
stockflow/
├── client/                  # React + Vite frontend
│   └── src/
│       ├── api/             # Axios instances & API call functions
│       ├── components/      # Reusable UI components
│       ├── context/         # Auth context & provider
│       ├── hooks/           # Custom hooks (useAuth)
│       ├── layouts/         # AppLayout, AuthLayout
│       ├── pages/           # Page components per module
│       │   ├── auth/
│       │   ├── dashboard/
│       │   ├── units/
│       │   ├── categories/
│       │   ├── products/
│       │   ├── grn/
│       │   └── stock-issues/
│       ├── types/           # TypeScript interfaces
│       └── utils/           # Export helpers (PDF, CSV, Excel)
│
└── server/                  # Node.js + Express backend
    ├── config/              # MongoDB connection
    ├── controllers/         # Business logic per module
    ├── middleware/          # Auth, upload, error handling
    ├── models/              # Mongoose schemas
    └── routes/              # Express route definitions
```

### Data Flow

```
Browser (React)
    │
    │  HTTP/JSON (JWT Bearer token)
    ▼
Express API (Port 5000)
    │
    ├── Auth middleware validates JWT
    ├── Controller processes request
    └── Mongoose queries MongoDB
            │
            ▼
        MongoDB (stockflow database)
```

---

## Screenshots

> *Add your screenshots here — see the Contributing section for guidance.*

| Dashboard | Products | GRN Detail |
|---|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Products](docs/screenshots/products.png) | ![GRN](docs/screenshots/grn.png) |

---

## Getting Started

### Prerequisites

Make sure you have these installed:

| Tool | Version | Download |
|---|---|---|
| Node.js | 18+ | [nodejs.org](https://nodejs.org) |
| MongoDB Community | 6+ | [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community) |
| Git | Any | [git-scm.com](https://git-scm.com) |

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/stockflow.git
cd stockflow
```

### 2. Set up the backend

```bash
cd server
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/stockflow
JWT_SECRET=your_long_random_secret_key_here
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Start MongoDB (if not running as a service):

```bash
# Windows
net start MongoDB

# macOS
brew services start mongodb-community
```

Start the backend server:

```bash
npm run dev
```

You should see:
```
✅ MongoDB Connected: localhost
🚀 Server running on http://localhost:5000
```

### 3. Set up the frontend

Open a new terminal:

```bash
cd client
npm install
npm run dev
```

You should see:
```
VITE ready in xxx ms
➜  Local: http://localhost:5173/
```

### 4. Open the app

| URL | Description |
|---|---|
| `http://localhost:5173` | Main application |
| `http://localhost:5000/api/health` | API health check |
| `http://localhost:5000/api-docs` | Swagger API documentation |

### First-time Setup

1. Navigate to `http://localhost:5173/register` and create an account
2. Go to **Units** and create at least one unit (e.g., *Kilogram / kg*)
3. Go to **Categories** and create a category (e.g., *Food & Beverages*)
4. Go to **Products** and create a product, assigning a unit and category
5. Go to **GRN**, create a note, add items, then **Confirm** — stock increases
6. Go to **Stock Issues**, create an issue, add items, then **Confirm** — stock decreases
7. Check the **Dashboard** for live stats and low-stock alerts

---

## API Documentation

Interactive API documentation is available via **Swagger UI**.

**URL:** `http://localhost:5000/api-docs`

The API is organised into these resource groups:

| Group | Endpoints | Description |
|---|---|---|
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | User authentication |
| **Units** | `GET/POST /api/units`, `GET/PUT /api/units/:id`, `PATCH /api/units/:id/toggle-status` | Unit management |
| **Categories** | `GET/POST /api/categories`, `GET/PUT /api/categories/:id`, `PATCH /api/categories/:id/toggle-status` | Category management |
| **Products** | `GET/POST /api/products`, `GET/PUT /api/products/:id`, `PATCH toggle-status`, `POST add/deduct-stock`, `GET history`, `POST bulk-add/deduct` | Product & inventory |
| **GRN** | `GET/POST /api/grns`, `GET/PUT /api/grns/:id`, `PATCH /api/grns/:id/confirm` | Goods received notes |
| **Stock Issues** | `GET/POST /api/stock-issues`, `GET/PUT /api/stock-issues/:id`, `PATCH /api/stock-issues/:id/confirm` | Stock issue management |

### Authentication

All protected routes require a Bearer token in the `Authorization` header:

```
Authorization: Bearer <your_jwt_token>
```

Obtain a token by calling `POST /api/auth/login`.

---

## Project Structure

```
server/
├── config/
│   └── db.js                    # MongoDB connection
├── controllers/
│   ├── authController.js
│   ├── categoryController.js
│   ├── grnController.js
│   ├── productController.js
│   ├── stockIssueController.js
│   └── unitController.js
├── middleware/
│   ├── auth.js                  # JWT verification
│   ├── errorHandler.js          # Global error handler
│   └── upload.js                # Multer image upload
├── models/
│   ├── Category.js
│   ├── Grn.js
│   ├── GrnItem.js
│   ├── InventoryTransaction.js
│   ├── Product.js
│   ├── StockIssue.js
│   ├── StockIssueItem.js
│   ├── Unit.js
│   └── User.js
├── routes/
│   ├── auth.js
│   ├── categories.js
│   ├── grns.js
│   ├── products.js
│   ├── stockIssues.js
│   └── units.js
├── .env.example
├── index.js
└── package.json

client/
├── src/
│   ├── api/
│   │   ├── auth.ts
│   │   ├── axios.ts
│   │   ├── categories.ts
│   │   ├── grn.ts
│   │   ├── products.ts
│   │   ├── stockIssues.ts
│   │   └── units.ts
│   ├── components/
│   │   ├── ConfirmModal.tsx
│   │   ├── ExportButton.tsx
│   │   └── StatusBadge.tsx
│   ├── context/
│   │   ├── AuthContext.ts
│   │   └── AuthProvider.tsx
│   ├── hooks/
│   │   └── useAuth.ts
│   ├── layouts/
│   │   ├── AppLayout.tsx
│   │   └── AuthLayout.tsx
│   ├── pages/
│   │   ├── auth/
│   │   │   ├── Login.tsx
│   │   │   └── Register.tsx
│   │   ├── categories/
│   │   │   └── Index.tsx
│   │   ├── dashboard/
│   │   │   └── Dashboard.tsx
│   │   ├── grn/
│   │   │   ├── Create.tsx
│   │   │   ├── Detail.tsx
│   │   │   └── Index.tsx
│   │   ├── products/
│   │   │   ├── BulkAdd.tsx
│   │   │   ├── BulkDeduct.tsx
│   │   │   ├── Create.tsx
│   │   │   ├── Edit.tsx
│   │   │   ├── History.tsx
│   │   │   └── Index.tsx
│   │   ├── stock-issues/
│   │   │   ├── Create.tsx
│   │   │   ├── Detail.tsx
│   │   │   └── Index.tsx
│   │   └── units/
│   │       └── Index.tsx
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   └── exportUtils.ts
│   ├── App.tsx
│   └── main.tsx
└── package.json
```

---

## Environment Variables

### Backend (`server/.env`)

| Variable | Required | Description | Example |
|---|---|---|---|
| `PORT` | No | Server port | `5000` |
| `MONGO_URI` | Yes | MongoDB connection string | `mongodb://localhost:27017/stockflow` |
| `JWT_SECRET` | Yes | Secret key for signing JWTs — use a long random string | `your_secret_here` |
| `JWT_EXPIRES_IN` | No | Token expiry duration | `7d` |
| `NODE_ENV` | No | Environment mode | `development` |
| `CLIENT_URL` | No | Frontend URL for CORS | `http://localhost:5173` |

> **Security note:** Never commit your `.env` file. It is listed in `.gitignore` by default.

---

## Contributing

Contributions, issues, and feature requests are welcome.

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m 'Add: your feature description'`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Open a Pull Request

### Adding Screenshots

To add screenshots to the README:
1. Create a `docs/screenshots/` folder in the root
2. Add your screenshots named `dashboard.png`, `products.png`, `grn.png`, etc.
3. They will automatically appear in the Screenshots section above

---

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Built with React, Node.js, Express, and MongoDB
  <br />
  <a href="#stockflow--inventory-management-system">Back to top ↑</a>
</p>
