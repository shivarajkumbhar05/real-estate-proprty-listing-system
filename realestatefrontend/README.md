# EstateHub – Real Estate Frontend

A full-featured React + Vite + Tailwind CSS frontend for the EstateHub real estate backend.

## Features

### Role-Based Access Control
| Feature | Admin | Agent | Buyer |
|---|---|---|---|
| View properties | ✅ All | ✅ Own listings | ✅ Approved only |
| Create property | ✅ | ✅ | ❌ |
| Edit/Delete property | ✅ Any | ✅ Own only | ❌ |
| Approve properties | ✅ | ❌ | ❌ |
| Dashboard | ✅ | ❌ | ❌ |
| Manage users | ✅ | ❌ | ❌ |
| Pending approvals | ✅ | ❌ | ❌ |
| Profile | ✅ | ✅ | ✅ |

### Pages
- **Login / Register** – JWT auth with role selection
- **Properties** – Grid with search, filters, pagination
- **Dashboard** – Stats, charts, recent activity (admin)
- **Users** – CRUD user management with role control (admin)
- **Pending** – Approve pending property listings (admin)
- **Profile** – Edit profile info & change password

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit VITE_API_URL to point to your backend
```

### 3. Start development server
```bash
npm run dev
```

### 4. Build for production
```bash
npm run build
```

## Tech Stack
- **React 18** + **Vite**
- **Tailwind CSS 3** – utility-first styling
- **React Router v6** – client-side routing
- **Axios** – HTTP client with JWT interceptors
- **React Hot Toast** – toast notifications
- **Lucide React** – icons

## Demo Credentials
| Role | Email | Password |
|---|---|---|
| Admin | admin@realestate.com | Admin@123 |
| Agent | agent@realestate.com | Agent@123 |
| Buyer | buyer@realestate.com | Buyer@123 |

## Project Structure
```
src/
├── api/           # Axios instance + API helpers (auth, properties, admin)
├── components/
│   ├── layout/    # AppLayout, Sidebar, ProtectedRoute
│   ├── property/  # PropertyCard, PropertyDetail, PropertyForm
│   └── ui/        # Shared UI: Button, Modal, Input, Badge, etc.
├── context/       # AuthContext with login/register/logout
├── pages/
│   ├── auth/      # Login, Register
│   ├── admin/     # Dashboard, Users, Pending
│   ├── properties/# Properties listing
│   └── profile/   # Profile & change password
└── utils/         # helpers: formatPrice, formatDate, getImageUrl
```
