// in this we write schema associated to each sub task
import mongoose, { Schema } from "mongoose";

const subTaskSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    // every sub task is associated to a task
    task: {
      type: Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },

    // here we only keep track of whether the sub task is completed or not 
    isComplete: {
      type: Boolean,
      default: false,
    },
    createdBy: {
        type:Schema.Types.ObjectId,
        ref:"User",
        required:true,
    },
  },
  { timestamps: true },
);

export const SubTask=mongoose.model("SubTask",subTaskSchema);
