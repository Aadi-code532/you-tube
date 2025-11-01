import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  password: {
    type: String,
    required: true
  },
  logourl: {
    type: String,
    required: true
  },
  logoid: {
    type: String,
    required: true
  },
  nosubs: {
    type: Number,
    default: 0
  },
  subscribed: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"  // ✅ must be a string
    }
  ]
}, { timestamps: true });

const userModel = mongoose.model("User", userSchema); // ✅ correct method

export default userModel; // ✅ correct export
