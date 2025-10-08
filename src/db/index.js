import mongoose from "mongoose";
import {DB_NAME} from "../constants.js";

const connectDB = async () => {
    try{
        // console.log("Connecting to:", `${process.env.MONGODB_URI}/${DB_NAME}?retryWrites=true&w=majority`);

        const connectioninstance = await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}?retryWrites=true&w=majority`)
        console.log(`\n MongoDB Connected ! DB host : ${connectioninstance.connection.host}`);
        
    }
    catch(error){
        console.log("MongoDB Connection error",error)
        process.exit(1)
    }
}
export default connectDB;