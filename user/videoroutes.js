import express, { Router } from "express"
import User from "../models/usermodel.js"
import Video from "../models/videomodel.js"
import { userAuth } from "../middleware/auth.js";
import cloudinary from "../.config/cloud.js";

const router=express.Router()
 
router.post("/upload",async(req,res)=>{
    try{
        console.log(req.body)
        console.log("Files received:", req.files);

        const uploadvideo = await cloudinary.uploader.upload(req.files.video.tempFilePath, {
  resource_type: "auto" // important for videos/images
});

        const newvideo=new Video({
            title:req.body.title,
            description:req.body.description,
            url:req.body.url,
            user:req.user._id,
            tags:req.body.tags,
            videoid:uploadvideo.public_id,
            videourl:uploadvideo.secure_url
        })
        const video= await newvideo.save()
        res.status(201).json({
 video
})
    }
    catch(error){
 res.status(500).json({
  success: false,
  message: error.message
})
    }
})

router.post("/like/:id",async(req,res)=>{
    try{
     const videoId = req.params.id;
    const userId = req.user._id;

    // Find video
    const video = await Video.findById(videoId);
    if (!video) return res.status(404).json({ message: "Video not found" });

    // If already liked, remove like (toggle feature)
    if (video.likedby.includes(userId)) {
      video.likedby.pull(userId);
      video.likes -= 1;
      await video.save();

      await User.findByIdAndUpdate(userId, { $pull: { likedVideos: videoId } });

      return res.status(200).json({ message: "Like removed" });
    }

    // Otherwise, add like
    video.likes += 1;
    video.likedby.push(userId);

    // If user had disliked earlier, undo that
    if (video.dislikedby.includes(userId)) {
      video.dislikes -= 1;
      video.dislikedby.pull(userId);
    }

    await video.save();

    // Add to user’s liked list
    await User.findByIdAndUpdate(userId, {
      $addToSet: { likedVideos: videoId }, // prevents duplicates
    });

    res.status(200).json({ message: "Video liked successfully", likes: video.likes });

    }
    catch(error){
 res.status(500).json({
  success: false,
  message: error.message
})
    }
})


router.get("/:id", async (req, res) => {
  try {
    console.log("User from middleware:", req.user);

    const videoId = req.params.id;
    const userId = req.user._id;

    // Find the video and populate details
    const video = await Video.findById(videoId)
      .populate("likedby", "name email")
      .populate("dislikedby", "name email")
      

    if (!video) {
      return res.status(404).json({ message: "Video not found" });
    }

    console.log("Fetched video:", video);

    // Check if the logged-in user is the uploader
    const videoUserId = video.user||video.user?._id; // handle populated or raw ObjectId

if (!videoUserId) {
  return res.status(500).json({ message: "Video user not found" });
}
console.log("videoUserId:", videoUserId, "type:", typeof videoUserId);
console.log("req.user._id:", req.user._id, "type:", typeof req.user._id);
console.log("videoUserId.toString():", videoUserId.toString());
console.log("req.user._id.toString():", req.user._id.toString());
if (videoUserId.toString()!== userId.toString()) {
  return res.status(403).json({ message: "Access denied — not the uploader" });
}


    // Send full video details
    res.status(200).json({
      message: "Video details fetched successfully",
      data: {
        title: video.title,
        description: video.description,
        url: video.url,
        likes: video.likes,
        dislikes: video.dislikes,
        likedby: video.likedby,
        dislikedby: video.dislikedby,
        createdAt: video.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});



router.post("/dislike/:id", userAuth, async (req, res) => {
  try {
    const videoId = req.params.id;
    const userId = req.user._id;

    // Find video
    const video = await Video.findById(videoId);
    if (!video) return res.status(404).json({ message: "Video not found" });

    // If already disliked, remove dislike (toggle off)
    if (video.dislikedby.includes(userId)) {
      video.dislikedby.pull(userId);
      video.dislikes -= 1;
      await video.save();

      await User.findByIdAndUpdate(userId, { $pull: { dislikedVideos: videoId } });

      return res.status(200).json({ message: "Dislike removed", dislikes: video.dislikes });
    }

    // Otherwise, add dislike
    video.dislikes += 1;
    video.dislikedby.push(userId);

    // If user had liked before, undo that
    if (video.likedby.includes(userId)) {
      video.likes -= 1;
      video.likedby.pull(userId);
      await User.findByIdAndUpdate(userId, { $pull: { likedVideos: videoId } });
    }

    await video.save();

    // Add to user’s disliked list
    await User.findByIdAndUpdate(userId, {
      $addToSet: { dislikedVideos: videoId },
    });

    res.status(200).json({
      message: "Video disliked successfully",
      likes: video.likes,
      dislikes: video.dislikes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


router.post("/by-tags", async (req, res) => {
  try {
    const userTags = req.body.tags; // expecting an array


    const videos = await Video.find({
      tags: { $in: userTags },
    });

    res.status(200).json({
      success: true,
      count: videos.length,
      videos,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});
 
router.post("/subscribe/:id", async (req, res) => {
  try {
    const userId = req.user._id; // authenticated user
    const channelId = req.params.id; // the channel being subscribed to

    // Find user and channel
    const user = await User.findById(userId);
    const channel = await User.findById(channelId); // assuming channels are also users

    if (!user || !channel) {
      return res.status(404).json({ success: false, message: "User or channel not found" });
    }

    // Check if already subscribed
    if (user.subscribed.includes(channelId)) {
      channel.nosubs -= 1;
      user.subscribed.pull(channelId);
    } else {
      channel.nosubs += 1;
      user.subscribed.push(channelId);
    }

    await user.save();
    await channel.save();

    res.status(200).json({
      success: true,
      message: user.subscribed.includes(channelId)
        ? "Unsubscribed successfully"
        : "Subscribed successfully",
      channelSubscribers: channel.nosubs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router