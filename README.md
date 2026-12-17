<div align="center">

# ✅ TaskFlow: Personal To-Do App

**A secure multi-user task manager where every user sees only their own tasks.**

Full Stack Developer Internship Assignment for **GetFly Technologies**

![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

<br />

<img src="docs/screenshots/dashboard.png" width="900" alt="TaskFlow Dashboard" />

</div>

---

## 📖 Overview

**TaskFlow** is a full-stack personal task management web app that supports multiple users. Each user signs in to their own account and can access **only their own tasks**. Task ownership is enforced on the **backend for every operation**, so hiding tasks in the UI is not what protects them.

## ✨ Features

| | Feature | Description |
|---|---|---|
| 🔐 | **User Accounts** | Registration, login and logout with JWT authentication |
| 📝 | **Task Management** | Create, view, edit and delete personal tasks |
| ✔️ | **Complete / Reopen** | Toggle a task between completed and pending |
| 🏷️ | **Task Details** | Title, description, priority (Low / Medium / High) and due date and time |
| 📊 | **Task Overview** | Dashboard with Pending, Completed, Overdue and Upcoming tasks |
| 🔎 | **Search & Filter** | Search by title or description, filter by status and priority, and sort |
| 👤 | **Profile** | View and update profile details and change password |
| 🔒 | **Privacy** | Users can never view, edit, complete or delete another user's tasks |

## 📸 Screenshots

<table>
  <tr>
    <td align="center"><b>Login</b><br /><img src="docs/screenshots/login.png" width="440" alt="Login" /></td>
    <td align="center"><b>Register</b><br /><img src="docs/screenshots/register.png" width="440" alt="Register" /></td>
  </tr>
  <tr>
    <td align="center"><b>My Tasks</b><br /><img src="docs/screenshots/tasks.png" width="440" alt="My Tasks" /></td>
    <td align="center"><b>Add / Edit Task</b><br /><img src="docs/screenshots/task-modal.png" width="440" alt="Task Modal" /></td>
  </tr>
      <tr>
    <td align="center" colspan="2"><b>Profile</b><br /><img src="docs/screenshots/profile.png" width="440" alt="Profile" /></td>
  </tr>
</table>

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React.js (Vite), Tailwind CSS, Axios |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB with Mongoose |
| **Auth & Security** | JWT (JSON Web Tokens), bcrypt password hashing |

## 🗂️ Project Structure

```
todo-app/
├── frontend/          # React + Vite client application
│   └── src/           # Pages, components, context, API helpers
├── backend/           # Node.js + Express REST API
│   └── src/           # Models, routes, controllers, middleware, server.js
├── docs/screenshots/  # README screenshots
├── README.md
└── .gitignore
```

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher
- [MongoDB](https://www.mongodb.com/) running locally, or a MongoDB Atlas connection string
- Git

### 1. Clone the repository
```bash
git clone https://github.com/sakshiranjankar/personal-todo-app.git
cd personal-todo-app
```

### 2. Set up the backend
```bash
cd backend
npm install
```
Create a `.env` file from the example and fill in your own values:
```bash
cp .env.example .env        # Windows PowerShell: copy .env.example .env
```
Start the server:
```bash
npm run dev
```
The API runs on **http://localhost:5000**.

### 3. Set up the frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
The app runs on **http://localhost:5173**.

## 🔑 Environment Variables

**`backend/.env`**
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/personal_todo_app
JWT_SECRET=replace_with_a_long_random_secret
```

> ⚠️ Never commit real credentials. `.env` files are listed in `.gitignore`. Only `.env.example` is tracked.

## 🔒 How User Accounts and Private Tasks Work

1. **Registration:** the password is hashed with **bcrypt** before it is stored. Plain-text passwords are never saved.
2. **Login:** the server verifies credentials and returns a signed **JWT**. The frontend sends it with every request using an Axios interceptor.
3. **Authentication middleware:** every protected route verifies the token and attaches the user to `req.user`.
4. **Task ownership:** every task document stores a `user` field referencing the account that created it.
5. **Scoped queries:** every task operation filters by the logged-in user, for example:
   ```js
   Task.findOne({ _id: req.params.id, user: req.user.id });
   ```
6. **Trusted identity:** the user ID always comes from the verified token, never from the request body.
7. **No information leaks:** if a task belongs to someone else, the API returns **404**, so no one can tell whether that task exists.
8. **Scope:** there is no admin login, no task sharing and no task assignment.

This means a user can never view, edit, complete or delete another user's tasks, even by calling the API directly.

## 🗄️ Database

Data is stored in MongoDB (`personal_todo_app` database) in two collections:

- **users**: name, email, bcrypt-hashed password, timestamps
- **tasks**: title, description, priority, due date, completed status, and a `user` field referencing the owner

<img src="docs/screenshots/database.png" width="800" alt="MongoDB Compass" />

## 🔌 API Endpoints

All task and profile endpoints require the header `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Create a new account |
| `POST` | `/api/auth/login` | Log in and receive a JWT |
| `GET` | `/api/profile` | Get the current user's profile |
| `PUT` | `/api/profile` | Update profile details |
| `PUT` | `/api/profile/password` | Change password |
| `GET` | `/api/tasks` | List own tasks (supports search, status and priority filters) |
| `POST` | `/api/tasks` | Create a task |
| `PUT` | `/api/tasks/:id` | Edit an own task |
| `PATCH` | `/api/tasks/:id/toggle` | Mark complete or reopen |
| `DELETE` | `/api/tasks/:id` | Delete an own task |

## 🧪 Testing Privacy Manually

1. Register **User A** and create a few tasks.
2. Log out and register **User B**.
3. Confirm User B's task list is empty.
4. Try calling User A's task ID with User B's token and confirm the API returns **404**.

## 👤 Author

Sakshi Ranjankar
GitHub: [@sakshiranjankar](https://github.com/sakshiranjankar)

Built as part of the GetFly Technologies internship assignment, December 2026.
