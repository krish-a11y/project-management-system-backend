// this is  the middleware for storing diffrent types of files(use for notes in the tasks and sub tasks)

// for storing  file of diffrent types
import multer from "multer";

// this function is to tell  where and and by what name the file must be stored

// here we store the files in the disk storage ,we store the path of the files in the database
const storage = multer.diskStorage({
    // this function tells the multer where to store  the files
  destination: function (req, file, cb) {
    cb(null, `./public/images`);
  },
//   this function tells  by  what name should the files should be stored in the disk
  filename: function (req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);//the file object isd given by  multer from the the route
  },
});


// exporting  upload object which has functionality of where and by what name the file should be stored and what should be the max size of the file
export const upload=multer(
    {
        storage,
        limits:{
            fileSize:1*1000*1000
        }
    }
)
