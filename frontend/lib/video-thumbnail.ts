/**
 * Generate a thumbnail image (data URL) from a video file at the given time.
 */
export function generateVideoThumbnail(
  videoFile: File,
  videoTimeInSeconds = 1,
  retries = 3
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!videoFile.type.startsWith("video/")) {
      reject(new Error("File is not a video"));
      return;
    }

    const url = URL.createObjectURL(videoFile);
    const video = document.createElement("video");
    let retryCount = 0;

    video.preload = "metadata";
    video.src = url;
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = "anonymous";
    video.load();

    const capture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("Canvas context not available"));
        return;
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const thumbnail = canvas.toDataURL("image/png");
      const blankSignature = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB";
      if (
        (thumbnail.length < 100000 || thumbnail.startsWith(blankSignature)) &&
        retryCount < retries
      ) {
        retryCount++;
        video.currentTime = videoTimeInSeconds + retryCount;
      } else {
        URL.revokeObjectURL(url);
        resolve(thumbnail);
      }
    };

    video.addEventListener("loadeddata", () => {
      try {
        video.currentTime = Math.min(Math.max(0, video.duration - 0.1), videoTimeInSeconds);
      } catch {
        video.currentTime = 0;
      }
    });

    video.addEventListener("seeked", capture);
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Error loading video"));
    };
  });
}

/** Convert data URL to File. */
export function dataUrlToFile(dataUrl: string, fileName: string, mimeType = "image/png"): File {
  const arr = dataUrl.split(",");
  const bstr = atob(arr[1] ?? "");
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) u8arr[n] = bstr.charCodeAt(n);
  return new File([u8arr], fileName, { type: mimeType });
}
