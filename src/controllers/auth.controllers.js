// impoting these utilities for stroring the user
import { ApiError } from "../utils/api_error-response.js";
import { ApiResponse } from "..//utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";

// importing the database schema
import { User } from "../models/user.models.js";

// importing for sending the email:
import {
  emailVerificationMailgenContent,
  forgotPasswordMailgenContent,
  sendEmail,
} from "../utils/mail.js";

// for decoding the refresh token
import jwt from "jsonwebtoken";
import { body } from "express-validator";

import crypto from "crypto";
// generation of access token and refresh token:
const generateAccessAndRefreshToken = async (userId) => {
  try {
    // finding the user by the id
    const user = await User.findById(userId);
    // generating the access token and the refresh token with methods imported from the user model
    const accessToken = user.generateAccessToken();

    const refreshToken = user.generateRefreshToken();

    // storing the refresh token
    user.refreshToken = refreshToken;
    // saving the changes
    await user.save({ validateBeforeSave: false });
    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiError(500, "something went wrong", []);
  }
};
// register user function
const registerUser = asyncHandler(async (req, res) => {
  // data that will come through the web request
  const { email, username, password, role } = req.body;

  //    checking the user already exists or not
  const isRegistered = await User.findOne({
    // checking if there is the user with same username or with same email
    $or: [{ username }, { email }],
  });

  //    if the user already exist
  if (isRegistered) {
    throw new ApiError(
      409,
      "User with the username or password already exist",
      [],
    );
  }

  //    if the user dont exist then creation of the new user
  const user = await User.create({
    email,
    username,
    password,
    isEmailVerified: false,
  });
  // creating the temprorary token
  const { unHashedToken, hashedToken, expiryTime } =
    user.generateTemporaryToken();

  //storing  and saving the temp token as emailverification token
  user.emailVerificationToken = hashedToken;
  user.emailVerificationExpiry = expiryTime;
  await user.save({ validateBeforeSave: false });

  //   sending the email for the verification
  await sendEmail({
    // ?. will only access the property when the fild is not null
    email: user?.email,
    subject: "Please verify your email",

    // the url is created on the basis of the unhashed token
    mailgenContent: emailVerificationMailgenContent(
      user.username,
      `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHashedToken}`,
    ),
  });

  //  sending the response back to the user

  // selecting which info to be send:
  const createdUser = await User.findById(user._id).select(
    // this is the info that is not to be send
    "-password -refreshToken -emailVerificationToken -emailVerificationExpiry",
  );

  // if the user dont exist throw error
  if (!createdUser) {
    throw new ApiError(500, "something went wrong while registering the user");
  }

  // sending the response
  res
    .status(201)
    .json(
      new ApiResponse(
        201,
        createdUser,
        "user registered successfully and verification  email has been send on your email",
      ),
    );
});

// login function :
const login = asyncHandler(async (req, res) => {
  // extract the data from the request
  const { username, email, password } = req.body;
  //  if the user has not enter his email or username
  if (!username || !email) {
    throw new ApiError(400, "Username and email both are required");
  }
  // check is the user has been registered or not
  const user = await User.findOne({
    $or: [{ username }, { email }],
  });

  // if he has   not registered  then he cant login hence throw error:
  if (!user) {
    throw new ApiError(400, "user does not exist");
  }

  // checking if the entered password matches the passsword in the db
  const isPasswordVaild = await user.isPasswordCorrect(password);

  // if they dont match
  if (!isPasswordVaild) {
    throw new ApiError(400, "invalid credentials");
  }

  // generate the access and the refresh token
  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    user._id,
  );

  //  sending the response back to the user

  // selecting which info to be send:
  const loggedInUser = await User.findById(user._id).select(
    // this is the info that is not to be send
    "-password -refreshToken -emailVerificationToken -emailVerificationExpiry",
  );

  //  security options storing the cookie
  const options = {
    // it tells that only the server and the user can access the cokkie you cant access it by javascript
    httpOnly: true,
    secure: true,
  };

  //  sending the access and refres token in  the format of cookies which will be stored in the users browser
  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        {
          // also sending the userdata and tokens for the frontened
          user: loggedInUser,
          accessToken,
          refreshToken,
        },
        "user logged in successfully",
      ),
    );
});

