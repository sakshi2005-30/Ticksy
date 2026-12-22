# Ticksy

A calm, distraction-free personal time tracker and productivity analytics app built with the **MERN stack**.

---

## Features (v1)

- **Authentication**: Sign up, sign in, and log out using `bcryptjs` password hashing and `HttpOnly` JWT cookies.
- **Stopwatch**: Drift-free elapsed timer (`HH:MM:SS.cs`) with **Start**, **Pause**, **Resume**, **Stop**, **Save**, and **Reset** states, plus optional session descriptions and quick labels.
- **Sessions History**: Searchable, filterable log (`All`, `Today`, `7 days`, `30 days`) persisted in MongoDB with per-user access control.
- **Analytics Board**: Timezone-aware **Daily**, **Weekly**, and **Monthly** breakdowns powered by MongoDB aggregation and Recharts.
- **Settings**: Customizable display name and daily focus goal synced to your account.

---

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS v4, React Router, Axios, Recharts, Lucide Icons
- **Backend**: Node.js, Express, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `cookie-parser`

---

## Project Structure

```text
ticksy/
├── client/                 # React + Vite frontend
│   └── src/
│       ├── api/            # Axios client (withCredentials: true)
│       ├── components/     # Layout, Stopwatch, Charts, Sessions, Auth guards
│       ├── context/        # AuthContext & TimerContext
│       ├── pages/          # Overview, Stopwatch, Sessions, Analytics, Settings, Auth
│       └── utils/          # Time formatting helpers
└── server/                 # Express + MongoDB API
    └── src/
        ├── config/         # MongoDB connection
        ├── controllers/    # Auth, Sessions, Analytics handlers
        ├── middleware/     # JWT cookie verification (requireAuth)
        ├── models/         # User, TimeSession
        ├── routes/         # Express routers
        └── utils/          # Token & cookie helpers
```

---

## Local Setup

### 1. Clone & install dependencies

```powershell
git clone https://github.com/sakshi2005-30/Ticksy.git
cd Ticksy

cd server
npm install

cd ..\client
npm install
```

### 2. Configure environment variables

Copy `server/.env.example` to `server/.env` and fill in your values:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### 3. Run the app

Open two terminals:

- **Backend**:
  ```powershell
  cd server
  npm run dev
  ```
- **Frontend**:
  ```powershell
  cd client
  npm run dev
  ```

Open **http://localhost:5173** in your browser.

---

## API Overview

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server & MongoDB health check |
| `POST` | `/api/auth/signup` | Public | Create account & set JWT cookie |
| `POST` | `/api/auth/signin` | Public | Sign in & set JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear JWT cookie |
| `GET` | `/api/auth/me` | Protected | Get current user |
| `PATCH` | `/api/auth/profile` | Protected | Update name & daily goal |
| `GET` | `/api/sessions` | Protected | List user's saved sessions |
| `POST` | `/api/sessions` | Protected | Save a tracked session |
| `DELETE` | `/api/sessions/:id` | Protected | Delete a session |
| `GET` | `/api/analytics` | Protected | Daily/weekly/monthly aggregations |
