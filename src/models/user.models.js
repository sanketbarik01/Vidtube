//   id string pk
//   username string
//   email string
//   fullName string
//   avatar string
//   coverImage string
//   watchHistory ObjectId[] videos
//   password string
//   refreshToken string
//   createdAt Date
//   updatedAt Date
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";


import mongoose , {Schema} from "mongoose";
 const userSchema = new Schema(
    {
        // username: String,
        username: {
            type: String,
            required:true,
            unique: true,
            losercase:true,
            trim:true,
            idex:true
        },
        email:{
            type: String,
            required:true,
            unique: true,
            losercase:true,
            trim:true
        },
        fullname: {
            type: String,
            required:true,
            trim:true,
            index: true
        },
        avatar: {
            type: String, //cloudinary url
            required:true,

        },
        coverImage: {
            type: String, //cloudinary url
        },
        watchHistory: [
            {
               type: Schema.Types.ObjectId,
               ref: "Video" 
            }
        ],
        password: {
            type: String,
            required: [true, "password is required"]
        },
        refreshToken: {
            type: String
        }

        
    },
    { timestamps:true }
 )

userSchema.pre("save", async function(next){
    //fixed in a registration video
    if(!this.isModified("password")){
        return next()
    }
    this.password = bcrypt.hash(this.password ,10)

    next()
})  // never use arrow function
userSchema.methods.isPasswordCorrect = async function(password){
    return await bcrypt.compare(password,this.password)
}

userSchema.methods.generateAccessToken = function (){
    //short lived access token
    return jwt.sign({ 
        _id:this._id ,
        email:this.email,
        username: this.username
    }, 
    'shhhhh',
    process.env.ACCESS_TOKEN_SECRET,
    { expriresIn:process.env.ACCESS_TOKEN_EXPIRY });
}

userSchema.methods.generateRefreshToken = function (){
    //short lived access token
    return jwt.sign({ 
        _id:this._id
    }, 
    'shhhhh',
    process.env.REFRESH_TOKEN_SECRET,
    { expriresIn:process.env.REFRESH_TOKEN_EXPIRY });
}
export const User = mongoose.model("User", userSchema)