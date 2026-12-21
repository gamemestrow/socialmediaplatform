# Social — Mini Social Post Application

A responsive, dark-themed full-stack social feed inspired by the TaskPlanet **Social** interface. Users can sign up, log in, publish posts (text, image, or both), browse a public feed with cursor-based infinite scroll and sorting filters, like/unlike posts with optimistic UI updates, inspect who liked each post, comment inline, and manage their profile and password.

---

## Features

- **Authentication**: Email + password signup & login with `bcryptjs` hashing, JWT Bearer auth, auto-logout on expired tokens (401), password visibility toggle, and rate limiting on auth routes.
- **Create Posts**: Multiline composer with underline input, image attachment (max 5 MB, JPEG/PNG/WebP/GIF) streamed directly from memory to Cloudinary, removable preview, upload progress bar, and instant feed insertion.
- **Public Feed & Filtering**: Viewable read-only when signed out (protected interactions prompt login). Horizontally scrollable filter chips: **All Post** (latest), **Most Liked**, and **Most Commented**.
- **Cursor-Based Infinite Scroll**: Stable tie-broken base64url cursors (no duplicate or skipped posts), `IntersectionObserver` auto-loading, **Load more** fallback button, skeleton loaders, error retry state, and `"You're all caught up"` footer.
- **Likes & Comments**: Optimistic UI updates with rollback + toast on failure. Animated heart fill on like, popover listing usernames who liked a post, and inline expandable comment section with newest-first sorting and `"View all comments"` toggle.
- **Responsive Dark UI**: Custom Material UI v6 dark theme paired with CSS variables (`tokens.css`) — **no TailwindCSS**. Strict 8px spacing scale, `#hashtag` linkification, full-screen image lightbox, broken-image fallback, mobile-only glowing `+` FAB, and minimalist sticky navbar with profile dropdown (`My Profile`, `Settings`, `Logout`).
- **Strictly 2 MongoDB Collections**: `users` and `posts` (denormalized author snapshot for zero-join feed queries).

---

## Tech Stack

- **Frontend**: React 18 (Vite), React Router v6, Axios, Material UI v6 + Emotion, Inter (Google Fonts)
- **Backend**: Node.js (ESM), Express 4, Zod validation, Helmet, CORS, Express Rate Limit, Morgan
- **Database**: MongoDB (Mongoose 8) — `users` and `posts` collections only
- **Media Storage**: Multer (memory storage, 5 MB limit) + Cloudinary
- **Deployment**: MongoDB Atlas · Render (backend) · Vercel or Netlify (frontend)

---

## Folder Structure

```text
/
├── backend/
│   ├── src/
│   │   ├── config/         # env.js, db.js, cloudinary.js
│   │   ├── controllers/    # auth.controller.js, post.controller.js
│   │   ├── middleware/     # auth.js, errorHandler.js, upload.js, validate.js, rateLimiter.js
│   │   ├── models/         # User.js, Post.js
│   │   ├── routes/         # auth.routes.js, post.routes.js
│   │   └── utils/          # ApiError.js, asyncHandler.js, cursor.js, validators.js, seed.js
│   ├── .env.example
│   ├── eslint.config.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   │   └── _redirects      # Netlify SPA routing fallback
│   ├── src/
│   │   ├── api/            # client.js (Axios + interceptors), auth.api.js, posts.api.js
│   │   ├── components/     # Navbar, ProfileMenu, PostComposer, PostCard, CommentSection,
│   │   │                   # FeedFilters, LikesPopover, ImageLightbox, PostBody,
│   │   │                   # UserAvatar, EmptyState, PostSkeleton, ProtectedRoute, AuthPromptDialog, AuthLayout
│   │   ├── context/        # AuthContext.jsx, ToastContext.jsx
│   │   ├── hooks/          # useInfiniteFeed.js, usePostActions.js, useAuth.js, useToast.js, useDebounce.js
│   │   ├── pages/          # Feed.jsx, Login.jsx, Signup.jsx, Profile.jsx, Settings.jsx, NotFound.jsx
│   │   ├── theme/          # theme.js (MUI dark theme), tokens.css (CSS variables)
│   │   ├── utils/          # timeAgo.js, validators.js, avatarColor.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── vercel.json         # Vercel SPA routing fallback
│   └── vite.config.js
├── .gitignore
├── .prettierrc
└── README.md
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `NODE_ENV` | No | `development` | `development` or `production` |
| `PORT` | No | `5000` | HTTP port for Express |
| `MONGODB_URI` | **Yes** | — | MongoDB Atlas / local connection string |
| `JWT_SECRET` | **Yes** | — | Random secret string (≥32 chars in production) |
| `JWT_EXPIRES_IN` | No | `7d` | JWT expiration window |
| `CLIENT_URL` | **Yes** (prod) | `http://localhost:5173` | Allowed frontend origin(s), comma-separated |
| `CLOUDINARY_CLOUD_NAME` | For images | — | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | For images | — | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | For images | — | Cloudinary API secret |
| `CLOUDINARY_FOLDER` | No | `mini-social-posts` | Destination folder in Cloudinary |

