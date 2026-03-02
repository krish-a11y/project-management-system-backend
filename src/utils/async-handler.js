// thsi is a async rapper  to handel the errors in the code  more security
const asyncHandler=(requestHandler)=>{
      return (req,res,next)=>
      {
        Promise.resolve(requestHandler(req,res,next)).catch((err)=>next(err));
      }
}

export {asyncHandler};