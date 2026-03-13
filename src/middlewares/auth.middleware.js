// this is middleware for checking the accesstoken of  user

// for throwing error if the token in not there or not matches
import { ApiError } from "../utils/api_error-response.js";

// for checking in the database whether the user with the access token exist
import { User } from "../models/user.models.js";
import { ProjectMemeber } from "../models/projectmember.models.js";
import { asyncHandler } from "../utils/async-handler.js";

// for decoding the access token
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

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

// function which check the authorization of the user to do the changes in the project
export const validateProjectPermission = (roles = []) => {//the array will be consisting of the roles that can do the changes to the project
  asyncHandler(async (req, res, next) => {

    // extracting the project id from the URL
    const { projectId } = req.params;

    // if the URL dont have the project id
    if (!projectId) {
      throw new ApiError(400, "Project ID missing");
    }

    // checking if the project member with the given projct id and user exist or not
    const project=await ProjectMemeber.findOne({
      user: new mongoose.Types.ObjectId(req.user._id),//user if extracted with the help of verifyjwt
      project: new mongoose.Types.ObjectId(projectId),
    });
    
    // if the member dont exist
    if(!project)
    {
      throw new ApiError(400,"Project not found");
    }

    // finding the role of that project member
    const givenRole=project?.role;

    // appending the role to the request
    req.user.role=givenRole;

    // if the role of the project member is not in the roles that is the project member dont have the permission to do the changes
    if(!roles.includes(givenRole))
    {
      throw new ApiError(403,"You dont have permission to perform this action")
    }
    // passing the control to next function or middleware
     next();

  });
};


