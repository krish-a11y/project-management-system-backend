// this is the middleware whivch checks whether the data is given to is valid or not
// help in validating the data
import { validationResult } from "express-validator";

// if the data is not vaid writing the the error response
import { ApiError } from "../utils/api_error-response.js";

// function that validate the data
export const validate = (req, res, next) => {
    // if the given request had errors then it will return error
  const errors = validationResult(req);

//   if no error has been returend we can jump to next task as the data is valid
  if (errors.isEmpty()) {
    return next();
  }
//  if  there are erros storing them in array
  const extractedError = [];

//   first converting errors in to array and then looping through it and pushing  each {[err.path]:err,msg} object
  errors.array().map((err) =>
    extractedError.push({
      [err.path]: err.msg,
    }),
  );
//   throwing the api error as the data is not valid
  throw new ApiError(422,"Recieved data is not valid",extractedError);
};
