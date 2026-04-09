# 🎓 College ERP Management System

A full-stack College ERP system built with **React.js + Node.js + Express.js + MongoDB**.

---

## 📁 Project Structure

```
college-erp/
├── backend/
│   ├── models/         ← MongoDB schemas
│   ├── routes/         ← Express API routes
│   ├── middleware/     ← JWT auth middleware
│   ├── server.js       ← Main server entry
│   ├── seed.js         ← Demo data seeder
│   └── .env            ← Environment variables
├── frontend/
│   ├── public/
│   └── src/
│       ├── context/    ← Auth context
│       ├── pages/      ← Admin, Faculty, Student pages
│       ├── components/ ← Reusable components
│       └── utils/      ← Axios API config
└── package.json        ← Root scripts
```

---

## ✅ Prerequisites — Install These First

### 1. Node.js (v18 or above)
- Download from: https://nodejs.org/
- Verify: open terminal → `node -v` → should show v18+

### 2. MongoDB Community Server
- Download from: https://www.mongodb.com/try/download/community
- Install with default settings
- MongoDB runs on port 27017 by default
- Verify: run `mongod --version`

### 3. VS Code
- Download from: https://code.visualstudio.com/
- Recommended Extensions:
  - ESLint
  - Prettier
  - MongoDB for VS Code

---

## 🚀 Step-by-Step Setup in VS Code

### STEP 1: Open the Project in VS Code

1. Open VS Code
2. Go to **File → Open Folder**
3. Select the `college-erp` folder
4. You should see the folder structure in the sidebar

---

### STEP 2: Open Integrated Terminal

Press **Ctrl + ` ** (backtick key) to open the terminal in VS Code.
Or go to **Terminal → New Terminal** from the top menu.

---

### STEP 3: Install Backend Dependencies

In the terminal, type:

```bash
cd backend
npm install
```

Wait for it to finish (installs express, mongoose, bcryptjs, jsonwebtoken, etc.)

---

### STEP 4: Install Frontend Dependencies

Open a **new terminal** (click the + icon in terminal panel), then type:

```bash
cd frontend
npm install
```

Wait for it to finish (installs react, react-router-dom, axios, recharts, etc.)
⚠️ This may take 2-3 minutes.

---

### STEP 5: Start MongoDB

**Option A — If you installed MongoDB Community:**
Open a new terminal and run:
```bash
mongod
```
Keep this terminal open. MongoDB is now running.

**Option B — MongoDB is already running as a service (Windows):**
Nothing to do — it auto-starts.

**Option C — Use MongoDB Atlas (cloud, free):**
1. Go to https://www.mongodb.com/atlas
2. Create free account → Create cluster
3. Get your connection string
4. Edit `backend/.env`, replace `MONGO_URI` with your Atlas URI

---

### STEP 6: Seed the Database with Demo Data

In the backend terminal:
```bash
cd backend
node seed.js
```

You should see:
```
✅ MongoDB Connected
✅ Admin created
✅ Faculty created
✅ Subjects created
✅ 10 students created
🎉 Database seeded successfully!
```

---

### STEP 7: Start the Backend Server

In the backend terminal:
```bash
cd backend
npm run dev
```

You should see:
```
✅ MongoDB Connected
🚀 Server running on http://localhost:5000
```

---

### STEP 8: Start the Frontend (React)

Open a **new terminal** (Ctrl+Shift+` or click +):
```bash
cd frontend
npm start
```

Browser will automatically open at **http://localhost:3000**

---

## 🔐 Demo Login Credentials

| Role    | Email                    | Password    |
|---------|--------------------------|-------------|
| Admin   | admin@college.edu        | admin123    |
| Faculty | faculty@college.edu      | faculty123  |
| Student | student@college.edu      | student123  |

---

## 🎯 Features by Role

### 👑 Admin
- Dashboard with charts & statistics
- Add / Edit / Delete Students
- Add / Edit / Delete Faculty
- Manage Subjects (assign to faculty)
- Create Class Timetable
- Manage Fee Records & Payments
- Library (Books + Issue/Return)
- Publish Exam Results

### 👩‍🏫 Faculty
- Dashboard with subject overview
- Mark Daily Attendance (click to toggle Present/Absent/Late)
- Enter Internal & External Marks (bulk entry)
- View Attendance Reports with charts
- Low attendance alert

### 🎓 Student
- Dashboard (attendance %, CGPA, quick links)
- View Subject-wise Attendance with progress bars
- View Grade Card (CGPA calculation)
- View Class Timetable (today highlighted)
- View Fee Status & Payment history

---

## 🛠️ API Endpoints

| Method | Endpoint                        | Description           | Auth  |
|--------|---------------------------------|-----------------------|-------|
| POST   | /api/auth/login                 | Login                 | None  |
| POST   | /api/auth/register              | Register user         | None  |
| GET    | /api/auth/me                    | Get current user      | JWT   |
| GET    | /api/students                   | Get all students      | Admin |
| POST   | /api/students                   | Add student           | Admin |
| GET    | /api/faculty                    | Get all faculty       | Auth  |
| GET    | /api/subjects                   | Get all subjects      | Auth  |
| POST   | /api/attendance/mark            | Mark attendance       | Fac   |
| GET    | /api/attendance/student/:id     | Student attendance    | Auth  |
| POST   | /api/marks/bulk                 | Bulk enter marks      | Fac   |
| GET    | /api/marks/student/:id          | Student marksheet     | Auth  |
| PUT    | /api/marks/publish              | Publish results       | Admin |
| GET    | /api/fees                       | All fee records       | Admin |
| POST   | /api/fees                       | Create fee record     | Admin |
| PUT    | /api/fees/:id/pay               | Record payment        | Admin |
| GET    | /api/library/books              | Get all books         | Auth  |
| POST   | /api/library/issue              | Issue book            | Admin |
| PUT    | /api/library/return/:id         | Return book           | Admin |
| GET    | /api/timetable                  | Get timetable         | Auth  |

---

## ⚡ Quick Run (Both Servers Together)

From the root `college-erp` folder:
```bash
npm install        ← installs concurrently
npm run dev        ← starts both backend + frontend
```

---

## 🔧 Troubleshooting

**"Cannot connect to MongoDB"**
→ Make sure MongoDB is running. Run `mongod` in a separate terminal.

**"Port 5000 already in use"**
→ Change PORT in `backend/.env` to 5001, then update `frontend/package.json` proxy to `http://localhost:5001`

**"npm not found"**
→ Node.js is not installed. Download from nodejs.org

**React app not loading / blank page**
→ Make sure backend is running on port 5000 first, then start frontend.

**Login says "Invalid email or password"**
→ Run `node seed.js` first to create demo users.

---

## 🧰 Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React 18, React Router v6, Recharts |
| Backend   | Node.js, Express.js               |
| Database  | MongoDB + Mongoose                |
| Auth      | JWT + bcryptjs                    |
| Styling   | Custom CSS (no UI library)        |

---

## 📞 Common VS Code Shortcuts

| Action               | Shortcut          |
|----------------------|-------------------|
| Open terminal        | Ctrl + `          |
| New terminal         | Ctrl + Shift + `  |
| Split terminal       | Ctrl + Shift + 5  |
| Open folder          | Ctrl + K, Ctrl + O|
| Search in files      | Ctrl + Shift + F  |
