import dotenv from "dotenv";
import app from './app.js';
import connectDB from "./db/index.js";
dotenv.config({
  path: "./.env",
});
const port = process.env.PORT||3000;

//we will only start our server(i.e listining to the port) when the connection with th database is established 
connectDB()
    .then(()=>{
      app.listen(port, () => {
        console.log(`Example app listening on port http://localhost:${port}`);
      });
    })
    .catch((err)=>
    {
       console.error("mongodb connection error", err);
       process.exit(1);
    })
    
    

