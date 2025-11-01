import mongoose from "mongoose";

const videoschema=new mongoose.Schema({
    title:{
      type:String,
      required:true
    },
    url:{
    type:String,
    required:true
    },
    description:{
        type:String,
        required:true
    },
    user:{
       type: mongoose.Schema.Types.ObjectId,
       ref:"User"
    },
     videourl: {
    type: String,
    required: true
  },
  videoid: {
    type: String,
    required: true
  },
    likes:{
        type:Number,
        default:0
    },
    dislikes:{
        type:Number,
        default:0
    },
    views:{
        type:Number,
        default:0
    },
    likedby:[{
     type: mongoose.Schema.Types.ObjectId,
       ref:"User"
    }],
    dislikedby:[{
     type: mongoose.Schema.Types.ObjectId,
    ref:"User"
    }],
    viewedby:[{
     type: mongoose.Schema.Types.ObjectId,
    ref:"User"
    }],tags:[{
        type:String
    }]
},{ timestamps: true })

const videomodel=mongoose.model("Video",videoschema)
export default videomodel