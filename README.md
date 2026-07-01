# NotifyExam.com 🎯

> Production-ready Government Exam Notification Platform

A modern, fast, SEO-optimised platform where students find Government Job Notifications, Admit Cards, Results, Exam Calendars and use an Eligibility Checker — all in one place.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔔 Notifications | Latest govt job notifications with search, filter, sort, pagination |
| 📋 Results | Download exam results with PDF links |
| 🎫 Admit Cards | Hall tickets / call letters with direct download |
| 📅 Exam Calendar | Calendar & table view with month/category filters |
| ✅ Eligibility Checker | Auto age-relaxation for OBC/SC/ST/EWS, returns matched exams |
| 🔐 Auth | JWT, bcrypt, role-based (Admin / User) |
| 🛡️ Admin Panel | Full CRUD — exams, results, admit cards, categories, users |
| ☁️ File Uploads | PDFs & images via Cloudinary |
| 🌙 Dark Mode | System-aware, toggle-able |
| 📱 Responsive | Mobile-first design |
| 🔍 SEO | Dynamic metadata, Open Graph, JSON-LD, sitemap.xml, robots.txt |
| ⚡ Performance | Skeleton loaders, ISR, pagination, rate-limiting |

---

## 🗂️ Project Structure

```
notifyexam/
├── frontend/                 # Next.js 15 App Router
│   └── src/
│       ├── app/
│       │   ├── page.tsx                    # Home
│       │   ├── notifications/              # Listing + [slug] detail
│       │   ├── results/
│       │   ├── admit-cards/
│       │   ├── exam-calendar/
│       │   ├── eligibility-checker/
│       │   ├── dashboard/                  # User dashboard
│       │   ├── login/ & register/
│       │   ├── admin/                      # Admin panel (protected)
│       │   │   ├── notifications/
│       │   │   ├── results/
│       │   │   ├── admit-cards/
│       │   │   ├── categories/
│       │   │   └── users/
│       │   ├── ssc-jobs/                   # SEO category pages
│       │   ├── railway-jobs/
│       │   ├── upsc-jobs/
│       │   ├── banking-jobs/
│       │   ├── police-jobs/
│       │   ├── defence-jobs/
│       │   ├── sitemap.ts                  # Dynamic XML sitemap
│       │   ├── robots.ts
│       │   ├── not-found.tsx
│       │   └── error.tsx
│       ├── components/
│       │   ├── layout/   (Header, Footer, MainLayout, ThemeProvider)
│       │   ├── notifications/ (ExamCard)
│       │   └── shared/   (SearchBar, Pagination, Skeleton, CategoryPage)
│       ├── lib/          (api.ts, auth.tsx, utils.ts)
│       └── types/        (index.ts)
│
└── backend/                  # Express.js + TypeScript
    ├── prisma/
    │   ├── schema.prisma
    │   └── seed.ts
    └── src/
        ├── index.ts
        ├── controllers/
        │   ├── authController.ts
        │   ├── examController.ts
        │   ├── adminController.ts
        │   ├── eligibilityController.ts
        │   └── resultController.ts
        ├── routes/
        │   ├── auth.ts, exams.ts, results.ts
        │   ├── admitCards.ts, eligibility.ts
        │   ├── admin.ts, upload.ts
        ├── middleware/
        │   ├── auth.ts        (authenticate, requireAdmin, optionalAuth)
        │   ├── validate.ts    (Zod schema middleware)
        │   ├── errorHandler.ts
        │   └── notFound.ts
        └── utils/
            ├── prisma.ts, jwt.ts
            ├── cloudinary.ts, response.ts
```

---

## 🗄️ Database Schema

```prisma
User        { id, name, email, password, role(USER|ADMIN), createdAt }
Category    { id, name, slug, icon }
Exam        { id, title, slug, department, categoryId, vacancies, salary,
              qualification, ageMin, ageMax, gender, states[],
              applicationStart, applicationEnd, examDate,
              officialWebsite, pdfUrl, status, description, createdAt }
Result      { id, examId, title, pdfUrl, publishedAt }
AdmitCard   { id, examId, title, pdfUrl, publishedAt }
SavedExam   { id, userId, examId, savedAt }
```

---

## 🚀 Quick Start (Local Dev)

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ (or Neon free tier)
- Cloudinary account (free tier works)

### 1. Clone & Install

```bash
git clone https://github.com/yourname/notifyexam.git
cd notifyexam
npm run install:all
```

### 2. Configure Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your DATABASE_URL, JWT_SECRET, Cloudinary keys
```

```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://user:pass@localhost:5432/notifyexam"
JWT_SECRET=your-super-secret-key-min-32-chars
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
FRONTEND_URL=http://localhost:3000
```

### 3. Configure Frontend

```bash
cd frontend
cp .env.example .env.local
```

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Set Up Database

```bash
cd backend
npx prisma migrate dev --name init
npm run prisma:seed
```

Seed creates:
- **Admin**: `admin@notifyexam.com` / `admin@123`
- 8 categories (SSC, Railway, UPSC, Banking, Police, Defence, Teaching, State PSC)
- 3 sample exams with results & admit cards

### 5. Start Dev Servers

```bash
# Terminal 1 – Backend (port 5000)
npm run dev:backend

