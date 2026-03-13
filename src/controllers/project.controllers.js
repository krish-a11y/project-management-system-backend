// methods regarding the the functionality of the projects

// impoting these utilities for stroring the user
import { ApiError } from "../utils/api_error-response.js";
import { ApiResponse } from "..//utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";

// importing the database schemas
import { User } from "../models/user.models.js";
import { Project } from "../models/project.models.js";
import { ProjectMemeber } from "../models/projectmember.models.js";

// for converting string to mongo db ids format
import mongoose, { Mongoose } from "mongoose";
import { AvailableUserRole, UserRolesEnum } from "../utils/constants.js";

// funciton for getting the projects of given user
const getProjects = asyncHandler(async (req, res) => {
  // we will be given an id  of a user we  have to return all the projects where the user is project member how many total pepople are working in the project and what is the role of our user

  const projects = await ProjectMemeber.aggregate([
    {
      // find the documents where the user is our user from the request
      $match: {
        user: new mongoose.Types.ObjectId(req.user._id),
      },
    },
    {
      // merge the project and the project member documents
      $lookup: {
        from: "projects",
        localField: "project",
        foreignField: "_id",
        as: "projects",
        //  this is the pipline inside the project not the project member
        pipeline: [
          {
            // merge the project with the project
            $lookup: {
              from: "projectmembers",
              localField: "_id",
              foreignField: "project",
              as: "projectmembers",
            },
          },
          {
            // here we find how many memeber are there in total  the project where oujr user from the req is also a member
            $addFields: {
              members: {
                $size: "$projectmembers",
              },
            },
          },
        ],
      },
    },
    {
      // we seperate each doc on the basis of the project(convert the array to object)
      $unwind: "$projects",
    },
    {
      // this is the info that we will send as the response
      $project: {
        project: {
          _id: "$projects._id",
          name: "$projects.name",
          description: "$projects.description",
          members: "$projects.members",
          createdAt: "$projects.createdAt",
          createdBy: "$projects.createdBy",
        },
        role: 1,
        _id: 0,
      },
    },
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, projects, "projects fetched successfully"));
});

// function for getting the project by  its id(id from the db):
const getProjectById = asyncHandler(async (req, res) => {
  //  extract the project id from the URL
  const { projectId } = req.params;

  // finding the project in  the DB
  const project = await Project.findById(projectId);
  // if the project is not found in the DB
  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  // returning the response
  return res
    .status(200)
    .json(new ApiResponse(200, project, "Project fetched successfully"));
});

// function for creating a new project
const createProject = asyncHandler(async (req, res) => {
  // frontend will send this data in the body
  const { name, description } = req.body;

  //    creating the project in the db
  const project = await Project.create({
    name,
    description,
    createdBy: new mongoose.Types.ObjectId(body.user._id), //the jwt middleware will give us the user object friom which we will extract the id which is in string format,then convert it to the respective format in which the id is stored in the db
  });

  //   creating the 1st project member that is the one who created the project and assigning admin as role to him as he has created the project
  await ProjectMemeber({
    user: new mongoose.Types.ObjectId(body.user._id),
    project: new mongoose.Types.ObjectId(project._id),
    role: UserRolesEnum.ADMIN,
  });

  //   returning the response
  return res
    .status(201)
    .json(new ApiResponse(201, project, "Project created successfully"));
});

// function for deleting the project
const deleteProject = asyncHandler(async (req, res) => {
  // extracting the user id from the URL
  const { projectId } = req.params;

  //   finding and deleting the project with  given id ,here the refrence stored is before the deletion as we have not set new:true
  const project = Project.findByIdAndDelete(projectId);

  //   if such project dont exist
  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  //   returning the response
  return res
    .status(200)
    .json(new ApiResponse(200, project, "Project deleted successfully"));
});

// function for updating the project(updating the name or the description)
const updateProject = asyncHandler(async (req, res) => {
  // extrating the info to be updated from the request body
  const { name, description } = req.body;

  //   the id of the project which has to be updated taken from the URL of the request
  const { projectId } = req.params;

  //   finding and updating the project information
  const project = Project.findByIdAndUpdate(
    projectId,
    {
      name,
      description,
    },
    { new: true }, //return the updated object not the object before the updated
  );

  //   if we dont find project with the given project id
  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  //   returning the response
  res
    .status(200)
    .json(new ApiResponse(200, project, "Project updated successfully"));
});

