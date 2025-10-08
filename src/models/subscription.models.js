// subscriber objectId users
//   channel objectId users
//   createdAt Date
//   updatedAt Date
import mongoose , {Schema, Types} from "mongoose";

const subscriptionSchema = new Schema(
    {
        channel:{
            type: Schema.Types.ObjectId,
            ref:"users"
        },
        subscriber:{
            type: Schema.Types.ObjectId,
            ref:"users"
        },

    },{timestamps:true}
)
export const subscription = mongoose.model("subscription", subscriptionSchema)