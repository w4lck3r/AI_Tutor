# AI Tutor & Quiz Platform

A full-stack **AI-powered learning platform** where students can ask about formulas or concepts (like `(a+b)^2` or `E=MC²`) and receive explanations, figures, and examples. Instructors can create quizzes and track student progress.  

Built with the **PERN stack** (PostgreSQL, Express, React, Node.js) and **OpenAI GPT** for explanations.

---

## **Table of Contents**

1. [Features](#features)
2. [Technologies](#technologies)
3. [Architecture](#architecture)
4. [Installation](#installation)
5. [Environment Variables](#environment-variables)
6. [Database Setup](#database-setup)
7. [Running the App](#running-the-app)
8. [API Endpoints](#api-endpoints)
9. [Folder Structure](#folder-structure)
10. [Usage](#usage)
11. [Future Enhancements](#future-enhancements)

---

## **Features**

### Student
- Sign up / login with JWT authentication
- Ask AI for explanations on formulas or concepts
- See explanation paragraph, optional figure, and example exercises
- Take quizzes created by instructors
- View quiz results

### Instructor
- Sign up / login
- Create quizzes with multiple-choice questions
- View students’ quiz attempts and scores

---

## **Technologies**

- **Backend**: Node.js, Express, PostgreSQL
- **Frontend**: React, TailwindCSS
- **Authentication**: JWT, bcrypt
- **AI**: OpenAI GPT-4 for explanations
- **Database**: PostgreSQL, JSONB for quiz content
- **Development Tools**: Nodemon, dotenv, Postman

---

## **Architecture**

**Backend**
- `index.js`: Express app + routes
- `src/routes/`: API routes
- `src/controllers/`: Business logic
- `src/services/`: OpenAI integration and DB services
- `src/models/`: Database queries
- `src/config/db.js`: Postgres Pool connection
- `src/middleware/authMiddleware.js`: JWT auth & role checking

**Frontend**
- React SPA with **student and instructor dashboards**
- Components for login, AI tutor, quizzes, and progress tracking
- Context for JWT + user role management
- Fetch wrapper for API calls with authentication

---

## **Installation**

1. Clone the repository:

```bash
git clone https://github.com/w4lck3r/ai-tutor.git
cd ai-tutor
```

2. Install backend dependencies:
```bash
    cd backend
    npm install
```

3. Install frontend dependencies:
```bash
    cd ../frontend
    npm install
```
---

## **Environment Variables**
Create a .env file in the backend root:
```ini
    # PostgreSQL
    PGHOST=localhost
    PGPORT=5432
    PGUSER=postgres
    PGPASSWORD=your_db_password
    PGDATABASE=ai_learning

    # JWT
    JWT_SECRET=your_jwt_secret_here
    JWT_EXPIRES_IN=7d

    # OpenAI
    OPENAI_API_KEY=sk-XXXXXXXXXXXXXXXXXXXXXXXXXXXX

```

* Never commit .env to GitHub.

---
## **Database Setup (PostgreSQL)**
1. Open pgAdmin or psql.
2. Create the database:
```sql
CREATE DATABASE ai_learning;
```
3. Create tables:

```sql
    -- USERS table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'student',
    created_at TIMESTAMP DEFAULT NOW()
);

-- QUIZZES table
CREATE TABLE quizzes (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    instructor_id INTEGER REFERENCES users(id),
    questions JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- STUDENT_QUIZZES table
    CREATE TABLE student_quizzes (
        id SERIAL PRIMARY KEY,
        student_id INTEGER REFERENCES users(id),
        quiz_id INTEGER REFERENCES quizzes(id),
        answers JSONB,
        score INTEGER,
        completed_at TIMESTAMP DEFAULT NOW()
    );
```

---
## **Running the App**
### **Backend** 
```bash
    cd backend
    npm run dev
```
* Runs server on http://localhost:3000
* Health check: GET /

### **Frontend** 
```bash
    cd Frontend
    npm run dev
```
* Runs React app on http://localhost:5173


---

## **API Endpoints**
#### **Auth**

POST /api/auth/signup → Create user

POST /api/auth/login → Login user

GET /api/auth/me → Get logged-in user

#### **AI Explanation**

POST /api/explain → Get AI explanation

Body: { question: "(a+b)^2" }

Header: Authorization: Bearer <JWT>

#### **Quizzes**


GET /api/quizzes → List all quizzes

GET /api/quizzes/:id → Get quiz detail

POST /api/quizzes → Create quiz (instructor only)

POST /api/quizzes/:id/attempts → Submit quiz (student only)


#### **Students (Instructor-only)**


GET /api/students → List students

GET /api/students/:id/quizzes → View student quiz attempts

## **Folder Structure**
```bash
backend/
  index.js
  src/
    config/db.js
    controllers/
    models/
    routes/
    services/
    middleware/
frontend/
  src/
    components/
    pages/
    context/
    api/
```

## **Usage**

Student signs up and logs in.

Student asks AI for explanation or formula help.

Instructor creates quizzes for students.

Students take quizzes and see scores.

Instructor views all student progress.

## **Future Enhancements**

Integrate DALL·E for diagrams and visual explanations

Add quiz timer and leaderboard

Support PDF export for explanations

Add notifications for students when a new quiz is available

Mobile-friendly responsive design

