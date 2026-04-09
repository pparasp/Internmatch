# 🚀 InternMatch

**AI-powered internship matching platform — Local-first, cloud-ready.**

Built with React + Vite + Node.js + MongoDB. Runs 100% locally with zero cloud dependencies. Upgrade to AWS by flipping a single environment variable.

---

## ✨ Features

- 🎯 **Smart Matching** — AI scoring ranks internships by how well they fit your skills
- 📄 **Resume Upload + Parsing** — Auto-extracts skills from PDFs
- 🗺️ **Career Roadmap** — Skill gap analysis for any target role
- 📊 **Application Tracker** — Full pipeline with real-time status updates
- 🔔 **Real-time Notifications** — Socket.IO powered alerts
- ☁️ **AWS-ready** — Flip `USE_AWS=true` to upgrade to S3, Cognito, SES, DynamoDB

---

## 🏃 Quick Start (Local)

### Prerequisites
- Node.js 18+
- MongoDB (local or Docker)

### Option A: Manual Setup

```bash
# 1. Clone and navigate
cd internmatch

# 2. Backend
cd backend
cp .env.example .env       # or edit .env directly
npm install
npm run dev                # starts on :5000

# 3. Frontend (new terminal)
cd frontend
npm install
npm run dev                # starts on :5173
```

Open http://localhost:5173 🎉

### Option B: Docker (recommended)

```bash
# One command starts everything
docker compose up --build

# Access:
#   Frontend:  http://localhost:5173
#   Backend:   http://localhost:5000
#   MongoDB:   mongodb://localhost:27017
```

---

## ⚙️ Environment Variables

### Backend `.env`

| Variable         | Default                              | Required     |
|-----------------|--------------------------------------|--------------|
| `USE_AWS`        | `false`                              | Always       |
| `NODE_ENV`       | `development`                        | Always       |
| `PORT`           | `5000`                               | Always       |
| `MONGODB_URI`    | `mongodb://localhost:27017/internmatch` | Local mode |
| `JWT_SECRET`     | _(set a strong secret)_              | Local mode   |
| `JWT_EXPIRES_IN` | `7d`                                 | Local mode   |
| `CLIENT_URL`     | `http://localhost:5173`              | Always       |

### AWS mode additional variables (only when `USE_AWS=true`)

| Variable                   | Description               |
|---------------------------|---------------------------|
| `AWS_REGION`               | e.g. `us-east-1`          |
| `AWS_ACCESS_KEY_ID`        | IAM credentials           |
| `AWS_SECRET_ACCESS_KEY`    | IAM credentials           |
| `AWS_S3_BUCKET`            | Bucket for resume uploads |
| `AWS_COGNITO_USER_POOL_ID` | Cognito user pool         |
| `AWS_COGNITO_CLIENT_ID`    | Cognito app client        |
| `AWS_SES_FROM_EMAIL`       | Verified SES email        |
| `AWS_DYNAMODB_LOGS_TABLE`  | DynamoDB table name       |

---

## 🏗️ Architecture

```
internmatch/
├── backend/
│   ├── config/
│   │   ├── index.js          ← Central config + AWS validation
│   │   └── database.js       ← MongoDB connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── internshipController.js
│   │   ├── applicationController.js
│   │   └── resumeController.js
│   ├── middleware/
│   │   ├── auth.js           ← JWT / Cognito middleware
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Internship.js
│   │   ├── Application.js
│   │   └── Log.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── internships.js
│   │   ├── applications.js
│   │   └── resume.js
│   ├── utils/
│   │   ├── auth.js           ← JWT (local) or Cognito (AWS)
│   │   ├── storage.js        ← Local disk or S3
│   │   ├── email.js          ← Console or SES
│   │   └── logger.js         ← MongoDB or DynamoDB
│   └── server.js
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── LandingPage.jsx
│       │   ├── LoginPage.jsx
│       │   ├── RegisterPage.jsx
│       │   ├── Dashboard.jsx
│       │   ├── InternshipsPage.jsx
│       │   ├── InternshipDetail.jsx
│       │   ├── ApplicationsPage.jsx
│       │   ├── ProfilePage.jsx
│       │   ├── MatchesPage.jsx
│       │   └── RoadmapPage.jsx
│       ├── components/
│       │   └── Layout.jsx
│       ├── context/
│       │   └── AuthContext.jsx
│       └── utils/
│           └── api.js
├── docker-compose.yml
└── mongo-init.js             ← Seed data (6 sample internships)
```

