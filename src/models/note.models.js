// schema for the note given for a project
import mongoose, { Schema } from "mongoose";

const projectNoteSchema=new Schema({

    // project to which it belongs
    project:
    {
        type:Schema.Types.ObjectId,
        ref:"Project",
        reqiured:true,
    },
    createdBy :
    {
         type:Schema.Types.ObjectId,
         ref:"User",
         required:true,
    },

    content :
    {
        type:String,
        required:true,
    }
},{timestamps:true})

export const ProjectNote=mongoose.model("ProjectNote",projectNoteSchema);