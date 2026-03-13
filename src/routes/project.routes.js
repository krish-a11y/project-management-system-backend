import { Router } from "express";
import {
  getProjects,
  getProjectById,
  createProject,
  deleteProject,
  updateProject,
  addMembersToProject,
  getProjectMembers,
  updateMemberRole,
  deleteMember,
} from "../controllers/project.controllers.js";

// middleware to validate each request
import {
  createProjectValidator,
  addMembersToProjectValidator,
} from "../validators/index.js";
import { validate } from "../middlewares/validator.middleware.js";

// middleware for verifying the access token and extracting information from it and the the authorization of the request
import { verifyJWT,validateProjectPermission } from "../middlewares/auth.middleware.js";
import { AvailableUserRole ,UserRolesEnum} from "../utils/constants.js";

const router = Router();

// this will add the verfiyJwt middleware to every router
router.use(verifyJWT);

// getting the user project and creating the project
router
   .route("/")
   .get(getProjects)
   .post(createProjectValidator(),validate,createProject)

// getting the project by ID and updating the project (securly admin only),deleting the project admin only
router
    .route("/:projectId")
    .get(validateProjectPermission(AvailableUserRole),getProjectById)
    .put(validateProjectPermission([UserRolesEnum.ADMIN]),createProjectValidator(),validate,updateProject)
    .delete(validateProjectPermission([UserRolesEnum.ADMIN]),deleteProject)

// getting the project members and also adding the memebers to project (securly admin only)
router
     .route("/:projectId/members")
     .get(getProjectMembers)
     .post(validateProjectPermission([UserRolesEnum.ADMIN]),addMembersToProjectValidator(),validate,addMembersToProject)

// updating the member role and deleting the member both securly(admin only)
router
     .route("/:projectId/members/:userId")
     .put(validateProjectPermission([UserRolesEnum.ADMIN]),updateMemberRole)
     .delete(validateProjectPermission([UserRolesEnum.ADMIN]),deleteMember)

export default router;