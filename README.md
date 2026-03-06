# ⚡ REST API — JWT Auth + RBAC + PostgreSQL (Neon)

A clean backend API built with **Node.js / Express**, connected to **Neon (serverless PostgreSQL)**.

---

## What This Project Covers

| # | Feature | How |
|---|---------|-----|
| 1 | **User Authentication** | Register + Login with bcrypt password hashing + JWT |
| 2 | **Role-Based Access** | `user` role and `admin` role — protected with middleware |
| 3 | **Task CRUD** | Create, Read, Update, Delete — users only see their own tasks |
| 4 | **Proper API Design** | REST routes, correct status codes, validation, error handling, `/api/v1/` versioning |
| 5 | **Database** | PostgreSQL via Neon — `users` table + `tasks` table |

---

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── db.js                  ← Neon DB connection + table creation
│   ├── middleware/
│   │   ├── auth.js                ← verifyToken + requireAdmin
│   │   └── validate.js            ← input validation
│   ├── controllers/
│   │   ├── auth.controller.js     ← register, login
│   │   ├── task.controller.js     ← CRUD for tasks
│   │   └── admin.controller.js    ← user management (admin only)
│   ├── routes/v1/
│   │   ├── auth.routes.js
│   │   ├── task.routes.js
│   │   └── admin.routes.js
│   └── app.js                     ← entry point
├── .env.example
└── package.json

frontend/
├── src/
│   ├── api.js    ← all fetch calls to the backend
│   ├── App.jsx   ← the full UI (auth + dashboard + admin panel)
│   └── index.css
└── package.json

SecureAPI.postman_collection.json  ← import into Postman to test all endpoints
```

---

## Setup

### Step 1 — Get a Free Neon Database

1. Go to [https://console.neon.tech](https://console.neon.tech)
2. Sign up (it's free)
3. Create a new project
4. Copy the **Connection String** — it looks like:
   ```
   postgresql://user:pass@ep-xxxx.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```

### Step 2 — Configure the Backend

```bash
cd backend
cp .env.example .env
```

Open `.env` and fill in your values:

```env
DATABASE_URL=postgresql://user:pass@ep-xxxx.us-east-2.aws.neon.tech/neondb?sslmode=require
PORT=5000
JWT_SECRET=any_long_random_string_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Step 3 — Run the Backend

```bash
npm install
npm run dev
```

On first run, the `users` and `tasks` tables are **created automatically** in Neon.

```
✅ Database tables are ready
🚀 Server running at http://localhost:5000
```

### Step 4 — Run the Frontend

```bash
cd ../frontend
npm install
npm run dev
```

Open: **http://localhost:5173**

---

## API Endpoints

### Authentication — no token needed

| Method | URL | Body | Description |
|--------|-----|------|-------------|
| `POST` | `/api/v1/auth/register` | `{ username, email, password }` | Create account |
| `POST` | `/api/v1/auth/login` | `{ email, password }` | Login, get JWT |

### Tasks — requires `Authorization: Bearer <token>`

| Method | URL | Body | Description |
|--------|-----|------|-------------|
| `GET` | `/api/v1/tasks` | — | Get all my tasks |
| `GET` | `/api/v1/tasks/:id` | — | Get one task |
| `POST` | `/api/v1/tasks` | `{ title, description?, status? }` | Create task |
| `PUT` | `/api/v1/tasks/:id` | `{ title?, description?, status? }` | Update task |
| `DELETE` | `/api/v1/tasks/:id` | — | Delete task |

### Admin — requires token + `role = admin`

| Method | URL | Body | Description |
|--------|-----|------|-------------|
| `GET` | `/api/v1/admin/users` | — | List all users |
| `PATCH` | `/api/v1/admin/users/:id/role` | `{ role }` | Change user's role |
| `DELETE` | `/api/v1/admin/users/:id` | — | Delete a user |

### HTTP Status Codes Used

| Code | When |
|------|------|
| `200` | Success |
| `201` | Resource created |
| `400` | Validation error / bad input |
| `401` | No token or invalid token |
| `403` | Valid token, but wrong role (not admin) |
| `404` | Resource not found |
| `409` | Duplicate (email/username taken) |
| `500` | Unexpected server error |

---

## Testing with Postman

1. Open Postman → **Import** → select `SecureAPI.postman_collection.json`
2. Run **Login** — the token is auto-saved to `{{token}}`
3. Test any other endpoint — the token is sent automatically

The collection includes tests for error cases too (401, 403, 400).

---

## How Authentication Works (Explained Simply)

```
1. User sends POST /auth/login with email + password
2. Server checks password against the hashed version in the DB (bcrypt)
3. If correct → server creates a JWT token signed with JWT_SECRET
4. Client stores token in localStorage
5. Client sends token with every request:  Authorization: Bearer <token>
6. Server middleware (verifyToken) checks the token on every protected route
7. If token is valid → request proceeds  |  If not → 401 Unauthorized
8. For admin routes, requireAdmin also checks role → 403 if not admin
```

---

## Database Schema

```sql
-- Users
CREATE TABLE users (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username   VARCHAR(50)  UNIQUE NOT NULL,
  email      VARCHAR(100) UNIQUE NOT NULL,
  password   TEXT NOT NULL,        -- stored as bcrypt hash
  role       VARCHAR(10)  DEFAULT 'user',  -- 'user' or 'admin'
  created_at TIMESTAMPTZ  DEFAULT NOW()
);

-- Tasks (each task belongs to one user)
CREATE TABLE tasks (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       VARCHAR(200) NOT NULL,
  description TEXT,
  status      VARCHAR(20)  DEFAULT 'pending',  -- pending | in_progress | done
  owner_id    UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
```

`ON DELETE CASCADE` means when a user is deleted, all their tasks are deleted too.

---

## Scalability Notes

**Why this structure scales well:**

1. **Separation of concerns** — Routes, Controllers, Middleware, Config are all separate. Adding a new feature (e.g. Notes) = just add `notes.controller.js` + `notes.routes.js`. Nothing else changes.

2. **Stateless JWT** — The server doesn't store sessions. Any number of backend instances can verify the same JWT independently. This makes horizontal scaling (running multiple server copies behind a load balancer) trivial.

3. **Neon PostgreSQL** — Serverless Postgres that scales automatically. Supports connection pooling for high traffic and branching for dev/test environments.

4. **API versioning (`/api/v1/`)** — Adding a v2 with breaking changes = just add a `routes/v2/` folder without breaking existing v1 clients.

**To scale further:**
- Add **Redis** to cache frequently-read data (e.g. user profiles)
- Add **rate limiting** (`express-rate-limit`) to prevent abuse
- Deploy to **Railway / Render / EC2** behind an Nginx load balancer
- Split into **microservices** if the app grows large (auth service, tasks service)
