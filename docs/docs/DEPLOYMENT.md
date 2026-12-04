# GovExam Hub — Deployment Guide

Deploy the **frontend** on Vercel and the **backend** on Railway (or Render). MongoDB Atlas hosts the database.

## Architecture

```
Vercel (Next.js)  →  Railway (Express API)  →  MongoDB Atlas
                              ↓
                         OpenAI API
```

---

## 1. MongoDB Atlas

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a database user and whitelist IP `0.0.0.0/0` (or Railway/Vercel IPs)
3. Copy connection string: `mongodb+srv://user:pass@cluster.mongodb.net/govexam-hub`

---

## 2. Backend — Railway

### Option A: Deploy from GitHub

1. Push `govexam-hub` to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Set **Root Directory** to `backend`
4. Railway detects `Dockerfile` or use `railway.toml`

### Environment Variables (Railway)

| Variable | Value |
|----------|-------|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Random 32+ char string |
| `JWT_REFRESH_SECRET` | Another random string |
| `OPENAI_API_KEY` | Your OpenAI key |
| `CLIENT_URL` | `https://your-app.vercel.app` |
| `PORT` | `5000` (Railway sets this automatically) |
| `NODE_ENV` | `production` |

### Persistent Storage (PDF uploads)

Railway ephemeral disk resets on redeploy. For production PDF storage:

- Use **Railway Volume** mounted at `/app/uploads`, or
- Upload PDFs to **Cloudinary** / **AWS S3** (recommended for production)

### Health Check

```
GET https://your-api.railway.app/api/health
```

### Seed Production DB (one-time)

```bash
railway run npm run seed
```

---

## 3. Frontend — Vercel

1. Go to [vercel.com](https://vercel.com) → Import Git Repository
2. Set **Root Directory** to `frontend`
3. Framework: Next.js (auto-detected)

### Environment Variables (Vercel)

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_API_URL` | `https://your-api.railway.app/api` |

4. Deploy

### vercel.json

The project includes `frontend/vercel.json` with Next.js defaults.

---

## 4. CORS

Ensure backend `CLIENT_URL` matches your Vercel domain exactly:

```
CLIENT_URL=https://govexam-hub.vercel.app
```

---

## 5. Render (Backend Alternative)

1. New Web Service → connect repo, root: `backend`
2. Build: `npm install`
3. Start: `node src/server.js`
4. Add same env vars as Railway
5. Enable disk for `uploads/` if using PDF upload

---

## 6. Post-Deploy Checklist

- [ ] Run seed script on production MongoDB
- [ ] Test login at `/login`
- [ ] Test API health endpoint
- [ ] Upload a sample PDF in Admin → PDF Papers
- [ ] Verify AI chatbot with `OPENAI_API_KEY`
- [ ] Set strong JWT secrets (never use defaults)

---

## 7. Local Development with Production API

```env
# frontend/.env.local
NEXT_PUBLIC_API_URL=https://your-api.railway.app/api
```

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| CORS error | Match `CLIENT_URL` to Vercel URL |
| 401 on admin | Login as admin, check JWT_SECRET matches |
| PDF parse fails | Ensure PDF has numbered Q + (a)(b)(c)(d) format |
| Chatbot offline | Set `OPENAI_API_KEY` on Railway |
| Uploads lost | Use Railway volume or cloud storage |
