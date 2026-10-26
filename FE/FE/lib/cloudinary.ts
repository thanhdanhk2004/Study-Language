import React from 'react'
import { Cloudinary } from "@cloudinary/url-gen";

export async function uploadImageToCloudinary(file: File) {

    const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "";
    if (!CLOUD_NAME || !UPLOAD_PRESET) {
        throw new Error("Cloudinary is not configured: set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET in .env.");
    }
    const cld = new Cloudinary({
        cloud: {
            cloudName: CLOUD_NAME
        }
    });

    const formData = new FormData();

    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);

    const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        {
            method: "POST",
            body: formData,
        }
    );

    if (!response.ok) {
        throw new Error("Upload image failed.");
    }

    const data = await response.json();

    console.log("Uploaded image URL:", data.secure_url);
    return data.secure_url;
}