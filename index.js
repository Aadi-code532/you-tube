import express from "express";
import dotenv from "dotenv";
import { connectDb } from "./.config/connectdb.js";
import userroutes from "./user/userrouters.js";
import videoroutes from "./user/videoroutes.js"
import fileUpload from "express-fileupload";
import bodyParser from "body-parser";
import { userAuth } from "./middleware/auth.js";
dotenv.config(); // ✅ you need to *call* it, not just reference it
import cloudinary from "./.config/cloud.js";

const app = express();
connectDb();

// ✅ Use process.env.PORT, not process.port
const PORT = process.env.PORT || 3000;
app.use(express.json());
app.use(fileUpload({
  useTempFiles: true
}));
app.use(bodyParser.urlencoded({ extended: true }));
app.use("/v1/user",userroutes)
app.use("/v1/video",userAuth,videoroutes)

app.listen(PORT, () => {
  console.log(`App is running on port ${PORT}`);
});