### Frontend (`frontend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | Yes | `http://localhost:5000/api` | Backend REST API base URL (no trailing slash) |

---

## Local Setup

### 1. Prerequisites
- Node.js 18+ and npm
- MongoDB Atlas cluster (or local MongoDB instance)
- Cloudinary free account (required only for image uploads; text-only posts work without it)

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env   # On Windows PowerShell: copy .env.example .env
# Edit .env with your MONGODB_URI, JWT_SECRET, and Cloudinary keys
npm run dev
```
The API starts at `http://localhost:5000`. Verify via `http://localhost:5000/api/health`.

### 3. Seed Demo Data (optional)
Populates 3 demo users and 10 demo posts:
```bash
cd backend
npm run seed
# To wipe existing users/posts and reseed from scratch:
npm run seed -- --reset
```
Demo credentials (all share password `Password123!`):
- `aarav@example.com` (`@aarav_dev`)
- `maya@example.com` (`@maya_designs`)
- `rohan@example.com` (`@rohan_builds`)

### 4. Frontend
```bash
cd frontend
npm install
cp .env.example .env   # On Windows PowerShell: copy .env.example .env
# Ensure VITE_API_URL=http://localhost:5000/api
npm run dev
```
Open `http://localhost:5173`.

---

## REST API Reference

| Method | Endpoint | Auth | Request / Query | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | Public | — | `{ status, environment, database, cloudinaryConfigured, uptimeSeconds, timestamp }` |
| `POST` | `/api/auth/signup` | Public* | `{ username, email, password }` | `201 { token, user }` |
| `POST` | `/api/auth/login` | Public* | `{ email, password }` | `200 { token, user }` |
| `GET` | `/api/auth/me` | Bearer | — | `200 { user }` |
| `PATCH` | `/api/auth/password` | Bearer | `{ currentPassword, newPassword }` | `200 { message }` |
| `GET` | `/api/posts` | Optional Bearer | `?cursor=&limit=10&sort=latest\|liked\|commented&author=` | `200 { posts, nextCursor, hasMore }` |
| `GET` | `/api/posts/author/:userId/stats` | Optional Bearer | — | `200 { user, postsCount }` |
| `POST` | `/api/posts` | Bearer | `multipart/form-data`: `text?`, `image?` | `201 { post }` |
| `POST` | `/api/posts/:id/like` | Bearer | — | `200 { likesCount, liked, likes }` |
| `POST` | `/api/posts/:id/comments` | Bearer | `{ text }` | `201 { comment, commentsCount }` |
| `GET` | `/api/posts/:id/comments` | Public | — | `200 { comments, commentsCount }` |

`*` Rate-limited (30 requests / 15 min / IP).  
All error responses follow `{ success: false, message, errors? }`.

---

## Deployment Guide

### Step 1: MongoDB Atlas
1. Create a free M0 cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a user with read/write privileges.
3. Under **Network Access**, allow Render's outbound IPs (or `0.0.0.0/0` for testing).
4. Copy the connection string and add your database name (e.g., `/mini-social`).

### Step 2: Backend on Render
1. Push this repo to GitHub.
2. In Render, click **New → Web Service** and connect the repository.
3. Set:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
4. Add environment variables: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CLIENT_URL` (update with your Vercel/Netlify URL in Step 3), `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
5. Deploy and copy your Render URL (e.g., `https://mini-social-api.onrender.com`).

### Step 3: Frontend on Vercel (or Netlify)
- **Vercel**: Import repo → set **Root Directory** to `frontend` → Framework Preset `Vite` → set env var `VITE_API_URL=https://mini-social-api.onrender.com/api` → Deploy. SPA rewrites are preconfigured in `frontend/vercel.json`.
- **Netlify**: Import repo → Base directory `frontend` → Build command `npm run build` → Publish directory `dist` → set env var `VITE_API_URL=https://mini-social-api.onrender.com/api` → Deploy. SPA fallback is preconfigured in `frontend/public/_redirects`.

### Step 4: Finalize CORS
Update `CLIENT_URL` on Render to match your exact deployed frontend origin (no trailing slash, e.g. `https://your-app.vercel.app`) and redeploy/restart the backend. Multiple origins can be comma-separated.
