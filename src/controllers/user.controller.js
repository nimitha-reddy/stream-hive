import asyncHandler from '../utils/asyncHandler.js';
import {APIError} from '../utils/apiError.js'
import {User} from '../models/user.model.js'
import {uploadonCloudinary} from '../utils/cloudinary.js'
import ApiResponse from '../utils/apiResponse.js'
import mongoose from 'mongoose';

const generateAccessAndRefreshToken = async(userId)=>
  {
    try{
        const user= await User.findById(userId)
        
        const accessToken=user.generateAccessToken()
        const refreshToken=user.generateRefreshToken()
        user.refreshToken=refreshToken
        await user.save({validateBeforeSave:false})

        return {accessToken,refreshToken}

    }catch(error){
        throw new APIError(500,"Something went wrong while generating  refresh and access token");

    }
}

const registerUser= asyncHandler(async(req,res)=>{
    //get user details from frontend
    //validation-not empty
    //check if user already exists:username,email
    //check for image,avatar
    //upload them to cloudinary-create entry in db
    //create user object-create enry in db
    // remove password and refresh token field from response
    //check for user creation
    //return res


   const{fullname,email,username,password}= req.body
   //console.log("email:",email);
   if([fullname,email,username,password].some((field)=>
       field?.trim()===""
   )){
    throw new APIError(400,"All fields are required")
   }

  const existedUser= await User.findOne({
    $or:[{username},{email}]
   })

   //console.log(existedUser);
   if(existedUser){
    throw new APIError(409,"User already exists")
   }

   const avatarLocalPath=req.files?.avatar[0]?.path;
   const coverImageLocalPath= req.files?.coverImage[0]?.path;

   if(!avatarLocalPath){
    throw new APIError(400,"Avatar is required")
   }
     const avatar= await uploadonCloudinary(avatarLocalPath)
    var coverImage=null;
   if(coverImageLocalPath){
     coverImage= await uploadonCloudinary(coverImageLocalPath)
   }

    if(!avatar){
        throw new APIError(400,"Avatar file is required")
    }

   const user=await User.create({
        fullname,
        avatar:avatar.url,
        coverImage:coverImage?.url||"",
        email,
        password,
        username:username.toLowerCase()
    })


   const createdUser=await User.findById(user._id).select(
    "-password -refreshToken"
   )

   if(!createdUser){
    throw new APIError(500,"User not created")
   }

   return res.status(201).json(
    new ApiResponse(201,createdUser,"User registered successfully")
   )
}) 

const loginUser= asyncHandler(async(req,res)=>{
  //get user details from frontend
  //validation of user inputs
  //check if user exists
  //check if password is correct
  //generate access token and refresh token
  //send cookie with refresh token

  const{email,username,password}=req.body
  
  if(!(username||email)){
    throw new APIError(400,"Username or email is required")
  }

const user=await User.findOne({
$or:[{username},{email}]
})

if(!user){
  throw new APIError(404,"User not found")
}

const isPasswordValid=await user.isPasswordCorrect(password)

if(!isPasswordValid){
  throw new APIError(404,"Invalid user credentials")
}

const {accessToken,refreshToken}=await generateAccessAndRefreshToken(user._id)

const loggedInUser=await User.findById(user._id).select("-password -refreshToken")

const options={
  httpOnly:true,
  secure:true
}

return res
.status(200)
.cookie("accessToken",accessToken,options)
.cookie("refreshToken",refreshToken,options)
.json(
  new ApiResponse(
    200,
    {
      user:loggedInUser,
      accessToken,
      refreshToken
    },
    "User logged in Successfully"
  )
)




})
const logoutUser=asyncHandler(async(req,res)=>{
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $set:{
        refreshToken:undefined
      }

    },{
      new:true
    }
)

const options={
  httpOnly:true,
  secure:true
}
return res.status(200)
.status(200)
.clearCookie("accessToken",options)
.clearCookie("refreshToken",options)
.json(
  new ApiResponse(200,{},"User logged out successfully")
)
})

const refreshAccessToken=asyncHandler(async(req,res)=>{
  const incomingRefreshToken=req.cookies.refreshToken||req.body.refreshToken

  if(!incomingRefreshToken){
    throw new APIError(400,"unauthorized request")
  }

  try {
    const decodedToken=jwt.verify(incomingRefreshToken,process.env.REFRESH_TOKEN_SECRET)
  
    const user=await User.findById(decodedToken?._id)
    if(!user){
      throw new APIError(401,"Invalid refresh token")
    }
     if(user?.refreshToken!==incomingRefreshToken){
      throw new APIError(401,"refresh token is expired or used")
     }
  
     const options={
      httpOnly:true,
      secure:true
     }
  
     const {accessToken,newRefreshToken}=await generateAccessAndRefreshToken(user._id)
  
     return res.status(200)
     .cookie("accessToken",accessToken,options)
     .cookie("refreshToken",newRefreshToken,options)
     .json(
      new ApiResponse(200,
        200,
          {accessToken,refreshToken:newRefreshToken},
        "Access token refreshed successfully"
      )
     )
  } catch (error) {
    throw new APIError(401,error?.message||"Invalid refresh token")
  }

})
const changeCurrentPassword=asyncHandler(async(req,res)=>{
  const{currentPassword,newPassword}=req.body
  if(currentPassword==newPassword){
    throw new APIError(400,"New password must be different from current password")
  }
  const user=await User.findById(req.user?._id)
  const isCorrect=await user.isPasswordCorrect(currentPassword)
  if(!isCorrect){
    throw new APIError(400,"Current password is incorrect")
  }
  user.password=newPassword
  await user.save({validateBeforeSave:false})
  return res.status(200)
  .json(new ApiResponse(200,{},"Password changed successfully"))

})

