// we need a standard template to send so that the frontend dev could extract the data
class ApiResponse
{
    constructor(statusCode,data,message="Success")
    {
          this.statusCode=statusCode;
          this.data=data;
          this.message=message;
        //   status code greater than 400 are the error code so if the code is less that 400 so the api request is success
          this.success=statusCode<400;
    }
}
export {ApiResponse};