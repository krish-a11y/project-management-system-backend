# Project Management System

A full-stack Project Management / Task Manager application built using the MERN stack (MongoDB, Express.js, React.js, Node.js).
The application allows users to create projects, manage tasks, and track subtasks efficiently.

---

## Features

* Create and manage projects
* Add, update, and delete tasks
* Manage subtasks inside tasks
* Mark subtasks as completed
* RESTful API architecture
* Input validation using Express Validator
* Centralized error handling
* Modular backend structure

---

## Tech Stack

### Frontend

* React.js
* Axios
* CSS / Tailwind CSS

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose

### Tools

* Express Validator
* Postman
* Git & GitHub

---

## Project Structure

```
project-management-system
│
├── backend
│   ├── controllers
│   ├── models
│   ├── routes
│   ├── middlewares
│   ├── validators
│   └── server.js
│
├── frontend
│   ├── src
│   └── components
│
├── package.json
└── README.md
```

---

## Installation

### Clone the repository

```
git clone https://github.com/your-username/project-management-system.git
```

### Navigate to the project directory

```
cd project-management-system
```

### Install dependencies

Backend

```
cd backend
npm install
```

Frontend

```
cd frontend
npm install
```

---

## Running the Project

Start the backend server

```
npm run dev
```

Start the frontend

```
npm start
```

---

## API Endpoints

### Projects

* POST /projects → Create a project
* GET /projects → Get all projects
* DELETE /projects/:id → Delete project

### Tasks

* POST /tasks → Create task
* GET /tasks/:projectId → Get tasks of a project
* DELETE /tasks/:taskId → Delete task

### SubTasks

* POST /subtasks → Create subtask
* PATCH /subtasks/:subTaskId → Update subtask
* DELETE /subtasks/:subTaskId → Delete subtask

---

## Future Improvements

* User authentication (JWT)
* Team collaboration
* Task deadlines
* Kanban board (drag and drop tasks)
* Notifications

---

## Author

Krishna Ghogare

GitHub: https://github.com/krish-a11y
