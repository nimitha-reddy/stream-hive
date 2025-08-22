import mongoose, {isValidObjectId} from "mongoose"
import {Video} from "../models/video.model.js"
import {User} from "../models/user.model.js"
import {APIError, ApiError} from "../utils/apiError.js"
import {ApiResponse} from "../utils/apiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"
import {uploadonCloudinary, uploadOnCloudinary} from "../utils/cloudinary.js"


const getAllVideos = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, query, sortBy, sortType, userId } = req.query
    if(!req.user._id){
        throw APIError("user must be logged in ");
    }
    const video=await video.aggregate(
        {
            $match:{

            }
        }
    )
})

const publishAVideo = asyncHandler(async (req, res) => {
    const { title, description} = req.body
    const thumbnail=req.files.thumbnail[0]?.path
    const videoFile=req.files.video[0]?.path
    if([title,description,thumbnail,videoFile].some(
        (field)=>field?.trim()==" "
    )){
        throw APIError("All fields are required")
    }

    const thumbnailurl=await uploadonCloudinary(thumbnail)
    const videourl=await uploadonCloudinary(videoFile)
    const videoDuration=await getVideoDurationInSeconds(videourl)

    const video=await Video.create({
        videoFile:videourl,
        title,
        duration:videourl.duration,
        thumbnail:thumbnailurl,
        description,
        isPublished:true,
        owner:req.user._id,
    })

    if(!video){
        throw APIError("Video upload failed")
    }
    return res
    .status(200)
    .json(new ApiResponse(200,video,"Video uploaded successfully"))
})

const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid VideoID.");
    }
    const video=await Video.findById(videoId)
    if (!responce) {
        throw new ApiError(400, "Failed to get Video details.");
    }
    return res.status(200)
    .json(new ApiResponse(200,video,"video details fetched successfully"))
})

const updateVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    const{title,description,thumbnail}=req.body
    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid VideoID.");
    }
    const thumbnaillocalpath=req.file?.path
    let  thumbnailurl
    if(thumbnaillocalpath){
         thumbnailurl=await uploadonCloudinary(thumbnaillocalpath)
    }
    if(!thumbnailurl){
        throw APIError(400,"error while uploading thumnail in cloudinary");
    }
    const video=await Video.findByIdAndUpdate(
        videoId,
        {
        $set:{
            title,
            description,
            thumbnail:thumbnailurl,
        }
    },{
        new:true
    }
    )
    if(!video){
        throw APIError("Video not found")
    }
    
    return res.status(200)
    .json(new ApiResponse(200,video,"video details updated successfully"))

})

const deleteVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    if(!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid VideoID.");
    }
    const video=await Video.findByIdAndDelete(videoId)
    const video1=await Video.findById(videoId)
    if(video1){
        throw new ApiError(400, "Error while deteing video from db");
    }

    return res.status(200)
    .json(200,video,"video deleted successfully")
})

const togglePublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid VideoID.");
    }
    const video=await Video.findByIdAndUpdate(videoId,
        {
            $set:{
                isPublished:!Video.isPublished
            }
        },
        {
            new:true
        }
    )
    
    return res
        .status(200)
        .json(new ApiResponse(200, video, "Published toggled succesfully."));
})

export {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
}