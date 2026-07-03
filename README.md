# 🎓 Learn — AI-Powered E-Learning Platform

An interactive e-learning platform where every course comes with its own AI tutor — represented as a fully animated 3D avatar you can talk to, customize, and learn from in real time.

---

## 🌟 What Is This Project?

**Learn** is a full-stack web application that combines online course enrollment with an AI-powered 3D avatar assistant. Instead of a plain chatbot, users interact with a 3D animated character that listens, speaks, lip-syncs, and responds to questions about the course they are studying. The avatar can be activated by voice using a wake word ("hey assistant"), and users can fully customize its appearance.

---

## 🗂️ Project Structure

```
new login/
├── public/                  # Static HTML entry point
├── src/
│   ├── components/
│   │   ├── HomePage.js          # Landing page
│   │   ├── SignIn.js            # User login
│   │   ├── SignUp.js            # User registration
│   │   ├── VerifyEmail.js       # Email verification page
│   │   ├── UserWelcome.js       # User dashboard after login
│   │   ├── Courses.js           # Browse and enroll in courses
│   │   ├── Chat.js              # Main chat page with avatar (per course)
│   │   ├── Avatar3D.js          # Three.js 3D avatar component
│   │   ├── AvatarCustomizer.js  # Avatar appearance customization panel
│   │   ├── WakeWordDetector.js  # Wake-word detection module
│   │   ├── AdminLogin.js        # Separate admin login
│   │   └── AdminDashboard.js    # Admin control panel
│   ├── App.js                   # Routes configuration
│   ├── App.css                  # Global styles (animated starfield background)
│   └── index.js
├── server/
│   ├── models/
│   │   ├── User.js              # User schema
│   │   ├── Course.js            # Course schema
│   │   ├── Enrollment.js        # Enrollment schema
│   │   ├── Admin.js             # Admin schema
│   │   └── PendingUser.js       # Pre-verification user schema
│   ├── routes/
│   │   ├── auth.js              # Register, login, /me endpoint
│   │   ├── courses.js           # CRUD courses, enroll, my-courses
│   │   ├── chat.js              # Proxy to Python AI backend
│   │   ├── admin.js             # Admin course/user management
│   │   ├── adminAuth.js         # Admin login/auth
│   │   └── emailVerification.js # Email verification flow
│   ├── middleware/
│   │   └── auth.js              # JWT authentication + admin authorization
│   ├── scripts/
│   │   └── populateData.js      # Seed script for sample courses
│   └── server.js                # Express app entry point
```

---

## 🚀 Features

### 🔐 Authentication
- User registration with first name, last name, email, and password
- Passwords hashed with **bcrypt** (12 salt rounds)
- **JWT tokens** (24h expiry) issued on login, stored in `localStorage`
- Email verification flow via `PendingUser` model
- Role-based access: `user` and `admin` roles
- Admin users are **blocked** from the user login route — they must use `/admin-login`
- Last login timestamp tracked per user

### 📚 Courses
- Browse all available courses (title, description, category, instructor, duration, level, price)
- Course categories: Programming, Design, Business, Marketing, Data Science
- Difficulty levels: Beginner, Intermediate, Advanced
- One-click enrollment — duplicate enrollments are prevented at the database level
- View enrolled courses with progress percentage and status (enrolled / completed / dropped)
- Admin can create and manage courses from the dashboard

### 💬 AI Chat (Per Course)
- Each course has its own dedicated chat page at `/chat/:courseId`
- Messages are sent to the **Node.js backend** (port 5000), which proxies them to a **Python AI server** (port 8000)
- Full conversation history is passed with each request for context-aware responses
- Echo prevention: if the AI returns the same text as the input, a fallback message is shown
- If the Python AI server is offline, a graceful error message is displayed

### 🤖 3D Avatar (Three.js)
- Built entirely with **Three.js** primitives (no external 3D model files)
- Avatar parts: head, neck, ears, eyes (with pupils and shine), eyebrows, nose, mouth, hair, shirt
- **Idle animation**: slow continuous Y-axis rotation when not active
- **Listening animation**: gentle head bob + subtle scale pulse, stops rotation to face user
- **Speaking animation**: mouth opens and closes in sync with speech (lip-sync via `SpeechSynthesisUtterance`)
- Glowing ring effect around avatar changes color: blue (speaking) → red (listening) → none (idle)
- Clicking the avatar canvas toggles the microphone on/off
- Scene is fully rebuilt when avatar config changes (useEffect on `[config]`)

