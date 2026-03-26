# SpendWise Backend — Production API

**Node.js · Express · MongoDB Atlas · JWT · bcrypt**

---

## Architecture Overview

```
SpendWiseBackend/
├── src/
│   ├── config/
│   │   └── database.js          ← MongoDB Atlas connection + reconnect handling
│   ├── models/
│   │   ├── User.js              ← Schema: bcrypt in pre-save hook, select:false on password
│   │   └── Expense.js           ← Schema: userId ref + compound indexes
│   ├── middleware/
│   │   ├── auth.js              ← JWT protect: verify → confirm user exists → attach req.userId
│   │   ├── validate.js          ← express-validator rules for all routes
│   │   └── errorHandler.js      ← Central error handler (Mongoose, JWT, 404)
│   ├── controllers/
│   │   ├── authController.js    ← register / login / getMe
│   │   └── expenseController.js ← CRUD + filters + pagination + analytics aggregate
│   ├── routes/
│   │   ├── auth.js              ← POST /register, POST /login, GET /me
│   │   └── expenses.js          ← All /api/expenses/* routes (all protected)
│   ├── utils/
│   │   └── jwt.js               ← generateToken + authResponse shape
│   ├── app.js                   ← Express app (helmet, CORS, rate limit, routes)
│   └── server.js                ← Entry point: connect DB → listen → graceful shutdown
├── .env.example                 ← Copy → .env and fill in values
├── .gitignore
└── package.json
```

---

## Step 1 — MongoDB Atlas Setup

1. Go to **https://cloud.mongodb.com** → Create free account
2. Create a **free M0 cluster** (takes ~3 min)
3. **Database Access** → Add Database User → save username + password
4. **Network Access** → Add IP Address → `0.0.0.0/0` *(allows Render/Railway)*
5. **Connect** → Drivers → Node.js → copy the connection string
6. Replace `<password>` with your DB user's password

---

## Step 2 — Local Development

```bash
cd SpendWiseBackend

# 1. Install dependencies
npm install

# 2. Create your .env
cp .env.example .env

# 3. Generate a strong JWT secret (run this, copy output into .env)
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# 4. Edit .env — fill in MONGODB_URI and JWT_SECRET

# 5. Start dev server (auto-reload on file changes)
npm run dev

# 6. Verify it's running
curl http://localhost:5000/health
# → { "success": true, "status": "healthy", "env": "development" }
```

---

## Step 3 — API Reference

### Authentication

| Method | Endpoint | Body | Auth |
|--------|----------|------|------|
| `POST` | `/api/auth/register` | `{ name, email, password }` | ❌ |
| `POST` | `/api/auth/login` | `{ email, password }` | ❌ |
| `GET` | `/api/auth/me` | — | ✅ Bearer |

**Password rules:** min 8 chars, at least 1 uppercase, 1 lowercase, 1 number

### Expenses (all require `Authorization: Bearer <token>`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/expenses` | List user's expenses (filterable + paginated) |
| `POST` | `/api/expenses` | Create expense |
| `GET` | `/api/expenses/:id` | Get single expense |
| `PUT` | `/api/expenses/:id` | Update (ownership verified) |
| `DELETE` | `/api/expenses/:id` | Delete (ownership verified) |
| `GET` | `/api/expenses/summary` | Monthly + category analytics |

**Expense query params:**

| Param | Example | Notes |
|-------|---------|-------|
| `type` | `expense` | `income` or `expense` |
| `category` | `food` | any valid category |
| `month` | `2024-06` | `YYYY-MM` — filters to that calendar month |
| `startDate` | `2024-01-01` | ISO date |
| `endDate` | `2024-06-30` | ISO date |
| `page` | `1` | default 1 |
| `limit` | `50` | default 500, max 500 |
| `sort` | `-date` | `-date` (newest) · `date` · `-amount` · `amount` |

### Example cURL

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Rahul Sharma","email":"rahul@example.com","password":"Secure@123"}'
# → { "success": true, "token": "eyJ...", "user": { "_id": "...", "name": "Rahul Sharma" } }

# Login — save the token
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"rahul@example.com","password":"Secure@123"}'

# Set TOKEN variable for the following requests
TOKEN="eyJ..."

# Create an expense
curl -X POST http://localhost:5000/api/expenses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"title":"Grocery run","amount":1500,"type":"expense","category":"food","date":"2024-06-15"}'

# Get all expenses
curl http://localhost:5000/api/expenses \
  -H "Authorization: Bearer $TOKEN"

# Filter by month
curl "http://localhost:5000/api/expenses?month=2024-06" \
  -H "Authorization: Bearer $TOKEN"

# Analytics summary
curl "http://localhost:5000/api/expenses/summary?year=2024" \
  -H "Authorization: Bearer $TOKEN"

# Update an expense
curl -X PUT http://localhost:5000/api/expenses/EXPENSE_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"amount":1800,"notes":"Weekly groceries"}'

