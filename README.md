# 🚀 CodePath — Full-Stack Web Application

A modern, secure and responsive full-stack web application built with React, Node.js, Express.js and MongoDB. The platform integrates secure user authentication, AI-powered functionality, email communication and real-time web push notifications to deliver a seamless user experience.

---

## 📌 Project Overview

CodePath is a full-stack web platform designed with a scalable architecture and modern development practices.

The application combines an interactive frontend with a robust backend to manage user authentication, database operations, API communication and intelligent services.

The project focuses on security, performance, maintainability and user experience.

## ✨ Key Features

### 🔐 Authentication & Security
- User registration and login.
- JWT-based authentication.
- Secure password hashing.
- Protected API routes.
- Forgot Password functionality.
- Email-based password reset.
- Time-limited password reset tokens.
- Secure authentication workflows.

### 📧 Email Integration
- Automated email communication.
- Gmail SMTP integration using Nodemailer.
- Password reset email delivery.
- HTML-based email templates.
- Secure email configuration.

### 🤖 AI Integration
- AI API integration.
- Configurable AI model.
- Configurable AI API endpoint.
- Secure backend-side API communication.

### 🔔 Real-Time Notifications
- Web Push Notifications.
- VAPID authentication.
- Browser notification subscriptions.
- Public and private VAPID key configuration.

### 🗄️ Database Management
- MongoDB database integration.
- Mongoose-based data management.
- User data storage.
- Structured database collections.
- Secure password and token management.

### 🎨 Frontend
- React.js with Vite.
- Responsive user interface.
- Component-based architecture.
- API integration.
- Dynamic application interactions.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Backend | Node.js |
| Server Framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT |
| Password Security | bcrypt |
| Email Service | Nodemailer |
| AI Integration | OpenAI API |
| Notifications | Web Push / VAPID |
| API Communication | REST API |
| Version Control | Git & GitHub |

---

## 📂 Project Structure

```text
CODEPATH/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   └── App.jsx
│   │
│   ├── .env
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

*Note: This is a suggested architecture. Align folder names and files with the actual repository.*

---

## ⚙️ Installation & Setup

### 1. Clone Repository

```bash
git clone YOUR_REPOSITORY_URL
```

```bash
cd CODEPATH
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the backend directory.

**Backend Environment Variables**

```env
NODE_ENV=development

PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_random_secret

CLIENT_URL=http://localhost:5173

AI_API_KEY=your_ai_api_key

AI_MODEL=your_configured_model

AI_BASE_URL=https://api.openai.com/v1

EMAIL_USER=your_email@gmail.com

EMAIL_PASS=your_gmail_app_password

VAPID_PUBLIC_KEY=your_vapid_public_key

VAPID_PRIVATE_KEY=your_vapid_private_key

VAPID_SUBJECT=mailto:support@codepath.dev
```

Create another `.env` file inside the frontend directory.

**Frontend Environment Variables**

```env
VITE_API_URL=http://localhost:5000/api
```

### 5. Start Backend Server

```bash
cd backend
npm run dev
```

### 6. Start Frontend Server

Open another terminal:

```bash
cd frontend
npm run dev
```

Open your browser:

```text
http://localhost:5173
```

---

## 🔑 External Service Configuration

The application requires the following external services:

| Service | Purpose |
|---|---|
| MongoDB Atlas | Cloud database |
| Gmail SMTP | Email communication |
| OpenAI API | AI functionality |
| VAPID | Web Push authentication |

### MongoDB Atlas
Create a MongoDB Atlas cluster and configure the database connection string in `MONGO_URI`.

### Gmail SMTP
Enable Google 2-Step Verification and generate an App Password for Nodemailer.

### OpenAI API
Generate an API key through the OpenAI Developer Platform and configure the AI model.

### VAPID Keys
Install the web-push package:

```bash
npm install web-push
```

Generate VAPID keys:

```bash
npx web-push generate-vapid-keys
```

Store the generated keys in the backend environment file.

---

## 🔄 Application Workflow

```text
             USER
               |
               ▼
        React Frontend
               |
               ▼
        REST API Requests
               |
               ▼
       Node.js + Express
               |
       ┌───────┼────────┐
       ▼       ▼        ▼
    MongoDB   JWT     AI API
       |
       ▼
  User Management

       Email Service
            |
            ▼
      Gmail SMTP
            |
            ▼
    Password Reset Email

      Web Push Service
            |
            ▼
     Browser Notifications
```

---

## 🔒 Security Practices

- Store sensitive credentials in environment variables.
- Never expose private API keys in frontend code.
- Use bcrypt for password hashing.
- Use JWT for authentication.
- Generate cryptographically secure password reset tokens.
- Store hashed reset tokens in the database.
- Implement token expiration.
- Validate incoming API requests.
- Configure CORS properly.
- Protect sensitive backend routes.
- Never commit `.env` files to GitHub.

---

## 🚀 Future Improvements

- Advanced user dashboard.
- Enhanced AI-powered features.
- Improved notification management.
- Email verification during registration.
- Advanced user profile management.
- Performance optimization.
- Production deployment.
- Automated testing.

---

## 💻 Development Tools

- Visual Studio Code
- Git
- GitHub
- Postman
- MongoDB Compass
- MongoDB Atlas
- Google Chrome

---

## 👨‍💻 Developer

**Piyush Nipane**

Full-Stack Developer | Java Developer | AR/VR Developer

Interested in building scalable applications, exploring modern technologies and developing practical software solutions.

---

## 📄 License

This project is developed for learning, development and practical implementation purposes.

---

🌐 Live Demo

Visit Website: CodePath – [Live Application](https://code-path-ecru.vercel.app)

---

<p align="center">
  <b>Built with ❤️ using modern web technologies.</b>
</p>
