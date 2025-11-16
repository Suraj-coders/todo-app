Todo List Application
A full-stack todo list application built with React, TypeScript, Node.js, Express, and MongoDB. This application features complete user authentication, todo management, and comprehensive error handling.
Features
User Authentication

User Registration: New users can create an account with name, email, and password
User Login: Existing users can sign in with their credentials
Forgot Password: Users can request a password reset via email
Reset Password: Users can set a new password using the verification code
JWT Authentication: All protected routes use JSON Web Tokens for security

Todo Management

Create Todos: Add new tasks with title and optional description
View Todos: See all your tasks sorted by creation date
Update Todos: Edit existing todo titles and descriptions
Delete Todos: Remove tasks you no longer need
Toggle Completion: Mark todos as completed or not completed
User-specific: Each user only sees their own todos

Technical Features

TypeScript: Both frontend and backend use TypeScript for type safety
Error Handling: Comprehensive error handling on all API routes
Error Logging: All backend errors are logged to MongoDB for monitoring
Form Validation: Client-side and server-side validation using Zod schemas
State Management: Zustand for global authentication state
API Integration: React Query for efficient data fetching and caching
Responsive Design: Mobile-friendly UI built with Tailwind CSS
Protected Routes: Authentication-based routing with React Router

Tech Stack
Backend

Node.js: JavaScript runtime for the server
Express: Web framework for building the REST API
TypeScript: Type-safe JavaScript
MongoDB: NoSQL database for data storage
Mongoose: MongoDB object modeling tool
JWT: JSON Web Tokens for authentication
bcryptjs: Password hashing for security
Nodemailer: Email sending for password reset

Frontend

React: UI library for building components
TypeScript: Type-safe JavaScript
React Router: Client-side routing
Zustand: Lightweight state management
React Query: Server state management and caching
React Hook Form: Form handling and validation
Zod: Schema validation library
Tailwind CSS: Utility-first CSS framework
Lucide React: Icon library
Axios: HTTP client for API calls
Vite: Fast build tool and dev server

Backend start
cd backend
npm run build
npm start

Frontend start
cd frontend
npm run build