# Delete an expense
curl -X DELETE http://localhost:5000/api/expenses/EXPENSE_ID \
  -H "Authorization: Bearer $TOKEN"
```

---

## Step 4 — Deploy to Render (Free tier)

1. **Push to GitHub** — create a new repo, push the `SpendWiseBackend/` folder

2. Go to **https://render.com** → New → **Web Service**

3. Connect your GitHub repo

4. Configure:

   | Setting | Value |
   |---------|-------|
   | Runtime | Node |
   | Build Command | `npm install` |
   | Start Command | `npm start` |
   | Instance Type | Free |

5. **Environment Variables** → add all from `.env`:

   ```
   NODE_ENV        = production
   PORT            = 5000
   MONGODB_URI     = mongodb+srv://...your Atlas URI...
   JWT_SECRET      = your_64_char_hex_string
   JWT_EXPIRES_IN  = 30d
   ALLOWED_ORIGINS = *
   ```

6. Click **Deploy** — wait ~2 minutes

7. Your API is live at: `https://spendwise-api-xxxx.onrender.com`

8. Test it: `curl https://spendwise-api-xxxx.onrender.com/health`

> ⚠️ **Free Render instances sleep after 15 min of inactivity.** First request after sleep takes ~30 seconds. For production, upgrade to Starter ($7/mo) for always-on service.

---

## Step 5 — Deploy to Railway (Alternative)

1. Go to **https://railway.app** → New Project → Deploy from GitHub Repo
2. Select your repo
3. Add same environment variables in the **Variables** tab
4. Railway auto-detects Node.js — no config needed
5. Get your public URL from the deployment dashboard

Railway includes $5 free credit/month. Containers **never sleep**.

---

## Step 6 — Connect the Expo Frontend

### Install expo-secure-store

```bash
cd ExpenseTracker
npx expo install expo-secure-store
```

### Update the API URL in `src/services/api.ts`

```typescript
// Find your LAN IP:
//   Windows: ipconfig → look for "IPv4 Address"
//   Mac/Linux: ifconfig en0 | grep inet

const DEV_URL  = 'http://192.168.1.XXX:5000/api';         // ← your machine's LAN IP
const PROD_URL = 'https://spendwise-api-xxxx.onrender.com/api'; // ← your Render URL
```

> **Why not `localhost`?** Expo runs on your physical phone. `localhost` on the phone refers to the phone itself, not your computer. You must use your computer's LAN IP address.

### No other changes needed

The following files were already updated to work with the API:

| File | Change |
|------|--------|
| `src/services/api.ts` | New — typed API client, SecureStore token management |
| `src/context/AuthContext.tsx` | New — auth state + session restore on app launch |
| `src/store/index.ts` | Replaced — drop-in replacement, same interface, hits real API |
| `src/screens/Auth/LoginScreen.tsx` | New — login UI |
| `src/screens/Auth/RegisterScreen.tsx` | New — register UI |
| `src/screens/AddTransaction/AddTransactionScreen.tsx` | Fixed — uses API instead of SQLite |
| `src/screens/Settings/SettingsScreen.tsx` | Updated — shows user info, logout button |
| `App.tsx` | Updated — auth gate, NavigationContainer, AuthProvider |

---

## Security Design

| Layer | What's protected |
|-------|-----------------|
| **bcrypt cost 12** | Passwords never stored in plain text |
| **JWT 30-day expiry** | Tokens expire; re-login required after 30 days |
| **`userId` filter on every query** | Impossible to read/write another user's data |
| **`password: select: false`** | Password field never returned in any query |
| **Rate limiting** | 300 req/15min global; 20 req/15min on `/auth` |
| **Helmet.js** | Sets security headers: `X-Frame-Options`, `HSTS`, `CSP`, etc. |
| **10kb payload cap** | Prevents request-flooding attacks |
| **Generic auth errors** | Wrong email and wrong password return identical message (prevents user enumeration) |
| **No stack traces in production** | `NODE_ENV=production` suppresses internal stack traces |

---

## Valid Expense Categories

`food` · `transport` · `shopping` · `health` · `entertainment` · `bills` · `education` · `travel` · `personal` · `home` · `fitness` · `salary` · `freelance` · `investment` · `gift` · `rental` · `other`

---

## Troubleshooting

**"Cannot reach the server"**
→ Check your LAN IP in `api.ts`. Run `ipconfig` (Win) or `ifconfig` (Mac). Make sure backend is running (`npm run dev`). Make sure your phone and computer are on the same WiFi.

**"MongoDB connection failed"**
→ Check your `MONGODB_URI` in `.env`. Make sure `0.0.0.0/0` is in Atlas Network Access. Check the username/password are correct.

**"Token expired"**
→ Normal behaviour after 30 days. The app will show the login screen automatically.

**Render: first request is slow**
→ Free tier sleeps. First wake-up takes ~30s. Normal after that. Upgrade to Starter for always-on.

**expo-secure-store not found**
→ Run `npx expo install expo-secure-store` in the ExpenseTracker folder.
