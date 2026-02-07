const { S3Client , PutObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const fs = require("fs");

const client = new S3Client({
    region:process.env.S3_REGION ,
    credentials:{
        accessKeyId: process.env.S3_ACCESS_KEY_ID,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY
    }
})

// async function uploadFileToS3(file) {    
//     try {
//         const params = {
//             Bucket: process.env.S3_BUCKET_NAME, // Use the bucket name from environment variables or function parameter
//             Key: file.originalname, // Use the original file name
//             ContentType: file.mimetype // Set the content type
//         };

//         const command = new PutObjectCommand(params);

//         const response = await getSignedUrl(client,command)

        
//         return response; // Return the response from S3
//     } catch (error) {
//         console.error("Error uploading file to S3:", error);
//         throw error; // Rethrow the error for further handling
//     }
// }

// Generate presigned URL for direct frontend upload to S3 (faster - bypasses backend)
async function getPresignedUploadUrl(folderPath, fileType = "video", mimeType = "video/mp4") {
    try {
        const timestamp = Date.now();
        let ext = "mp4";

        // Determine extension from mimeType
        if (mimeType.includes("jpeg") || mimeType.includes("jpg")) ext = "jpg";
        else if (mimeType.includes("png")) ext = "png";
        else if (mimeType.includes("webp")) ext = "webp";
        else if (mimeType.includes("mp4")) ext = "mp4";
        else if (mimeType.includes("webm")) ext = "webm";
        else if (mimeType.includes("mov") || mimeType.includes("quicktime")) ext = "mov";

        // Generate filename based on type
        let fileName;
        if (fileType === "thumb" || mimeType.startsWith("image/")) {
            fileName = `thumb_${timestamp}.${ext}`;
        } else if (fileType === "video" || mimeType.startsWith("video/")) {
            fileName = `video_${timestamp}.${ext}`;
        } else {
            fileName = `file_${timestamp}.${ext}`;
        }

        const key = `${folderPath}/${fileName}`;

        const params = {
            Bucket: process.env.S3_BUCKET_NAME,
            Key: key,
            ContentType: mimeType,
        };

        const command = new PutObjectCommand(params);
        const presignedUrl = await getSignedUrl(client, command, { expiresIn: 3600 }); // 1 hour expiry

        const fileUrl = `https://${process.env.S3_BUCKET_NAME}.s3.${process.env.S3_REGION}.amazonaws.com/${key}`;

        return {
            presignedUrl,  // URL to upload file directly
            fileUrl,       // Final URL where file will be accessible
            key,
            fileName
        };

    } catch (error) {
        console.error("Error generating presigned URL:", error);
        throw error;
    }
}

async function uploadFileToS3(file, folderPath, fileType = "file") {
    try {
        const timestamp = Date.now();
        const ext = file.originalname.split('.').pop();

        // Generate filename based on type: thumb_{timestamp}.jpg or video_{timestamp}.mp4
        let fileName;
        if (fileType === "thumb" || file.mimetype.startsWith("image/")) {
            fileName = `thumb_${timestamp}.${ext}`;
        } else if (fileType === "video" || file.mimetype.startsWith("video/")) {
            fileName = `video_${timestamp}.${ext}`;
        } else {
            fileName = `file_${timestamp}.${ext}`;
        }

        const key = `${folderPath}/${fileName}`;
        // Read file content from disk (multer diskStorage saves file to path)
        const fileContent = fs.readFileSync(file.path);
        const params = {
            Bucket: process.env.S3_BUCKET_NAME,
            Key: key,
            Body: fileContent,
            ContentType: file.mimetype,
            ContentDisposition: "inline"  // Allow browser to display/play instead of download
        };

        const command = new PutObjectCommand(params);
        await client.send(command);

        // Delete local file after upload
        fs.unlinkSync(file.path);

        return `https://${process.env.S3_BUCKET_NAME}.s3.${process.env.S3_REGION}.amazonaws.com/${key}`;

    } catch (error) {
        console.error("Error uploading file to S3:", error);
        throw error;
    }
}

module.exports ={
    uploadFileToS3,
    getPresignedUploadUrl
}