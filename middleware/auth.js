import jwt from "jsonwebtoken";
import User from "../models/usermodel.js";

export const userAuth = async (req, res, next) => {
  try {
    console.log(req.body)
    console.log("Authorization header:", req.headers.authorization);

    const token = req.headers.authorization?.split(" ")[1]; // Extract token
    if (!token) return res.status(401).json({ message: "No token, authorization denied" });

    const decoded = jwt.verify(token, process.env.jwt_token); // Verify token
      
    console.log("Decoded token:", decoded)
    req.user = await User.findById(decoded.id) // Attach user to request
console.log("User from DB:", await User.findById(decoded.id));

    if (!req.user) return res.status(401).json({ message: "User not found" });

    next(); // Proceed to route
  } catch (error) {
    res.status(401).json({ message: "Token is not valid" });
  }
};
