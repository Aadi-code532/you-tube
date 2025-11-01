import { v2 as cloudinary } from "cloudinary";
import { config } from "dotenv";
import dotenv from "dotenv"
dotenv.config(); 
cloudinary.config({
    api_key: process.env.CLOUD_API,
    api_secret: process.env.CLOUD_API_SECRET,
    cloud_name: process.env.CLOUD_NAME  // usually cloudinary uses cloud_name
});

export default cloudinary;
