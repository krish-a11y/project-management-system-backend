// in this we are going to write the db design for how project will look
import mongoose, { Schema } from "mongoose";

const projectSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
    },
    // this refers to the object that is in the User collection(for the person who created the task)
    createdBy: {
      type: Schema.Types.ObjectId,//mongodb provides id to each object  inside a collection it refers to that
      ref: "User", //it tells mongodb to refer to which collection
      required: true,
    },
  },
//   it gives time at which ther an object of this schema is created and updated
  { timestamps: true },
);

export const Project = mongoose.model("Project", projectSchema);
