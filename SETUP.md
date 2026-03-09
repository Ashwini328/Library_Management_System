# Quick Setup Guide

## Step 1: Start MongoDB
Make sure MongoDB is running on `localhost:27017`. If installed as a Windows service, it should start automatically.

## Step 2: Backend Setup

Open PowerShell in the project root and run:

```powershell
cd server
npm install
```

Create `.env` file manually (copy from below):
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/library_ms
JWT_SECRET=change_me_to_a_random_string_12345
JWT_EXPIRES=2d
```

Start the backend:
```powershell
npm run dev
```

You should see:
```
✅ Connected to MongoDB
🚀 Server running on http://localhost:5000
```

## Step 3: Seed Admin Account

In a new PowerShell window, run:
```powershell
Invoke-RestMethod -Uri http://localhost:5000/api/auth/seed-admin -Method POST -ContentType "application/json" -Body '{"email":"admin@example.com","password":"admin123"}'
```

You should see: `{"ok":true,"message":"Admin created successfully"}`

## Step 4: Frontend Setup

Open a new PowerShell window in the project root:

```powershell
cd client
npm install
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

## Step 5: Login

1. Open browser: `http://localhost:5173`
2. Login with:
   - Email: `admin@example.com`
   - Password: `admin123`

## Troubleshooting

- **MongoDB not connecting**: Make sure MongoDB is running (`mongod` or check Windows Services)
- **Port already in use**: Change PORT in `.env` file
- **CORS errors**: Make sure backend is running on port 5000
- **401 Unauthorized**: Make sure you seeded the admin account first








