// this is the code for checking the health of the sever ,here we use the class ApiResponse
import { asyncHandler } from "../utils/async-handler.js";
import { ApiResponse } from "../utils/api-response.js";

// method:1

// const healthCheck = async (req, res, next) => {
//   try {
//     let users = await getDatabase();
//     res.status(200).json(new ApiResponse(200, { message: "server is runnig" }));
//   } catch (error) {
//     next(err);
//   }
// };


// method:2
const healthCheck = asyncHandler(async (req, res, next) => {
  res.status(200).json(new ApiResponse(200, { message: "server is running" }));
});

export default healthCheck;
