import { v2 as cloudinary } from "cloudinary";
import type { MediaType } from "@/models/Post";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export async function deleteMedia(publicId: string, type: MediaType) {
  await cloudinary.uploader.destroy(publicId, { resource_type: type });
}

/** Server-side upload for the visitor's voice notes (they have no login, so no browser signature). */
export function uploadVoice(data: Buffer): Promise<{ url: string; publicId: string }> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: "video", folder: "our-blog/voice" },
      (error, result) => {
        if (error || !result) return reject(error ?? new Error("Upload failed"));
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(data);
  });
}

export default cloudinary;
