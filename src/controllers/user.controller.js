import { asyncHandler } from "../utils/asynchandler.js";
import {ApiError} from "../utils/ApiError.js"
import { User } from "../models/user.models.js"

import { uploadOnCloudinary ,deletefromCloudinary } from "../utils/cloudinary.js";
import { Apiresponse } from "../utils/Apiresponse.js";
import { log } from "console";
import { use } from "react";
import jwt from "jsonwebtoken"
import { json } from "stream/consumers";

const generateAccessAndRefreshToken = async (userId)=>{
    try {
        const user = User.findById(userId);
        //if(!user)
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()
        user.refreshToken = refreshToken
        await user.save({validateBeforeSave: false})
        return {accessToken,refreshToken}
    } catch (error) {
        throw new ApiError(500,"Sometimes")
    }
}


const registerUser = asyncHandler(async (req,res)=>{
 //TODO

 const {fullname , email,username,password} = req.body

 //validation
//  if(fullname ?. trim() === ""){
//     throw new ApiError(400,"fullname is required")
//  }
if(
    [fullname,username,email,password].some((field)=> field?.trim() === "")
){
    throw new ApiError(400,"fullname is required")
 }

const existedUser = await  User.findOne({
    $or: [ {username},{email}]
 })
 if(existedUser){
    throw new ApiError(409,"User with email or username already exists")
 }
 console.warn(req.files);
 
 const avatarLocalPath = req.files?.avatar?.[0]?.path
 const coverLocalPath = req.files?.coverImage?.[0]?.path
 if(!avatarLocalPath){
    throw new ApiError(400,"Avatar file is missing")
 }
// const avatar =  await uploadOnCloudinary(avatarLocalPath)
// let coverImage = ""
// if(coverLocalPath){
//     const coverImage =  await uploadOnCloudinary(coverLocalPath)

// }
let avatar;
try {
    avatar = await uploadOnCloudinary(avatarLocalPath)
    console.log("Uploaded avatar",avatar);
    
} catch (error) {
    console.log("Error uploading avatar",error);
    throw new ApiError(400,"Failed to upload avatar")
    
}

let coverImage;
try {
    avatar = await uploadOnCloudinary(coverLocalPath)
    console.log("Uploaded coverImage",coverImage);
    
} catch (error) {
    console.log("Error uploading coverImage",error);
    throw new ApiError(400,"Failed to upload coverImage")
    
}

const user = await User.create({
    fullname,
    avatar:avatar.url,
    coverImage: coverImage?.url || "",
    email,
    password,
    username: username.toLowerCase()
})
    try {
        const createdUser = await User.findById(user._id).select("-password -refreshToken")
        if(!createdUser){
            throw new ApiError(500,"Something went wrong while registering the  user")
        }
        return res.status(201)
        .json(new Apiresponse(200,createdUser,"User registered succesfully"))
    } catch (error) {
        console.log("User creation failed")
        if(avatar){
            await deletefromCloudinary(avatar.public_id)
        }
        if(coverImage){
            await deletefromCloudinary(coverImage.public_id)
        }
        throw new ApiError(500,"Something went wrong while registering the  user and images were deleted")
        
    }


})


const loginUser = asyncHandler( async (req,res)=>{
    //get data from body
    const{email,username,password} = req.body
    //validation
    if(!email){
        throw new ApiError(400,"Email is required")
    }
    const user = await  User.findOne({
    $or: [ {username},{email}]
    })
    if(!user){
        throw new ApiError(400, "User not found")
    }
    //validate password
    const isPassswordValid = await user.isPasswordCorrect(password) 
    if(!isPassswordValid){
        throw new ApiError(401, " Invalid credentials")
    }
    const {accessToken,refreshToken} = await generateAccessAndRefreshToken(user._id)

    const logggedInUser = await User.findById(user._id)
    .select("-password -refreshToken");

    if(!logggedInUser){
        throw new ApiError(402 , "User not loggedin")
    }

    const options = {
        httpOnly : true,
        secure: process.env.NODE_ENV=== "producion", 
    }
    return res.status(200)
    .cookie("accessToken",accessToken,options)
    .cookie("refreshToken",refreshToken,options)
    .json(new Apiresponse(200, logggedInUser,"User logged in successfully"))

})


const logoutUser = asyncHandler(async(req,res) => {
    await User.findByIdAndUpdate(
        // req.user._id,
        //TODO : need to comeback here after middleware
        req.user._id,
        {
            $set:{
                refreshToken: undefined,
            }
        },
        {new:true}
    )
    const options = {
        httpOnly:true,
        secure: process.env.NODE_ENV === "production",
    }
    return res
            .status(200)
            .clearCookie("accessToken",options)
            .clearCookie("refreshToken",options)
            .json(new Apiresponse(200,{},"User logged out successfully"))

})

const refreshAccessToken = asyncHandler( async (req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken
    if(!incomingRefreshToken){
        throw new ApiError(401," Refresh token is required")
    }
    try {
        const decodedToken = jwt.verify(
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        )
        const user = await User.findById(decodedToken?._id)
        if(!user){
            throw new ApiError(401,"Invalid refresh Token")
        }
        if(user?.refreshToken !== incomingRefreshToken){
            throw new ApiError(401,"Invalid refresh Token")
        }

        const options = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
        }
        const {accessToken, refreshToken: newrefreshToken} = await generateAccessAndRefreshToken(user._id)

        return res.status(200)
        .cookie("accessToken",accessToken,options)
        .cookie("refreshToken",newrefreshToken,options)
        .json(new Apiresponse(200, {accessToken, refreshToken : newrefreshToken},"Access token refreshed successfully"))

    } catch (error) {
        throw new ApiError(500 , " Something went wrong while accessing token")
    }
})