// logout function:
const logoutUser = asyncHandler(async (req, res) => {
  // finding the user with help of the user obj stored in the req ans also updating the refresh token to null
  await User.findByIdAndUpdate(
    // updating the refresh token
    req.user._id,
    {
      $set: {
        refreshToken: "",
      },
    },
    // this tells mogo db that to return updated object not the old one(without the changes)
    {
      new: true,
    },
  );

  // parameter for the clearCookie telling it the security options of the cookie
  const options = {
    httpOnly: true,
    secure: true,
  };

  // sending the response:
  return res
    .status(200)
    .clearCookie("accessToken", options) //clearing the access token
    .clearCookie("refreshToken", options) //clearing the refresh token
    .json(new ApiResponse(200, {}, "User logged out"));
});
// no routes written
// getting the current user info
const getCurrentUser = asyncHandler(async (req, res) => {
  // the auth middleware will automatically give us the information
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, "Current User fetched successfully"));
});

// verifying the email:
const verifyEmail = asyncHandler(async (req, res) => {
  // this extracts  the data  from the URL
  const { verificationToken } = req.params;

  // if the token is absent
  if (!verificationToken) {
    throw new ApiError(400, "Email verification token is mising");
  }

  // as we have passed the unhashed token in the email verification as (emailVerificationToken) and stored the hashed token in the db so if we hash the unhased token it must be equal to that of token stored in the db
  const hashedToken = crypto
    .createHash("sha256") //this algo is used to hash the string
    .update(verificationToken) // the changes are applied to this string
    .digest("hex"); //token is converted to hexadecimal

  // here we find the the user on the basis of the recently hashed token which is stored as (emailVerificationToken) and also check if it has been expired or not
  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpiry: { $gt: Date.now() }, //checking if the token has been expired or not (if the date stored is greater or not)
  });

  // if the user with above description dont exist
  if (!user) {
    throw new ApiError(400, "Token is expired or invalid");
  }

  // erasing the unnecessary data
  user.emailVerificationExpiry = undefined;
  user.emailVerificationToken = undefined;

  // as we have verifed the email hence marking the field
  user.isEmailVerified = true;
  await user.save({ validateBeforeSave: false });

  // returning the response
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        isEmailVerified: true,
      },
      "Email is verified",
    ),
  );
});

// resending the email verification
const resendEmailVerification = asyncHandler(async (req, res) => {
  // as the user will be already logged in hence we will extract the user info from the requset wth verifyJWT middleware
  const user = await User.findById(req.user?._id);

  // if the user dont exist
  if (!user) {
    throw new ApiError(404, "User dose not exist");
  }

  //  if email is already verified
  if (user.isEmailVerified) {
    throw new ApiError(409, "Email is already verified");
  }

  // creating the temprorary token
  const { unHashedToken, hashedToken, expiryTime } =
    user.generateTemporaryToken();

  //storing  and saving the temp token as emailverification token
  user.emailVerificationToken = hashedToken;
  user.emailVerificationExpiry = expiryTime;
  await user.save({ validateBeforeSave: false });

  //   sending the email for the verification
  await sendEmail({
    // ?. will only access the property when the fild is not null
    email: user?.email,
    subject: "Please verify your email",

    // the url is created on the basis of the unhashed token
    mailgenContent: emailVerificationMailgenContent(
      user.username,
      `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHashedToken}`,
    ),
  });

  // returning the response
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "mail has been sent to your email id"));
});

