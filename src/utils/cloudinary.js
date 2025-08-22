import {v2 as cloudinary} from "cloudinary";
import fs from "fs";

cloudinary.config({ 
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY, 
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const uploadonCloudinary = async (localFilePath) => {
    try {
        if (!localFilePath) {
            console.error("Upload failed: No file path provided.");
            return null;
        }

        console.log("Uploading file to Cloudinary:", localFilePath);

        // Upload the file to Cloudinary
        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "image",  // Ensure it's treated as an image
        });

        //console.log("File uploaded successfully:", response.url);

        // Delete local file after successful upload
        fs.unlinkSync(localFilePath);

        return response;
    } catch (error) {
        console.error("Cloudinary upload error:", error.message);

        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath); // Only delete if it exists
        }
        return null;
    }
};


export {uploadonCloudinary} 
