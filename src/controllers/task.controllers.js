// methods regarding the the functionality of the tasks and subtasks related to the project

// impoting these utilities for stroring the user
import { ApiError } from "../utils/api_error-response.js";
import { ApiResponse } from "..//utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";

// importing the database schemas
import { User } from "../models/user.models.js";
import { Project } from "../models/project.models.js";
import { Task } from "../models/task.models.js";
import { SubTask } from "../models/subtask.models.js";

// for converting string to mongo db ids format
import mongoose, { Mongoose } from "mongoose";
import { AvailableUserRole, UserRolesEnum } from "../utils/constants.js";

// getting all the tasks of a project
const getTasks = asyncHandler(async (req, res) => {
  const { projectId } = req.params;

  // finding if the project  with given proeject id exist
  const project = await Project.findById(projectId);

  // if the project didnt exist
  if (!project) {
    throw new ApiError(404, "prject not found");
  }

  // finding all the tasks that have the project id as from the req.params
  const tasks = await Task.find({
    project: new mongoose.Types.ObjectId(projectId),
  }).populate("assignedTo", "avatar username fullName"); //aslo adding the the data of to whome the task was assigned

  // returning the response
  return res
    .status(201)
    .json(new ApiResponse(201, tasks, "tasks feteched successfully"));
});

// creating task related to the project
const createTask = asyncHandler(async (req, res) => {
  const { title, description, assignedTo, status } = req.body;
  const { projectId } = req.params;

  const project = await Project.findById(projectId);

  if (!project) {
    throw new ApiError(404, "project not found");
  }

  const files = req.files || [];

  const attachments = files.map((file) => {
    return {
      URL: `${process.env.SERVER_URL}/images/${file.originalname}`,
      mimetype: file.mimetype,
      size: file.size,
    };
  });

  const task = await Task.create({
    title,
    description,
    assignedTo: assignedTo
      ? new mongoose.Types.ObjectId(assignedTo)
      : undefined,
    project: new mongoose.Types.ObjectId(projectId),
    status: status,
    assignedBy: new mongoose.Types.ObjectId(req.user_id),
    attachments,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, task, "Task created successfully"));
});

// getting the task by its id
const getTaskById = asyncHandler(async (req, res) => {
  // extracting the taskID from the URL
  const { taskId } = req.params;

  // findind the task and info related to it
  const task = await Task.aggregate([
    {
      // finding the tasks with matching task id
      $match: {
        _id: new mongoose.Types.ObjectId(taskId),
      },
    },
    {
      // attaching the the user to whome the task is assigned to
      $lookup: {
        from: "users",
        localField: "assignedTo",
        foreignField: "_id",
        as: "assignedTo",
        pipeline: [
          {
            // info of the user to be shown
            $project: {
              _id: 1,
              username: 1,
              fullName: 1,
              avatar: 1,
            },
          },
        ],
      },
    },
    {
      // attaching the sub tasks realted to the given task
      $lookup: {
        from: "subtasks",
        localField: "_id",
        foreignField: "task",
        as: "subtasks",
        pipeline: [
          {
            // adding the suer who created the sub task to the sub task
            $lookup: {
              from: "users",
              localField: "createdBy",
              foreignField: "_id",
              as: "createdBy",
              pipeline: [
                {
                  // info of the created by to be shown
                  project: {
                    _id: 1,
                    username: 1,
                    fullName: 1,
                    avatar: 1,
                  },
                },
              ],
            },
          },
          {
            // converting the created by from array to object
            $addFields: {
              createdBy: {
                $arrayElemAt: ["$createdBy", 0],
              },
            },
          },
        ],
      },
    },
    {
      // converting the assigned to from array to object
      $addFields: {
        assignedTo: {
          $arrayElemAt: ["$assignedTo", 0],
        },
      },
    },
  ]);

  // aggregation pipline always return array wheter it has single or multiple element

  // checking if the tasks with given task id  dont exist
  if (!task || task.length() === 0) {
    throw ApiError(404, "Task not found");
  }

  // returning the response
  return res
    .status(200)
    .json(new ApiResponse(200, task[0], "task fetched successfully"));
});

// updating the current task info
const updateTask = asyncHandler(async (req, res) => {
  // getting the task id from the URL
  const {  taskId } = req.params;

  // getting the info to be updated from the body
  const {title, description, assignedTo, status } = req.body;

  // finding the task with the given id exists or not
  const task = await Task.findById(taskId);

  // if the task dont exist
  if ( !task) {
    throw new ApiError(404, "task not found");
  }

  // updating the info if it is provided
  if(title)
  {
    task.title=title
  }

  if (description) {
    task.description = description;
  }

  if(assignedTo)
  {
    task.assignedTo=assignedTo
  }

  if (status) {
    task.status = status;
  }

  // saving the changes
  await task.save()

//  returning the response
  return res
           .status(200)
           .json(
            new ApiResponse(200,task,"task updated successfully")
           )


});

// deleting the task with given taskid
const deleteTask = asyncHandler(async (req, res) => {
  // extracting task id from URL
  const {taskId}=req.params;

  // if the task with given  id exist delete and return its old instance
 const task=await Task.findByIdAndDelete(taskId);

//  if the task didnt exist
 if (!task) {
   throw new ApiError(404, "task not found");
 }

//  returning the response
 return res
          .status(200)
          .json(
            new ApiResponse(200,task,"task deleted successfully")
          )
});

// creating sub task  for given task
const createSubTask = asyncHandler(async (req, res) => {
  // extracting task id from the URL
  const {taskId}=req.params;

  // extracting the  sub task  title from the body
  const {title}=req.body;
  
  //  checking if the task with given task  id exist
  const task=await Task.findById(taskId);

  // if the task doesnt exist
  if(!task)
  {
    throw new ApiError(404,"invalid task id");
  }

  // creating the subtask
  const subTask=await SubTask.create(
    {
      title,
      task:task._id,
      createdBy:new mongoose.Types.ObjectId(req.user._id)
    }
  )

  // returning the response
  return res
           .status(201)
           .json(
            new ApiResponse(201,subTask,"Subtask created successfully")
           )


});

// updating the subtask with given info
const updateSubTask = asyncHandler(async (req, res) => {
  
  // extracting the info to be updated from the body
  const {title,isComplete}=req.body;

  // extracing the sub task id from the URL
  const {subTaskId}=req.params;

  // finding if the sub task with given id exist
  const subTask=await SubTask.findById(subTaskId);

  // if the sub task doesnt exist
  if(!subTask)
  {
    throw new ApiError(404,"invalid subTask id");
  }

  // changing the titel if it is provided
  if(title)
  {
    subTask.title=title;
  }

  // changing  the is complete status  if provided
  if(isComplete!==undefined)
  {
    subTask.isComplete=isComplete;
  }

  // saving the  changes
  await subTask.save();

  // returning the  response
  return res
            .status(200)
            .json(
              new ApiResponse(200,subTask,"sub Task updated successfully")
            )
});

// deleting the subtask with given id
const deleteSubTask = asyncHandler(async (req, res) => {
  // extracting the sub task id from URL
    const {subTaskId}=req.params;

    // finding and deleting the subtask with given subtask id
    const subTask=await SubTask.findByIdAndDelete(subTaskId);

    // if the subtask with given id dont exist
    if(!subTask)
    {
      throw new ApiError(404,"Invalid sub task id");
    }

    // rerturning the response
    return  res
               .status(200)
               .json(
                new ApiResponse(200,subTask,"subTask deleted successfully")
               )
});

export {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  createSubTask,
  updateSubTask,
  deleteSubTask,
};
