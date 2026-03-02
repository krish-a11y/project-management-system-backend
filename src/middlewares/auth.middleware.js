// this is middleware for checking the accesstoken of  user

// for throwing error if the token in not there or not matches
import { ApiError } from "../utils/api_error-response.js";

// for checking in the database whether the user with the access token exist
import { User } from "../models/user.models.js";
import { asyncHandler } from "../utils/async-handler.js";

// for decoding the access token
import jwt from "jsonwebtoken";

// function that verify JWT
export const verifyJWT = asyncHandler(async (req, res, next) => {
  // collecting the access token from cookie or header where ever it exits(mobile app dont have cookie service)
  const token =
    req.cookie?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", ""); //in this oart of header  the JWT is passed in the format Bearer JWT_token so to remove the bearer

  // if the token dont exist oin both  cookie and header then throw error
  if (!token) {
    throw new ApiError(401, "Unauthorized request");
  }

  try {
    // this mrthod decodes the JWT token and convert it back to the payload from which it was created hence we are able to acess properties from which it was made like _id
    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    // checking whether the user with the id extrated from the token exists or not
    const user = await User.findById(decodedToken?._id).select(
      "-password -refreshToken -emailVerificationToken -emailVerificationExpiry",
    );

    // error as invalid token as no user exists
    if (!user) {
      throw new ApiError(401, "Invalid  access Token");
    }

    // stroring the data in the req for further use
    req.user = user;

    // passsing control to next
    next();
  } catch (error) {
    throw new ApiError(401, "Invalid  access Token");
  }
});
