import { Router } from "express";
import {
  registerUser,
  login,
  logoutUser,
  verifyEmail,
  refreshAccessToken,
  forgotPasswordRequest,
  resetForgotPassoword,
  getCurrentUser,
  changeCurrentPassword,
  resendEmailVerification,
} from "../controllers/auth.controllers.js";

// middleware to validate each request
import {
  userRegistrationValidator,
  userLoginValidator,
  userForgotPasswordValidator,
  userResetForgotPasswordValidator,
  userChangeCurrentPasswordValiator
} from "../validators/index.js";
import { validate } from "../middlewares/validator.middleware.js";

// middleware for verifying the access token and extracting information from it
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// unsecured routes
// user registration route
// post method as we are doing the changes in the server i.e storing in the database
// first finding the errors in the request with userRegistrationValidator() then passing it to the validate middleware which will decide what to do with the request

router
  .route("/register")
  .post(userRegistrationValidator(), validate, registerUser);

// user login route:
router.route("/login").post(userLoginValidator(), validate, login);

// email verification route (extended route as are going to extract the verification token from the URL)
router.route("/verify-email/:verificationToken").get(verifyEmail);

// refresh accesstoken route
router.route("/refresh-token").post(refreshAccessToken);

// forgot password route validator->middleware->actual function
router
  .route("/forgot-password")
  .post(userForgotPasswordValidator(), validate, forgotPasswordRequest);

// reset forgot password route
router
  .route("/reset-password/:resetToken")
  .post(userResetForgotPasswordValidator(), validate, resetForgotPassoword);

// secure routes as require token verification
// user logout route:
router.route("/logout").post(verifyJWT, logoutUser);

// fetching current user
router.route("/current-user").post(verifyJWT, getCurrentUser);

// changing the password when we are logged in (first we check the token and then validate given data ->middleware ->main function)
router.route("/change-password").post(verifyJWT, userChangeCurrentPasswordValiator(),validate,changeCurrentPassword);

// resending the email verification route
router.route("/resend-email-verification").post(verifyJWT, resendEmailVerification);

export default router;
