import mongoose , {Schema, Types} from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";
// owner objectId users
//   views number
//   thumbnail string
//   description string
//   title string
//   duration number
//   videofile string
//   isPublished boolean
//   createdAt Date
//   updatedAt Date 
 const videoSchema = new Schema(
    {
        videofile:{
            type: String, // cloudinary url
            required: true,
        },
        thumbnail:{
            type: String, // cloudinary url
            required: true,
        },
        title:{
            type: String, // cloudinary url
            required: true,
        },
        description: {
            type: String,
            required: true
        },
        views: {
            type: number,
            required: true
        },
        duration: {
            type: number,
            default: 0
        },
        isPublished:{
            type: Boolean,
            default:true
        },
        owner:{
            type:Schema.Types.ObjectId,
            ref: "Users"
        }

    },{timestamps:true}
 )
 videoSchema.plugin(mongooseAggregatePaginate)
  export const Video = mongoose.model("Video", videoSchema)
 