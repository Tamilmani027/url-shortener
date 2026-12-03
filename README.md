# URL Shortener

A full-stack URL shortener with account registration, email activation, JWT authentication, click tracking, and a dashboard with analytics. Users can create short links, manage their links, and view how many clicks each link has received.

## Features

- **User accounts** — register, email activation, login, and logout
- **Password recovery** — forgot/reset password flow via email
- **URL shortening** — generate an 8-character short code for any long URL
- **Redirects** — visiting `/<shortCode>` redirects to the original URL and increments its click count
- **My URLs** — table of all links created by the signed-in user
- **Dashboard analytics** — totals for URLs created today/this month, total clicks, and a 7-day activity chart
- **Protected routes** — JWT access tokens guard URL creation and stats endpoints
- **Responsive UI** — React + Redux Toolkit frontend with toast notifications

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Backend | Node.js, Express 5, MongoDB, Mongoose, JWT, bcryptjs, nanoid |
| Email | [Brevo](https://www.brevo.com/) transactional email API |
| Frontend | React 19, Vite, React Router, Redux Toolkit, Axios |
| UI/UX | Formik + Yup, React Toastify, Recharts |

## Project Structure

```
url-shortener/
├── backend/
│   ├── controllers/       # Auth, URL, and stats request handlers
│   ├── database/          # MongoDB connection
│   ├── middleware/        # JWT verification middleware
│   ├── models/            # User and ShortUrl Mongoose models
│   ├── routes/            # Express route definitions
│   ├── services/          # Password reset email service
│   ├── utils/             # Brevo email helper
│   └── index.js           # Express app entry point
└── frontend/
    ├── public/
    └── src/
        ├── components/    # Pages and UI components
        ├── slices/        # Redux auth and URL slices
        ├── store/         # Redux store
        ├── styles/        # Global and dashboard styles
        └── utils/         # Axios auth interceptor
```

## Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer (uses the global `fetch` API for email)
- A MongoDB database (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- A Brevo account and API key for sending account activation and password reset emails

## Getting Started

Clone the repository and install dependencies for both apps:

```bash
git clone https://github.com/Tamilmani027/url-shortener.git
cd url-shortener

cd backend && npm install
cd ../frontend && npm install
```

### Backend Setup

Create `backend/.env`:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<database>
PORT=5000
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:5173
BREVO_API_KEY=your-brevo-api-key
EMAIL_USER=verified-sender@example.com
```

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `PORT` | Port the API listens on (defaults to `5000`) |
| `JWT_SECRET` | Secret used to sign activation, reset, and access tokens |
| `CLIENT_URL` | Frontend origin used to build activation and reset links |
| `BREVO_API_KEY` | Brevo API key used to send emails |
| `EMAIL_USER` | Verified sender email address in Brevo |

Start the API:

```bash
cd backend
npm start
```

The server runs at `http://localhost:5000`. A health check is available at `GET /`.

### Frontend Setup

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

`VITE_API_URL` is optional; if omitted, the app falls back to the hosted API URL defined in `src/main.jsx`. The `/api` suffix is added automatically when missing.

Start the dev server:

```bash
cd frontend
npm run dev
```

The app runs at `http://localhost:5173` by default. Make sure `CLIENT_URL` in the backend matches this origin so activation and reset links work.

## Available Scripts

### Backend

| Command | Description |
| --- | --- |
| `npm start` | Start the Express server |

### Frontend

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |

## API Reference

All API endpoints are prefixed with `/api`. Protected endpoints require an `Authorization: Bearer <token>` header.

### Authentication

| Method | Endpoint | Body | Auth | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/api/register` | `{ name, email, password }` | No | Create an account and send an activation email |
| `POST` | `/api/activate/:token` | — | No | Activate an account using the emailed token |
| `POST` | `/api/login` | `{ email, password }` | No | Sign in and receive an access token |
| `POST` | `/api/forgot-password` | `{ email }` | No | Send a password reset email |
| `POST` | `/api/reset-password/:token` | `{ password }` | No | Set a new password with the emailed token |

### URLs and Statistics

| Method | Endpoint | Body | Auth | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/api/shorten` | `{ originalUrl }` | Yes | Create a short URL |
| `GET` | `/api/my-urls` | — | Yes | List the current user's short URLs |
| `GET` | `/api/dashboard/stats` | — | Yes | Get dashboard totals and 7-day chart data |
| `GET` | `/:shortCode` | — | No | Redirect to the original URL and record a click |

### Example

```bash
# Register
curl -X POST http://localhost:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@example.com","password":"secret123"}'

# Login
curl -X POST http://localhost:5000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@example.com","password":"secret123"}'

# Create a short URL (use the token returned by login)
curl -X POST http://localhost:5000/api/shorten \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"originalUrl":"https://example.com/some/long/path"}'
```

## How It Works

1. A user registers and receives an activation email containing a short-lived JWT.
2. After activation, the user logs in and receives a 1-day access token.
3. `POST /api/shorten` generates a unique 8-character code with `nanoid` and stores the URL, owner, and click count in MongoDB.
4. Visiting the short link (`GET /:shortCode`) looks up the code, increments `clicks`, and redirects the browser.
5. The dashboard and "My URLs" pages fetch aggregated statistics from the protected API using the access token.

If a protected request returns `401`, the frontend interceptor clears the local session and redirects to the login page.

## Deployment

- **Frontend** — deploy the `frontend` directory to a static host such as Vercel. The included `vercel.json` rewrites all routes to `index.html` for client-side routing. Set `VITE_API_URL` to the deployed API URL.
- **Backend** — deploy the `backend` directory to a Node.js host such as Render. Configure all backend environment variables, and set `CLIENT_URL` to the deployed frontend origin.

## License

This project is licensed under the ISC License.
