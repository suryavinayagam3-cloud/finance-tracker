# FinanceTracker — MERN Stack Personal Finance Management

FinanceTracker is a full-stack personal finance management web application built with **MongoDB, Express.js, React.js (Vite), and Node.js**. It enables users to securely track income and expenses, manage monthly category budgets, monitor savings goals, and visualize financial trends.

## Tech Stack

- **Frontend:** React 18, Vite, React Router DOM, Axios, Recharts, Lucide React, `@react-oauth/google`
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `google-auth-library`, `helmet`, `cors`, `cookie-parser`, `dotenv`
- **Database:** MongoDB Atlas

## Project Structure

```text
FinanceTracker/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

## Environment Variables

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and fill in your values:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/financetracker?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key
GOOGLE_CLIENT_ID=your_google_oauth_client_id.apps.googleusercontent.com
CLIENT_URL=http://localhost:5173
```

### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id.apps.googleusercontent.com
```

## Running Locally

1. **Start the Backend:**
   ```bash
   cd server
   npm install
   npm run dev
   ```
2. **Start the Frontend:**
   ```bash
   cd client
   npm install
   npm run dev
   ```

## API Endpoints

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/google`, `POST /api/auth/logout`, `GET /api/auth/me`, `PUT /api/auth/profile`, `PUT /api/auth/change-password`
- **Transactions:** `POST /api/transactions`, `GET /api/transactions`, `GET /api/transactions/:id`, `PUT /api/transactions/:id`, `DELETE /api/transactions/:id`
- **Dashboard:** `GET /api/transactions/summary`, `GET /api/transactions/by-category`, `GET /api/transactions/monthly-trends`
- **Budgets:** `POST /api/budgets`, `GET /api/budgets`, `PUT /api/budgets/:id`, `DELETE /api/budgets/:id`
- **Goals:** `POST /api/goals`, `GET /api/goals`, `PUT /api/goals/:id`, `DELETE /api/goals/:id`

## Deployment

- **Frontend (Vercel):** Set root directory to `client`, build command `npm run build`, output directory `dist`, and configure `VITE_API_URL` and `VITE_GOOGLE_CLIENT_ID`.
- **Backend (Render / Railway):** Set root directory to `server`, start command `npm start`, and configure `MONGO_URI`, `JWT_SECRET`, `GOOGLE_CLIENT_ID`, `CLIENT_URL`, and `NODE_ENV=production`.