// function for adding members to the project:
const addMembersToProject = asyncHandler(async (req, res) => {
  const { projectId } = req.params;

  // extracting the email of the  user which you have to add
  const { email, role } = req.body;

  // find if the user with the give email exists or not
  const user = await Project.findOne({ email });

  // if the user not exists
  if (!user) {
    throw new ApiError(404, "user not found");
  }

  // finding if the  project memeber with given user id and project id exists or not

  // if it exists just update the role

  // if not create a new project member  with the data given in the update section this part is handel by the upsert:true part
  await ProjectMemeber.findByIdAndUpdate(
    {
      user: new mongoose.Types.ObjectId(user._id),
      project: new mongoose.Types.ObjectId(projectId),
    },
    {
      user: new mongoose.Types.ObjectId(user._id),
      project: new mongoose.Types.ObjectId(projectId),
      role: role,
    },
    {
      new: true,
      upsert: true,
    },
  );

  // returning the response
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Project member added successfully"));
});

// function for listing the members of the project
const getProjectMembers = asyncHandler(async (req, res) => {
  // extracting the project id from URL
  const { projectId } = req.params;

  // find if the project with the respective project id exists or not
  const project = await Project.findById(projectId);

  // if the project dont exists
  if (!project) {
    throw new ApiError(404, "project not found");
  }

  const projectMembers = await ProjectMemeber.aggregate([
    // we first find all the project members that  have project as the projectId
    {
      $match: {
        project: new mongoose.Types.ObjectId(projectId),
      },
    },
    {
      // here we combine the project member with user
      $lookup: {
        from: "users",
        localField: "user",
        foreignField: "_id",
        as: "user",
        pipeline: [
          {
            // here we decide which information of the user we want to show
            $project: {
              _id: 1,
              username: 1,
              fullname: 1,
              avatar: 1,
            },
          },
        ],
      },
    },
    {
      // here we convert the user array into the  user object
      $addFields: {
        user: {
          $arrayElemAt: ["user", 0],
        },
      },
    },
    {
      // here we decide what info of the project members updated document we want to show
      $project: {
        project: 1,
        user: 1,
        role: 1,
        createdAt: 1,
        updatedAt: 1,
        _id: 0,
      },
    },
  ]);
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        projectMembers,
        "project members fetched successfully",
      ),
    );
});

// function for updating the  member role
const updateMemberRole = asyncHandler(async (req, res) => {
  const { projectId, userId } = req.params;
  const { newRole } = req.body;

  //  checkinng in our role array if the newrole exists or not of not then throw error
  if (!AvailableUserRole.includes(newRole)) {
    throw new ApiError(400, "Invalid role");
  }

  //  fiding the project member bu user id and project id
  const projectMember = await ProjectMemeber.findOne({
    project: new mongoose.Types.ObjectId(projectId),
    user: new mongoose.Types.ObjectId(userId),
  });

  //  if the user is nor found
  if (!projectMember) {
    throw new ApiError(400, "project member not found");
  }
  //  updating the role and storing the new document
  const updatedRole = await ProjectMemeber.findByIdAndUpdate(
    projectMember._id,
    {
      role: newRole,
    },
    {
      new: true,
    },
  );

  //  if the project member is not found ( just for security)
  if (!updatedRole) {
    throw new ApiError(400, "project member not found");
  }

  //  returning the response
  return res
    .status(200)
    .json(
      new ApiResponse(200, updatedRole, "memeber role updated successfully"),
    );
});

const deleteMember = asyncHandler(async (req, res) => {
  // extrating the user id and project id from the URL
  const { userId, projectId } = req.params;

  // finding the project member with the given  userid and project id exists 
  let projectMember = await ProjectMemeber.findOne({
    user: new mongoose.Types.ObjectId(userId),
    project: new mongoose.Types.ObjectId(projectId),
  });

  // the the project member with given user id and project id dont exists
  if (!projectMember) {
    throw new ApiError(400, "Project member not found");
  }

  // deleting the project member
  projectMember = await ProjectMemeber.findByIdAndDelete(projectMember._id);

  // returning the response
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        projectMember,
        "Project member removed successfully",
      ),
    );
});

export {
  getProjects,
  getProjectById,
  createProject,
  deleteProject,
  updateProject,
  addMembersToProject,
  getProjectMembers,
  updateMemberRole,
  deleteMember,
};
