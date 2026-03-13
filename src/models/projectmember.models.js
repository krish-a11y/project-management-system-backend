// in this we are going to write the db desing of project member associated  with the project and there role
import mongoose, { Schema } from "mongoose";

// constants for traking the progress of each task
import {UserRolesEnum,AvailableUserRole} from "../utils/constants.js";

const projectMemeberSchema=new Schema({
    
    // here user will come from the collection User 
    user:
    {   
        type:Schema.Types.ObjectId,
        ref:"User",
        required:true,
    },
    // project will come from the project collection 
    project:
    {
        // the type of this field is same as that of  project collection ids type
        type:Schema.Types.ObjectId,
        ref:"Project",
        required:true,
    },
    role :
    {
        type:String,
        // giving the options from imported options
        enum:AvailableUserRole,
        // default we keep the role as member
        default:UserRolesEnum.MEMBER
    }

},{timestamps:true})

export const ProjectMemeber=mongoose.model("ProjectMember",projectMemeberSchema);
