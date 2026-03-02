// template error structure to be sent here we uses the Error class of the node
class ApiError extends Error
{
    constructor(statusCode,message="something went wrong",errors=[],stack="")
    {
        super(message)
        this.statusCode=statusCode;
        this.data=null;
        this.message=message;
        this.success=false;
        this.errors=errors;
        if(stack)
        {
            this.stack=stack;
        }
        else    
        {
            Error.captureStackTrace(this,this.constructor);
        }
    }   
}
export {ApiError};