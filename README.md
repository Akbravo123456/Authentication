# User and Admin Authentication System

This is a full-stack web application featuring a scalable backend and a reactive frontend. It provides a robust authentication system with distinct roles: User, Admin, and Super Admin. The system includes features like registration, login with local credentials, Google OAuth, an admin approval workflow, and API security enhancements like rate limiting.

## Features

- **Role-Based Access Control**: Separate authentication and dashboards for Users, Admins, and a Super Admin.
- **Admin Approval Workflow**: New admin registrations are in a 'pending' state until approved or rejected by a Super Admin.
- **Local & Google Authentication**: Users and Admins can sign up and log in using their email/password or their Google account.
- **Secure APIs**: Implemented JWT for session management and API rate limiting using Redis to prevent brute-force attacks.
- **Performant Queries**: Utilizes Redis for caching API responses, reducing database load and improving response times.

## Tech Stack

- **Frontend**: React, React Router
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (with Mongoose)
- **Caching/Rate Limiting**: Redis
- **Authentication**: JSON Web Tokens (JWT), bcrypt, Google OAuth

## Project Structure

```
/
├── frontend/         # React frontend application
└── scalable_backend/ # Node.js/Express backend application
```

---

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- MongoDB instance (local or cloud-based like MongoDB Atlas)
- Redis instance (local or cloud-based)

### Backend Setup

1.  Navigate to the backend directory:
    ```bash
    cd scalable_backend
    ```

2.  Install the dependencies:
    ```bash
    npm install
    ```

3.  Create a `.env` file in the `scalable_backend` directory and add the necessary environment variables. You can use the provided `.env` file in the context as a template.

4.  Start the backend server:
    ```bash
    npm start
    ```
    The server will run on the port specified in your `.env` file (default is `3000`).

### Frontend Setup

1.  Navigate to the frontend directory:
    ```bash
    cd frontend
    ```

2.  Install the dependencies:
    ```bash
    npm install
    ```

3.  Start the frontend development server:
    ```bash
    npm run dev
    ```
    The frontend will be available at `http://localhost:5173`.

---

## Environment Variables

The backend requires the following environment variables to be set in a `.env` file:

- `MONGO_URI`: Your MongoDB connection string.
- `JWT_SECRET`: A secret key for signing JSON Web Tokens.
- `PORT`: The port for the backend server.
- `GOOGLE_CLIENT_ID`: Your Google OAuth Client ID for authentication.
- `SUPER_ADMIN_EMAIL`: The email for the default super admin account.
- `SUPER_ADMIN_PASSWORD`: The password for the default super admin account.
- `TWILIO_*`: Credentials for Twilio services (if used for features like 2FA).

---

## Super Admin Credentials

A default super admin account is configured via environment variables to manage the application.

- **Email**: `superadmin@example.com`
- **Password**: `sample@123`

You can use these credentials to log in and approve/reject new admin registrations.

---

## How to Use

1.  **Register an Admin**: Navigate to the frontend, choose "Admin", and register a new account.
2.  **Approve the Admin**:
    - Log out and go to the login page.
    - Log in using the **Super Admin Credentials** listed above.
    - You will be redirected to the Super Admin dashboard where you can see pending admin requests.
    - Approve the newly registered admin.
3.  **Log in as Admin**: Log out from the Super Admin account and log in with the credentials of the admin you just approved. You should now have access to the Admin Dashboard.
4.  **User Flow**: Users can register and log in to access the User Dashboard.