### 🎨 Avatar Customization
- Opens as a floating panel to the left of the avatar
- **Skin tone**: 5 options (Light → Dark)
- **Hair style**: Short, Long, Curly, Bald
- **Hair color**: Black, Brown, Blonde, Red, Grey, White
- **Eye color**: Brown, Blue, Green, Black, Hazel
- **Shirt color**: Blue, Red, Green, Purple, Orange, Black, White
- Selected options highlighted with white border and scale effect
- Changes apply instantly — avatar rebuilds in real time

### 🎙️ Voice Interaction
- **Web Speech API** (`SpeechRecognition`) captures mic input
- Voice transcript displayed live in the avatar panel
- Auto-sends the message when the user stops speaking (`onend` event + `transcriptRef`)
- 🎤 mic button in the input bar — disabled while avatar is speaking (prevents echo)
- **Voice gender toggle** (👨/👩): switches between male and female Indian English (`en-IN`) TTS voices
- Each AI message has a 🔊 button to read it aloud; click again to pause (⏸️)

### 🗣️ Wake Word Detection (`WakeWordDetector.js`)
- Class-based module using continuous `SpeechRecognition`
- Trigger phrase: **"hey assistant"**
- Automatically restarts after silence (`no-speech` error)
- Ignores `aborted` errors gracefully
- Stops permanently on `audio-capture` error (microphone permission denied) — no restart loop
- Toggle button in the input bar: 🔇 Wake (inactive) → 🎙️ Active (green, glowing)
- All heard transcripts are forwarded to the avatar's voice input display box

### 👤 User Profile Dropdown
- Profile icon (👤) in the navbar opens a glassmorphism dropdown
- Shows: full name, email, and list of enrolled course titles
- Fetched from `GET /api/auth/me` using the stored JWT
- Closes when clicking outside (mousedown listener)

### 🛡️ Admin Panel
- Separate login at `/admin-login`
- Admin dashboard at `/admin-dashboard`
- Admins cannot log in through the user login route
- Can create courses and manage users

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, React Router v6 |
| 3D Graphics | Three.js |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcrypt |
| AI Backend | Python (external server on port 8000) |
| Voice | Web Speech API, SpeechSynthesis API |
| Styling | Inline styles (glassmorphism + animated starfield) |

---

## 🔌 API Endpoints

### Auth (`/api/auth`)
| Method | Route | Description |
|---|---|---|
| POST | `/register` | Register new user |
| POST | `/login` | User login (returns JWT) |
| GET | `/me` | Get current user info + enrolled courses |

### Courses (`/api/courses`)
| Method | Route | Description |
|---|---|---|
| GET | `/` | Get all courses |
| POST | `/` | Create course (admin only) |
| POST | `/enroll/:courseId` | Enroll in a course |
| GET | `/my-courses` | Get user's enrolled courses |

### Chat (`/api/chat`)
| Method | Route | Description |
|---|---|---|
| POST | `/` | Send message → proxied to Python AI at port 8000 |

---

## 🗄️ Database Models

### User
```
email, password (hashed), role (user/admin), isVerified,
firstName, lastName, createdAt, lastLogin
```

### Course
```
title, description, category, instructor, duration,
level (Beginner/Intermediate/Advanced), price, image, createdAt
```

### Enrollment
```
userId (ref: User), courseId (ref: Course), enrolledAt,
progress (0–100), status (enrolled/completed/dropped)
— unique index on (userId, courseId)
```

---

## ⚙️ Setup & Running

### Prerequisites
- Node.js, npm
- MongoDB running locally
- Python AI server running on port 8000

### Frontend
```bash
cd "new login"
npm install
npm start        # runs on http://localhost:3000
```

### Backend
```bash
cd "new login/server"
npm install
node server.js   # runs on http://localhost:5000
```

### Environment Variables (`server/.env`)
```
MONGODB_URI=mongodb://localhost:27017/loginapp
JWT_SECRET=your_jwt_secret
PORT=5000
```

---

## 🎨 UI Design

- **Background**: Animated starfield (CSS `body::before` and `body::after` with keyframe animations)
- **Style**: Glassmorphism — `rgba` backgrounds, `backdrop-filter: blur()`, soft borders
- **Layout**: Chat page is a 70/30 split — 70% chat messages, 30% avatar panel
- **All styling uses inline styles** — no Tailwind or CSS frameworks

---

## 🔒 Security Notes

- `.env` is in `.gitignore` — never committed
- `node_modules/` excluded from git
- Passwords never returned in API responses (`.select('-password')`)
- JWT verified on every protected route via `authenticateToken` middleware
- Admin routes protected by both `authenticateToken` + `authorizeAdmin`