//generating new  access token when it has been expired(we also generate new refresh token)
const refreshAccessToken = asyncHandler(async (req, res) => {
  // extracting the refresh token from the req or cookie from the user
  const incomingRefreshToken =
    req.cookies.refreshToken || req.body.refreshToken;

  // if the refresh token is absent
  if (!incomingRefreshToken) {
    throw new ApiError(401, "Unauthorized access");
  }

  try {
    // decoding the refresh token  to get the payload (user data) from which it was made
    const decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET,
    );

    // finding the details extracted or not by searching the user with id extracted from the incoming refresh token
    const user = await User.findById(decodedToken?._id);

    // if such user does not exist
    if (!user) {
      throw new ApiError(401, "Invaid refresh token");
    }

    // if the token has been expired that is the db has new token or of the user has logged out  and the request os for the token before logout
    if (incomingRefreshToken !== user?.refreshToken) {
      throw new ApiError(401, "refresh token is expired");
    }

    // parameters for cookie generation
    const options = {
      httpOnly: true,
      secure: true,
    };

    // generating new access and refresh token
    const { accessToken, refreshToken: newRefreshToken } =
      await generateAccessAndRefreshToken(user._id);

    // updating and saving refresh token in the Db
    user.refreshToken = newRefreshToken;
    await user.save();

    // returning the response
    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", newRefreshToken, options)
      .json(
        new ApiResponse(
          200,
          { accessToken, refreshToken: newRefreshToken },
          "Access token refreshed",
        ),
      );
  } catch (error) {
    // if any await function fails or give error
    throw new ApiError(401, "Invalid refresh token");
  }
});

// forgot password function (here mail is send to the valid uses fo reset password)
const forgotPasswordRequest = asyncHandler(async (req, res) => {
  // extracting the mail for which the request is there
  const { email } = req.body;

  // checking if user with such email exists
  const user = await User.findOne({ email });

  // if the user dont exist
  if (!user) {
    throw new ApiError(404, "User does not exists");
  }

  // generating temp tokens for passwornd rest
  const { unHashedToken, hashedToken, expiryTime } =
    user.generateTemporaryToken();

  // storing the hashed token as forgotPasswordToken
  user.forgotPasswordToken = hashedToken;
  user.forgotPasswordExpiry = expiryTime;
  await user.save({ validateBeforeSave: false });

  // sending  the email
  await sendEmail({
    // ?. will only access the property when the fild is not null
    email: user?.email,
    subject: "Password reset request",

    // the url is created on the basis of the unhashed token
    mailgenContent: forgotPasswordMailgenContent(
      user.username,
      `${process.env.FORGOT_PASSWORD_REDIRECT_URL}/${unHashedToken}`,
    ),
  });

  // returning the response
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        {},
        "Password reset mail has been sent on your mail id",
      ),
    );
});

// reset the forgot password function (not able to log in)
const resetForgotPassoword = asyncHandler(async (req, res) => {
  // extracting the reset token {unhashed tokern } from the URL
  const { resetToken } = req.params;

  // extracting the new password from the request body
  const { newPassword } = req.body;

  // hashing the unhased token
  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  //  checking  whether user with  forgotPasswordToken has value equal to the hashed token whose expiry is greter than current time
  const user = await User.findOne({
    forgotPasswordToken: hashedToken,
    forgotPasswordExpiry: { $gt: Date.now() },
  });

  // if the user dont exist
  if (!user) {
    throw new ApiError(489, "Token is expired or invalid");
  }

  // as forgotPasswordToken is used hence marking then ubdefined and saving in the db
  user.forgotPasswordToken = undefined;
  user.forgotPasswordExpiry = undefined;

  // saving the new password
  user.password = newPassword;
  await user.save({ validateBeforeSave: false });

  // returning the rsponse
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password reset successfully"));
});

// changing  the current password (still logged in)
const changeCurrentPassword = asyncHandler(async (req, res) => {
  // extracting the passwords from the body of the request
  const { newPassword, oldPassword } = req.body;

  // finding  the user in db of the id extracted by the middleware
  const user = await User.findById(req?.user._id);

  // checking if the old password matches the password stored in the db
  const isPasswordVaild = await user.isPasswordCorrect(oldPassword);

  // if the password dont matches
  if (!isPasswordVaild) {
    throw new ApiError(400, "Invaid old password");
  }

  // storing the new password
  user.password = newPassword;
  await user.save({ validateBeforeSave: false });

  // sending the new password
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password changed successfully"));
});
export {
  registerUser,
  login,
  logoutUser,
  getCurrentUser,
  verifyEmail,
  resendEmailVerification,
  refreshAccessToken,
  forgotPasswordRequest,
  resetForgotPassoword,
  changeCurrentPassword,
};
