# Project Management Backend API

This project is a backend API for a Project Management system built using Node.js, Express.js, and MongoDB.
The API allows users to manage projects, tasks, and subtasks while providing authentication, input validation, and structured error handling.

The application follows a modular architecture with separate controllers, models, routes, and middleware to maintain clean and scalable backend code.

---

## Features

* User authentication
* Create and manage projects
* Create, update, and delete tasks
* Manage subtasks inside tasks
* Mark subtasks as completed
* RESTful API design
* Input validation using Express Validator
* Centralized error handling
* Health check endpoint

---

## Tech Stack

Backend

* Node.js
* Express.js
* MongoDB
* Mongoose

Other Tools

* Express Validator
* Postman (API testing)

---

## Project Structure

```
src
│
├── controllers
│   ├── auth.controllers.js
│   ├── project.controllers.js
│   ├── task.controllers.js
│   └── healthcheck.controllers.js
│
├── models
│   ├── project.models.js
│   ├── task.models.js
│   └── subtask.models.js
│
├── routes
├── middlewares
├── validators
└── utils
```

---

## Installation

Clone the repository

```
git clone https://github.com/your-username/project-management-backend.git
```

Navigate to the project folder

```
cd project-management-backend
```

Install dependencies

```
npm install
```

---

## Environment Variables

Create a `.env` file in the root directory and add the following variables:

```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

---

## Running the Server

Start the development server

```
npm run dev
```

or

```
node server.js
```

---

## API Endpoints

### Authentication

* POST /auth/register → Register a new user
* POST /auth/login → Login user

### Projects

* POST /projects → Create a project
* GET /projects → Get all projects
* DELETE /projects/:id → Delete project

### Tasks

* POST /tasks → Create task
* GET /tasks/:projectId → Get tasks for a project
* DELETE /tasks/:taskId → Delete task

### Subtasks

* POST /subtasks → Create subtask
* PATCH /subtasks/:subTaskId → Update subtask
* DELETE /subtasks/:subTaskId → Delete subtask

### Health Check

* GET /healthcheck → Check server status

---

## Author

Krishna Ghogare

GitHub : https://github.com/krish-a11y