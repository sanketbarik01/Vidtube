// video ObjectId videos
//   comment ObjectId[] comment
//   createdAt Date
//   updatedAt Date
//   tweet objectId tweet
//   likedBy objectId users
import mongoose , {Schema, Types} from "mongoose";
import { Video } from "./video.models";

const likeSchema = new Schema({
    video:{
        type: Schema.Types.ObjectId,
        ref: "Video"
    },
    comment:{
        type: Schema.Types.ObjectId,
        ref: "comment"
    },
    tweet:{
        type: Schema.Types.ObjectId,
        ref: "tweet"
    },
    likedBy:{
        type: Schema.Types.ObjectId,
        ref: "User"
    }
 },{timestamps:true})
export const Like = mongoose.model("Like", likeSchema)
 