const changeCurrentPassword = asyncHandler(async(req,res)=>{
    const {oldPassword,newPassword} = req.body
    const  user = await User.findById(req.user?._id)
    const isPassswordValid =await user.isPasswordCorrect(oldPassword)

    if(!isPassswordValid){
        throw new ApiError(402 , " Password is incorrect")
    }
    user.password = newPassword
    await user.save({validateBeforeSave: false})

    return res.status(200).json(new Apiresponse(200,{},"Password changed successfully"))
})

const getCurrentUser = asyncHandler(async(req,res)=>{
    return res.status(200).json(new Apiresponse(200,req.user,"Current user details"))
})
const updateaAccountDetails = asyncHandler(async(req,res)=>{
    const {fullname,email} = req.body
    if(!fullname || !email){
        throw new ApiError(400, " Fullname and email are required")
    }
    const user = await User.findByIdAndUpdate(req.user?._id,
    {
        $set:{
            fullname,
            email: email
        }
    },
    {new: true}
).select("-password -refreshToken")
return res.status(200).json(new Apiresponse(200,user,"Account detail updated successfully"))
})

const updateUserAvatar = asyncHandler(async(req,res)=>{
    const avatarLocalPath = req.file?.path
    if(!avatarLocalPath){
        throw new ApiError(400, " File is required")
    }
    const avatar = await uploadOnCloudinary(avatarLocalPath)
    if(!avatar.url){
        throw new ApiError(400, " Something went wrong")

    }
    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                avatar:avatar.url
            }
        },
        {new:true}
    ).select("-password -refreshToken")
    return res.status(200).json(new Apiresponse(200,user,"Avatar updated successfully"))
})

const updateUserCoverImage = asyncHandler(async(req,res)=>{
    const coverImageLocalPath = req.file?.path
    if(!coverImageLocalPath){
        throw new ApiError(400, " File is required")
    }
    const CoverImage = await uploadOnCloudinary(coverImageLocalPath)
    if(!CoverImage.url){
        throw new ApiError(400, " Something went wrong")

    }
    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                CoverImage:CoverImage.url
            }
        },
        {new:true}
    ).select("-password -refreshToken")
    return res.status(200).json(new Apiresponse(200,user,"Cover Image updated successfully"))

})

const getUserChannelProfile = asyncHandler(async(req,res)=>{
    const {username} = req.params
    if(!username?.trim()){
        throw new ApiError(400," Usernasme is required")
    }

    const channel = await User.aggregate(
        [
            {
                $match:{
                    username: username?.toLowerCase()
                }
            },
            {
                $lookup:{
                    from: "subscriptions",
                    localField: "_id",
                    foreignField: "channel",
                    as:"subscribers"
                }
            },
            {
                $lookup:{
                    from: "subscriptions",
                    localField: "_id",
                    foreignField: "subscriber",
                    as:"subscribedTo"
                }
            },
            {
                $addFields: {
                    subscribersCount:{
                        $size: "$subscribers"
                    },
                    channelSubscribedToCount:{
                        $size: "$SubscribedTo"
                    },
                    isSubscribed:{
                        $cond:{
                            if:{$in: [req.user?._id,"$subscribers.subscirber"]},
                            the: true,
                            else: false
                        }
                    }
                    
                }
            },
            {
                //project only the necessary data
                $project:{
                    fullname:1,
                    email:1,
                    avatar:1,
                    username:1,
                    subscribersCount:1,
                    channelSubscribedToCount:1,
                    isSubscribed:1,
                    coverImage:1
                }
            }
        ]
    )
    if(!channel?.length){
        throw new ApiError(400,"Channel not found")
    }

    return res.status(200).json( new Apiresponse(200,
        channel[0],
        "channel profile fetched successfully"
    ))
})
const getWatchHistory = asyncHandler(async(req,res)=>{
    const user = await User.aggregate([
        {
            $match:{
                _id: new mongoose.Types.Objectid(req.user?._id)

            }
        },
        {
            $lookup:{
                from:"videos",
                localField: "watchHistory",
                foreignField:"_id",
                as: "WatchHistory",
                pipeline: [
                    {
                        $lookup:{
                            from:"users",
                            localField:"ownew",
                            foreignField:"_id",
                            as:"owner",
                            pipeline:[
                                {
                                    $project:{
                                        fullname:1,
                                        username:1,
                                        avatar:1
                                    }
                                }
                            ]
                        }
                    },
                    {
                        $addFields:{
                            owner: {
                                $first:"$owner"
                            }
                        }
                    }
                ]
            }
        }
    ])
    return res.status(200,json( new Apiresponse(200,user[0]?.watchHistory,"watch history fetched successfully")))
})

export { registerUser ,loginUser, refreshAccessToken ,logoutUser,changeCurrentPassword,getCurrentUser,updateaAccountDetails,updateUserAvatar,updateUserCoverImage,getUserChannelProfile,getWatchHistory}