---

## 🔌 Abstraction Layers

The entire infrastructure switches automatically based on `USE_AWS`:

| Feature   | `USE_AWS=false`      | `USE_AWS=true`      |
|-----------|---------------------|---------------------|
| Auth      | JWT (jsonwebtoken)   | AWS Cognito          |
| Storage   | Local disk (multer)  | AWS S3 (multer-s3)  |
| Email     | Console log          | AWS SES              |
| Logging   | MongoDB              | AWS DynamoDB         |
| Database  | Local MongoDB        | MongoDB Atlas        |

---

## 📡 API Reference

### Auth
| Method | Endpoint              | Auth     | Description          |
|--------|-----------------------|----------|----------------------|
| POST   | `/api/auth/register`  | None     | Register user        |
| POST   | `/api/auth/login`     | None     | Login                |
| GET    | `/api/auth/me`        | JWT      | Get current user     |
| PUT    | `/api/auth/profile`   | JWT      | Update profile       |

### Internships
| Method | Endpoint                    | Auth     | Description           |
|--------|-----------------------------|----------|-----------------------|
| GET    | `/api/internships`          | Optional | Browse internships    |
| GET    | `/api/internships/:id`      | Optional | Get internship detail |
| GET    | `/api/internships/matches`  | Required | Get personalized matches |
| GET    | `/api/internships/roadmap`  | Required | Career roadmap        |
| POST   | `/api/internships`          | Employer | Create internship     |

### Applications
| Method | Endpoint                         | Auth     | Description        |
|--------|----------------------------------|----------|--------------------|
| POST   | `/api/applications`              | Student  | Apply              |
| GET    | `/api/applications/my`           | Student  | My applications    |
| PUT    | `/api/applications/:id/status`   | Employer | Update status      |
| PUT    | `/api/applications/:id/withdraw` | Student  | Withdraw           |

### Resume
| Method | Endpoint             | Auth     | Description     |
|--------|----------------------|----------|-----------------|
| POST   | `/api/resume/upload` | Required | Upload resume   |
| DELETE | `/api/resume`        | Required | Delete resume   |

---

## ☁️ Upgrading to AWS

### Step 1 — Configure AWS services

```bash
# 1. Create S3 bucket (for resumes)
aws s3 mb s3://internmatch-resumes --region us-east-1

# 2. Set CORS on the bucket
aws s3api put-bucket-cors --bucket internmatch-resumes --cors-configuration '{
  "CORSRules": [{"AllowedOrigins":["*"],"AllowedMethods":["GET","PUT","POST"],"AllowedHeaders":["*"]}]
}'

# 3. Create Cognito User Pool
aws cognito-idp create-user-pool --pool-name InternMatch \
  --auto-verified-attributes email

# 4. Verify SES email
aws ses verify-email-identity --email-address noreply@yourdomain.com

# 5. Create DynamoDB table for logs
aws dynamodb create-table \
  --table-name internmatch-logs \
  --attribute-definitions AttributeName=id,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST
```

### Step 2 — Update `.env`

```env
USE_AWS=true

AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...

AWS_S3_BUCKET=internmatch-resumes
AWS_COGNITO_USER_POOL_ID=us-east-1_xxxxx
AWS_COGNITO_CLIENT_ID=your_client_id
AWS_SES_FROM_EMAIL=noreply@yourdomain.com
AWS_DYNAMODB_LOGS_TABLE=internmatch-logs
```

### Step 3 — Restart

```bash
npm run dev    # or docker compose up
```

That's it! The entire platform now runs on AWS infrastructure. ✅

---

## 🚀 Production Deployment (EC2)

```bash
# On EC2 instance (Amazon Linux 2023)
sudo yum install -y nodejs git

git clone https://github.com/yourrepo/internmatch
cd internmatch/backend

# Configure production env
cp .env.example .env
# Edit .env: set USE_AWS=true, add all AWS vars

npm install --production
npm start

# Use PM2 for process management
npm install -g pm2
pm2 start server.js --name internmatch-api
pm2 startup && pm2 save
```

---

## 🧪 Testing the API

```bash
# Health check
curl http://localhost:5000/health

# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alex","email":"alex@test.com","password":"password123"}'

# Browse internships
curl http://localhost:5000/api/internships

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alex@test.com","password":"password123"}'
```

---

## 📝 License

MIT — Built for the community. Use it, fork it, ship it.
#   t e m p  
 