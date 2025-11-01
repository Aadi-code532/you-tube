import express from "express"
import cloudinary from "../.config/cloud.js";
import bcrypt from"bcrypt"
import fileUpload from "express-fileupload";
import bodyParser from "body-parser";
import jwt from "jsonwebtoken";
import User from "../models/usermodel.js"

const router=express.Router();

router.post("/signup",async(req,res)=>{
   try{
    console.log("BODY:", req.body);
console.log("FILES:", req.files);

 const hashpswd=await bcrypt.hash(req.body.password,10)
 const uploadvideo = await cloudinary.uploader.upload(
      req.files.video.tempFilePath,
      { resource_type: "auto" }
    );
    const newuser=new User({
    name:req.body.name,
    email:req.body.email,
    password:hashpswd,
    phone:req.body.phone,
    logourl:uploadimage.secure_url,
    logoid:uploadimage.public_id
   })
   let user=await newuser.save();
    console.log("success")
   res.status(201).json({
    user
   })
   }
   catch(error)
   {
       res.status(500).json({
  success: false,
  message: error.message
})
   }
})

router.post("/login", async (req, res) => {
  try {
    const existinguser = await User.findOne({ email: req.body.email });
    if (!existinguser) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const check = await bcrypt.compare(req.body.password, existinguser.password);
    if (!check) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign({
    id:existinguser._id,
      phone: existinguser.phone,
      name: existinguser.name,
      email: existinguser.email,
      logoid: existinguser.logoid
    }, process.env.jwt_token, { expiresIn: "10d" });

    res.status(200).json({
      email: existinguser.email,
      name: existinguser.name,
      token
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

export default router


