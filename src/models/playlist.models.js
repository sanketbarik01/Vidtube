import mongoose , {Schema, Types} from "mongoose";
// id string pk
//   name string
//   description string
//   createdAt Date
//   updatedAt Date
//   videos objectId[] videos
//   owner objectId users
 const playlistSchema = new Schema({
    name:{
        type:String,
        required: true
    },
    description:{
        type:String,
        required: true
    },
    videos:{
        type:Schema.Types.ObjectId,
        ref: "Videos"
    },
    owner:{
        type:Schema.Types.ObjectId,
        ref: "Users"
    }
 },{ timestamps:true })
export const playlist = mongoose.model("Playlist", playlistSchema)