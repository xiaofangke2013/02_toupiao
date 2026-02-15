# Voting System

A full-stack voting application built with MERN stack (MongoDB, Express, React, Node.js).

## Features

- **User Authentication**: Register and login with email/password (JWT).
- **Create Polls**: Create polls with multiple options, description, and settings (single/multiple choice, anonymous, expiration).
- **Vote**: Participate in polls.
- **Results**: Real-time visualization of poll results using charts.
- **Search**: Filter polls by title.

## Tech Stack

- **Frontend**: React, Vite, TypeScript, Tailwind CSS, Recharts, Axios, React Router.
- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT, Bcrypt.

## Setup & Run

### Prerequisites

- Node.js installed
- MongoDB installed and running locally on default port (27017)

### Backend

1. Navigate to `server` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env` file (already created):
   ```
   MONGO_URI=mongodb://localhost:27017/voting-app
   JWT_SECRET=your_jwt_secret
   PORT=5000
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
   (You need to add `"dev": "nodemon index.js"` to package.json scripts if not present, or run `npx nodemon index.js`)

### Frontend

1. Navigate to `client` directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open browser at `http://localhost:5173`

## API Documentation

- `POST /api/auth/register`: Register a new user.
- `POST /api/auth/login`: Login user.
- `GET /api/auth/profile`: Get user profile (Protected).
- `GET /api/polls`: Get all polls.
- `POST /api/polls`: Create a new poll (Protected).
- `GET /api/polls/:id`: Get poll details.
- `POST /api/polls/:id/vote`: Vote on a poll (Protected).
- `DELETE /api/polls/:id`: Delete a poll (Creator only).

## Database Schema

- **User**: username, email, password.
- **Poll**: title, description, options[{text, votes}], creator(ref User), isMultiple, isAnonymous, expiresAt.
- **Vote**: user(ref User), poll(ref Poll), optionIndex, selectedOptions.
