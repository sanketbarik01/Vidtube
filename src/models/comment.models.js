// content string
//   video ObjectId videos
//   createdAt Date
//   updatedAt Date
import mongoose , {Schema, Types} from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const commentSchema = new Schema(
    {
        content:{
            type: String,
            required: true
        },
        video:{
            type: Schema.Types.ObjectId,
            ref:"videos"
        },

    },{timestamps:true}
)
commentSchema.plugin(mongooseAggregatePaginate)

export const comment = mongoose.model("comment", commentSchema)