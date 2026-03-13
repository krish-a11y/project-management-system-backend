import express from "express";
// importing for the CORS handeling
import cors from "cors";

// for sending the tokens  as cookies:
import cookieParser from "cookie-parser";

const app = express();

// middleware for request handeling:

// basic configrations
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));

app.use(cookieParser());
// cors configuration
app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:5173",
    credentials: true,
    methods: ["POST", "GET", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type"],
  }),
);

// import the healthcheck routes
import healthCheckRouter from "./routes/healthcheck.routes.js";
// checking the health
app.use("/api/v1/healthcheck", healthCheckRouter);

// importing the user registration router
import registrationRouter from "./routes/auth.routes.js";


// listining for using registration
app.use("/api/v1/auth", registrationRouter);

// importing the project router
import projectRouter from "./routes/project.routes.js";
app.use("/api/v1/projects", projectRouter);

// importing the task router
import taskRouter from "./routes/tasks.routes.js";
// listining for work related for task
app.use("/api/v1/tasks",taskRouter);

app.get("/", (req, res) => {
  res.send("this is the homepage");
});
export default app;