const getCurrentUser=asyncHandler(async(req,res)=>{
  return res.status(200)
  .json(200,req.user,"User details fetched successfully")
})

const updateAccountDetails=asyncHandler(async(req,res)=>{
  const {fullname,email,username}=req.body
  const user=await User.findByIdAndUpdate(
    req.user._id,
    {
      $set:{
        fullname,
        email,
        username
      }
    },
    {
      new:true
    }
  ).select("-password")

  return res.status(200)
  .json(new ApiResponse(200,user,"User details updated successfully"))
})

const updateUserAvatar=asyncHandler(async(req,res)=>{
 const avatarLocalPath= req.file?.path
 if(!avatarLocalPath){
   throw new APIError(400,"Avatar is required")
 }
 //TODO:DELETE OLD AVATAR FROM CLOUDINARY
 console.log(avatarLocalPath)
 const avatar=await uploadonCloudinary(avatarLocalPath)
console.log(avatar.url)
 if(!avatar.url){
   throw new APIError(400,"Error while uploading on cloudinary")
 }
 const user=await User.findByIdAndUpdate(
  req.user._id,
  {
    $set:{
      avatar:avatar.url,
    }
  },{
    new:true
  }
 ).select("-password")
 return res.status(200)
 .json(new ApiResponse(200,{user},"Avatar updated successfully"))

})

const updateUserCoverImage=asyncHandler(async(req,res)=>{
  const coverImageLocalPath= req.file?.path
  if(!coverImageLocalPath){
    throw new APIError(400,"coverImage is required")
  }
  const coverImage=await uploadonCloudinary(coverImageLocalPath)
 
  if(!coverImage.url){
    throw new APIError(400,"Error while uploading on cloudinary coverImage")
  }
 const user= await User.findByIdAndUpdate(
   req.user._id,
   {
     $set:{
      coverImage:coverImage.url,
     }
   },{
     new:true
   }
  ).select("-password")
  return res.status(200)
  .json(new ApiResponse(200,{user},"coverImage updated successfully"))
 
 })

 const getUserChannelProfile=asyncHandler(async(req,res)=>{
  const {username}=req.params
  if(!username?.trim()){
    throw new APIError(400,"Username is required")
  }
  const channel=await User.aggregate([
    {
      $match:{
        username:username?.toLowerCase()
      }
    },
    {
      $lookup:{
        from:"subscriptions",
        localField:"_id",
        foreignField:"channel",
        as:"subscribers"
      }
    },
    {
      $lookup:{
        from:"subscriptions",
        localField:"_id",
        foreignField:"subscriber",
        as:"subscribedTo"
      }
    },
    {
      $addFields:{
        subscribersCount:{
          $size:"$subscribers"
        },
        channelsSubscribedToCount:{
            $size:"$subscribedTo"
          },
          isSubscribed:{
            $cond:{
              if:{$in:[req.user?._id,"$subscribers.subscriber"]},
              then:true,
              else:false
            }
          }
      }
    },
    {
      $project:{
        fullName:1,
        username:1,
        subscribersCount:1,
        channelsSubscribedToCount:1,
        isSubscribed:1,
        avatar:1,
        coverImage:1,
        email:1
      }
    }
  ])

  if(!channel?.length){
    throw new APIError(404,"Channel not found")
  }
  return res
  .status(200)
  .json(
    new ApiResponse(200,channel[0],"Channel profile fetched successfully")
  )

 })

const getWatchHistory=asyncHandler(async(req,res)=>{
  const user=await User.aggregate([
    {
      $match:{
        _id:new mongoose.Types.ObjectId(req.user._id)
      }
    },
    {
      $lookup:{
        from:"videos",
        localField:"watchHistory",
        foreignField:"_id",
        as:"watchHistory",
        pipeline:[
          {
            $lookup:{
              from:"users",
              localField:"owner",
              foreignField:"_id",
              as:"owner",
              pipeline:[
                {
                  $project:{
                    fullName:1,
                    username:1,
                    avatar:1
                  }
                }
              ]
            }
          },
          {
            $addFields:{
              owner:{
                $first:"$owner"
              }
            }
          }
        ]
      }
    }

  ])

  return res.status(200)
  .json(
    new ApiResponse(200,user[0].getWatchHistory,
        "watch history fetched succesfully"
    )
  )
})

export {registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  changeCurrentPassword,
  getCurrentUser,
  updateAccountDetails,
  updateUserAvatar,
  updateUserCoverImage,
  getUserChannelProfile,
  getWatchHistory
}