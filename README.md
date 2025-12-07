```markdown
# ⚡ aerchAI — AI-Powered Procurement & Proposal Management

aerchAI is a modern procurement automation system enabling businesses to create RFPs, email vendors, receive proposals, extract data using AI, and compare all responses in one dashboard.

This repository contains the full-stack monorepo:

- **Backend:** Node.js · Express · Prisma · PostgreSQL  
- **Frontend:** Next.js (App Router) · TailwindCSS · shadcn/ui  
- **AI:** Google Gemini  
- **Email:** SendGrid (Outbound + Inbound Webhook)  
- **Storage:** **Local File System Storage (NOT cloud-based)**

---

## 🚀 Features

- Create & send RFPs to vendors  
- Vendors reply from email (no login needed)  
- SendGrid inbound webhook receives replies  
- Store email body + attachments in **local file storage**  
- AI (Gemini) extracts structured proposal data  
- Compare all vendor proposals  
- Track vendor communication history  

---

## 📦 Monorepo Structure

```

aerchAI/
│
├── backend/
│   ├── prisma/               # Prisma schema & migrations
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── uploads/         # LOCAL FILE STORAGE DIRECTORY
│   └── README.md
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── hooks/
│   └── README.md
│
└── README.md

````

---

# ⚙️ Backend Setup

### 1. Install dependencies
```bash
cd backend
npm install
````

### 2. Create `.env`

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/aerchai"

# Email
SENDGRID_API_KEY=your_sendgrid_key
SENDGRID_FROM_EMAIL=noreply@aerchai.com
SENDGRID_INBOUND_TOKEN=your_inbound_token

# AI
GEMINI_API_KEY=your_gemini_key

# LOCAL STORAGE
FILE_UPLOAD_PATH=./src/uploads

PORT=4000
```

### 3. Create upload directory (required)

```bash
mkdir -p backend/src/uploads
```

### 4. Prisma migration

```bash
npx prisma migrate dev
```

### 5. Start backend

```bash
npm run dev
```

Backend URL:
`http://localhost:4000`

---

# 🗄 Local File Storage System

All incoming files (attachments, vendor proposals, documents) are stored in:

```
backend/src/uploads/
```

Each file is saved with a unique filename:

```
/uploads
   ├── 171345234234-invoice.pdf
   ├── 171345567882-quote.jpg
   └── 171345987223-proposal.docx
```

Path stored in database example:

```json
{
  "filePath": "uploads/171345234234-invoice.pdf",
  "originalName": "invoice.pdf"
}
```

Files are served using an Express static route:

```ts
app.use("/uploads", express.static("src/uploads"))
```

Access example:

```
http://localhost:4000/uploads/171345234234-invoice.pdf
```

---

# 📩 Email Workflow (SendGrid)

### Outbound Email

Backend → SendGrid → Vendor inbox

### Inbound Email

Vendor reply → SendGrid inbound parse → backend webhook:

```
POST /email/inbound
```

Backend extracts:

* From email
* Subject
* Body text / HTML
* Attachments → saved to `/uploads`
* Stored as ProposalResponse

---

# 🤖 AI Parsing (Google Gemini)

Example input:

```
We offer 150 units at 220 each. Delivery in 4 days.
```

Parsed output:

```json
{
  "items": [{ "qty": 150, "rate": 220 }],
  "delivery": "4 days",
  "total": 33000
}
```

Stored under vendor ↔ RFP.

---

# 🎨 Frontend Setup (Next.js)

### 1. Install dependencies

```bash
cd frontend
npm install
```

### 2. Create `.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_FILE_BASE=http://localhost:4000/uploads
```

### 3. Start frontend

```bash
npm run dev
```

Frontend URL:
`http://localhost:3000`

---

# 🔄 End-to-End Workflow

1. User creates RFP
2. User adds vendors
3. System sends emails
4. Vendors reply with proposal + attachments
5. SendGrid webhook receives reply
6. Files saved locally in `/uploads`
7. AI extracts proposal details
8. Proposal stored in DB
9. User views comparison dashboard

---

# 📡 API Endpoints

### Auth

| Method | Endpoint       | Description |
| ------ | -------------- | ----------- |
| POST   | `/auth/signup` | Register    |
| POST   | `/auth/login`  | Login       |
| GET    | `/auth/me`     | Get user    |

### RFP

| Method | Endpoint             |
| ------ | -------------------- |
| POST   | `/rfp/create`        |
| GET    | `/rfp/:id`           |
| POST   | `/rfp/send`          |
| GET    | `/rfp/:id/responses` |

### Email

```
POST /email/inbound
```

### AI Parsing

```
POST /ai/parse
```

### Files

```
GET /uploads/:fileName
```

---

# 🗂 Database Model Overview

```
User
Vendor
RFP
RFPItem
Proposal
ProposalItem
Attachment
EmailThread
```

---

# 🛠 Scripts

### Backend

```bash
npm run dev
npm run build
npx prisma studio
```

### Frontend

```bash
npm run dev
npm run build
npm run start
```

---

# 🚧 Roadmap

* AI vendor scoring
* PDF export of comparison
* Vendor login portal
* RFP templates
* Multi-org support

---

# 📜 License

MIT License

---

# 👤 Maintainer

**Santosh Kumar Pal**
GitHub: [https://github.com/Santosh130602/aerchAI](https://github.com/Santosh130602/aerchAI)

```
```
