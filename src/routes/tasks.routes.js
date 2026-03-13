import { Router } from "express";
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  createSubTask,
  updateSubTask,
  deleteSubTask,
} from "../controllers/task.controllers.js";

// middleware to validate each request
import {
  createTaskValidator,
  createSubTaskValidator,
  updateSubTaskValidator,
} from "../validators/index.js";
import { validate } from "../middlewares/validator.middleware.js";

// middleware for verifying the access token and extracting information from it and the the authorization of the request
import {
  verifyJWT,
  validateProjectPermission,
} from "../middlewares/auth.middleware.js";
import { AvailableUserRole, UserRolesEnum } from "../utils/constants.js";

const router = Router();

// this will add the verfiyJwt middleware to every router
router.use(verifyJWT);

// router for getting  all the tasks of the project with given project id and also creating the task for that project
router
  .route("/:projectId")
  .get(validateProjectPermission(AvailableUserRole), getTasks)
  .post(
    validateProjectPermission([UserRolesEnum.ADMIN]),
    createTaskValidator(),
    validate,
    createTask,
  );

// router for getting task by its id and update and delete task
router
  .route("/:projectId/t/:taskId")
  .get(validateProjectPermission(AvailableUserRole), getTaskById)
  .put(validateProjectPermission([UserRolesEnum.ADMIN]), updateTask)
  .delete(validateProjectPermission([UserRolesEnum.ADMIN]), deleteTask);


// router for creating new sub task 
router
  .route("/:projectId/t/:taskId/subtasks")
  .post(
    validateProjectPermission([UserRolesEnum.ADMIN]),
    createSubTaskValidator(),
    validate,
    createSubTask,
  );

// router for updating and deleting the subtask
router
  .route("/:projectId/st/:subTaskId")
  .put(
    validateProjectPermission(AvailableUserRole),
    updateSubTaskValidator(),
    validate,
    updateSubTask,
  )
  .delete(validateProjectPermission([UserRolesEnum.ADMIN]), deleteSubTask);

export default router;
