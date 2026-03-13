import { body } from "express-validator";
import { AvailableUserRole, UserRolesEnum } from "../utils/constants.js";

// validatng  the registration data
const userRegistrationValidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty() //checks if the fild is emty if yes then send the bellow message
      .withMessage("email is required")
      .isEmail() //checks whether the email is valid,if not prints the bellow message
      .withMessage("email is invalid"),

    body("username")
      .trim()
      .notEmpty()
      .withMessage("username is required")
      .isLowercase()
      .withMessage("username  must be in lowercase")
      .isLength({ min: 3 })
      .withMessage("username must be of atleast 3 characters long"),

    body("password").trim().notEmpty().withMessage("password is required"),

    body("fullname").optional().trim(),
  ];
};

// validating the login data
const userLoginValidator = () => {
  return [
    body("email").optional().isEmail().withMessage("email is not valid"),

    body("password").notEmpty().withMessage("password is required"),
  ];
};

// change current password  validator
const userChangeCurrentPasswordValiator = () => {
  // as for setting new password the user will send both new and old password
  return [
    body("oldPassword").notEmpty().withMessage("old password is required"),
    body("newPassword").notEmpty().withMessage("new password is required"),
  ];
};

// forgot password(for request) valiodator
const userForgotPasswordValidator = () => {
  // as this is a request for asking verification email hence the user olny send email
  return [
    body("email")
      .notEmpty()
      .withMessage("email is required")
      .isEmail()
      .withMessage("invalid email"),
  ];
};

// reset forgot password (here usre gives the new password) validator
const userResetForgotPasswordValidator = () => {
  return [
    body("newPassword").notEmpty().withMessage("new password cant be empty"),
  ];
};

// validator for creating the project
const createProjectValidator = () => {
  return [
    body("name").notEmpty().withMessage("Name is required"),
    body("description").optional(),
  ];
};
const addMembersToProjectValidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Invalid email"),

    body("role")
      .notEmpty()
      .withMessage("Role is required")
      .isIn(UserRolesEnum)
      .withMessage("invalid role"),
  ];
};

const createTaskValidator=()=>
{  return [
     body("title")
     .trim()
     .notEmpty()
     .withMessage("Title is required"),

     body("description")
     .trim()
     .notEmpty()
     .withMessage("description is required"),

     body("assignedTo")
     .trim()
     .notEmpty()
     .withMessage("assigned to is required")
]
}
const createSubTaskValidator=()=>
{
  return [
    body("title")
       .trim()
       .notEmpty()
       .withMessage("title is required")
  ]
}

const updateSubTaskValidator=()=>
{
   return [
    body("title")
      .optional(),
    
    body("isComplete")
       .optional()
      .isBoolean()
      .withMessage("complete status must be either true or false")
   ]
}
export {
  userRegistrationValidator,
  userLoginValidator,
  userChangeCurrentPasswordValiator,
  userForgotPasswordValidator,
  userResetForgotPasswordValidator,
  createProjectValidator,
  addMembersToProjectValidator,
  createTaskValidator,
  createSubTaskValidator,
  updateSubTaskValidator,
};
