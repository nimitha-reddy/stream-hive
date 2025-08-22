import mongoose from "mongoose";

const likeSchema=new Schema(
    {
        comment:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Comment"
        },
        video:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Video"
        },
        likedby:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User"
        },
        tweet:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Tweet"
        }
    },
    {timestamps:true}
)

export const Like= new mongoose.model("Like",likeSchema)