# Terminal 2 – Frontend (port 3000)
npm run dev:frontend
```

Open http://localhost:3000

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Register new user |
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET  | `/api/auth/me` | Bearer | Current user |

### Public
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/exams` | List exams (search, category, status, sort, page) |
| GET | `/api/exams/:slug` | Single exam with results & admit cards |
| GET | `/api/exams/categories` | All categories with counts |
| GET | `/api/results` | List results (search, page) |
| GET | `/api/admit-cards` | List admit cards (search, page) |
| POST | `/api/eligibility-check` | Check eligible exams |

### User (Bearer required)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/exams/save` | Save exam |
| DELETE | `/api/exams/save/:examId` | Unsave exam |
| GET | `/api/exams/user/saved` | Get saved exams |

### Admin (Bearer + ADMIN role)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/stats` | Dashboard stats |
| POST/PUT/DELETE | `/api/admin/exams` | Exam CRUD |
| POST/DELETE | `/api/admin/results` | Result CRUD |
| POST/DELETE | `/api/admin/admit-cards` | Admit card CRUD |
| POST/DELETE | `/api/admin/categories` | Category CRUD |
| GET/DELETE | `/api/admin/users` | User management |
| POST | `/api/upload/pdf` | Upload PDF to Cloudinary |
| POST | `/api/upload/image` | Upload image to Cloudinary |

---

## ☁️ Deployment

### Backend → Railway

1. Push repo to GitHub
2. Create new project on [Railway](https://railway.app)
3. Add PostgreSQL plugin (or connect Neon)
4. Set environment variables (same as `.env`)
5. Deploy — Railway auto-detects Node.js via `railway.json`

The `startCommand` in `railway.json` runs:
```
npm run build && npx prisma migrate deploy && npm start
```

### Frontend → Vercel

1. Import repo on [Vercel](https://vercel.com)
2. Set root directory to `frontend`
3. Add environment variables:
   - `NEXT_PUBLIC_API_URL` → your Railway backend URL
   - `NEXT_PUBLIC_APP_URL` → your Vercel URL
4. Deploy

### Database → Neon

1. Create free project at [neon.tech](https://neon.tech)
2. Copy connection string
3. Set as `DATABASE_URL` in both Railway and local `.env`
4. Neon supports Prisma out of the box

---

## 🔒 Security

- **JWT** tokens with configurable expiry
- **bcryptjs** with cost factor 12 for password hashing
- **Helmet** for HTTP security headers
- **CORS** restricted to frontend origin
- **Rate limiting**: 100 req/15min global, 10 req/15min for auth routes
- **Zod** schema validation on all inputs
- **Role-based** middleware guards all admin routes
- **Admin panel** client-side redirect if not authenticated

---

## 🎨 Design System

```
Primary:   #2563EB  (Blue 600)
Secondary: #1E293B  (Slate 800)
Accent:    #F59E0B  (Amber 500)

Fonts:     Inter (Google Fonts)
Icons:     Lucide React
UI Base:   Tailwind CSS + Radix UI primitives
```

---

## 🧩 Key Implementation Notes

### Eligibility Checker
Age relaxation applied server-side before DB query:
- OBC → +3 years   
- SC/ST → +5 years  
- GEN/EWS → 0 years  

Qualification mapped to numeric level (10th=1 … PhD=6) and compared with exam requirements.

### SEO Strategy
- **Dynamic metadata** per exam page (title, description, OG, JSON-LD JobPosting)
- **Category pages** (`/ssc-jobs`, `/railway-jobs` etc.) target high-volume keywords
- **XML sitemap** auto-generated from DB including all exam slugs
- **ISR** (Incremental Static Regeneration) on exam detail pages (`revalidate: 3600`)

### Cloudinary Integration
- PDFs uploaded via `multer-storage-cloudinary` with `resource_type: 'raw'`
- Images auto-resized to 1200×630 for OG images
- File size limits: 10 MB PDFs, 5 MB images

---

## 📦 Tech Stack Summary

| Layer | Technology |
|---|---|
| Frontend Framework | Next.js 15 (App Router) |
| UI | Tailwind CSS, Radix UI, Lucide Icons |
| Forms | React Hook Form + Zod |
| State | React Context (Auth) |
| HTTP Client | Axios |
| Backend | Express.js + TypeScript |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT + bcryptjs |
| File Storage | Cloudinary |
| Validation | Zod (both ends) |
| Frontend Deploy | Vercel |
| Backend Deploy | Railway |
| DB Hosting | Neon PostgreSQL |

---

## 📄 License

MIT © 2024 NotifyExam.com
