# Library Management System

A full-stack web application for managing library members, books, and book issues.

## Tech Stack

- **Backend**: Node.js + Express + MongoDB (Mongoose) + JWT
- **Frontend**: React (Vite) + React Router
- **Database**: MongoDB

## Project Structure

```
Library Management System/
├── server/          # Backend (Node.js + Express)
│   ├── models/      # MongoDB models
│   ├── routes/      # API routes
│   ├── middleware/  # Auth & error handlers
│   └── index.js     # Server entry point
└── client/          # Frontend (React + Vite)
    └── src/
        ├── pages/   # React pages
        ├── components/
        ├── context/ # Auth context
        └── utils/    # API utilities
```

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (running on localhost:27017)

### Backend Setup

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file from `.env.example`:
   ```bash
   copy .env.example .env
   ```
   
   Or manually create `.env` with:
   ```
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/library_ms
   JWT_SECRET=change_me_to_a_random_string
   JWT_EXPIRES=2d
   ```

4. Start MongoDB (if not already running):
   ```bash
   # On Windows (if MongoDB is installed as a service, it should start automatically)
   # Or use: mongod
   ```

5. Start the backend server:
   ```bash
   npm run dev
   ```

   The server will run on `http://localhost:5000`

6. **Seed an admin account** (one-time setup):
   ```bash
   # Using curl or Postman, make a POST request to:
   POST http://localhost:5000/api/auth/seed-admin
   Content-Type: application/json
   
   {
     "email": "admin@example.com",
     "password": "admin123"
   }
   ```

   Or use PowerShell:
   ```powershell
   Invoke-RestMethod -Uri http://localhost:5000/api/auth/seed-admin -Method POST -ContentType "application/json" -Body '{"email":"admin@example.com","password":"admin123"}'
   ```

### Frontend Setup

1. Navigate to the client directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

   The frontend will run on `http://localhost:5173`

## Usage

1. Open your browser and go to `http://localhost:5173`
2. Login with the admin credentials you created:
   - Email: `admin@example.com`
   - Password: `admin123`
3. Navigate through the app:
   - **Dashboard**: View statistics (members, active issues, returns, available books)
   - **Members**: Add, search, and delete members
   - **Books**: Add, search, and delete books
   - **Issues**: Issue books to members and mark them as returned

## API Endpoints

### Auth
- `POST /api/auth/login` - Login (public)
- `POST /api/auth/seed-admin` - Create first admin (public)

### Members (protected)
- `GET /api/members` - List members (with search & pagination)
- `POST /api/members` - Create member
- `GET /api/members/:id` - Get member
- `PUT /api/members/:id` - Update member
- `DELETE /api/members/:id` - Delete member

### Books (protected)
- `GET /api/books` - List books (with search & pagination)
- `POST /api/books` - Create book
- `GET /api/books/:id` - Get book
- `PUT /api/books/:id` - Update book
- `DELETE /api/books/:id` - Delete book

### Issues (protected)
- `POST /api/issues/issue` - Issue a book
- `POST /api/issues/return` - Return a book
- `GET /api/issues` - List issues (with status filter)
- `GET /api/issues/stats` - Get dashboard statistics

## Features

- ✅ Admin authentication with JWT
- ✅ Member management (CRUD)
- ✅ Book management (CRUD)
- ✅ Book issuing and returning
- ✅ Dashboard with statistics
- ✅ Search functionality
- ✅ Responsive design

## Notes

- All routes except `/api/auth/login` and `/api/auth/seed-admin` require authentication
- JWT tokens are stored in localStorage
- Passwords are hashed using bcrypt
- Book availability is managed atomically to prevent race conditions








