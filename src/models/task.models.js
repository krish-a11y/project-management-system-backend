import mongoose, { Schema } from "mongoose";

// for tracking the status of the tasks
import { AvailableTaskStatuses, TaskStatusEnum } from "../utils/constants.js";

const taskSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      
    },
    description: {
      type: String,
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    // refers to the object in the User collection to whome the task is assigned
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // refers to the object in the User collection by whome the task is assigned
    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // it stores the progress of the task
    status: {
      type: String,
      enum: AvailableTaskStatuses,//options in the form of array
      default: TaskStatusEnum.TODO,//by default it is incomplete(to do)
    },

    // this is the field that stores multiple other fields which are the attachment to the task
    attachments: {
        // this is to show the type of each object respective to that field
      type: [
        {
          url: String,//link of that attachment
          mimetypes: String,//pdf,doc file etc
          size: Number,//size in bites
        },
      ],
      default: [],//by default there is no attachment
    },
  },
//   stores when the the object is created and updated
  { timestamps: true },
);

export const Task=mongoose.model("Task",taskSchema);